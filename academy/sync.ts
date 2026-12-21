import { merge, validate, profile, type Profile, type Event } from "./model.ts";
import { sandbox, read, edit } from "./store.ts";

import { z } from "zod";
const base = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const local = location.origin === "http://127.0.0.1:4193";
const gateway = "https://pdnrlvnhzdejplcbgjzi.supabase.co/functions/v1/radica";
export const hosted =
  location.protocol === "https:" &&
  location.hostname.endsWith(".github.io") &&
  location.pathname.startsWith("/radica/");
export const configured =
  !sandbox &&
  (hosted ||
    local ||
    Boolean(
      base &&
      (/^https:\/\//.test(base) ||
        (import.meta.env.DEV && base === "http://127.0.0.1:54321")) &&
      key?.startsWith("sb_publishable_"),
    ));
const result = z.object({
  profile: z.uuid().optional(),
  error: z.string().optional(),
  secret: z.string().optional(),
  pin: z.string().nullish(),
  code: z.string().optional(),
  accepted: z.boolean().optional(),
  protected: z.boolean().optional(),
  devices: z
    .array(
      z.object({ handle: z.uuid(), current: z.boolean(), joined: z.string() }),
    )
    .optional(),
  events: z
    .array(
      z.object({
        key: z.string(),
        id: z.uuid(),
        rev: z.int(),
        seq: z.int(),
        value: z.unknown(),
      }),
    )
    .optional(),
  ack: z.array(z.uuid()).optional(),
  time: z.number().optional(),
});
let client: import("@supabase/supabase-js").SupabaseClient | undefined;
let guest: typeof client;
export const lock = <T>(name: string, task: () => Promise<T>) =>
  navigator.locks ? navigator.locks.request("radica3-" + name, task) : task();
export async function transport(
  cmd: string,
  args: Record<string, unknown>,
  signal: AbortSignal,
  temp?: string,
) {
  if (sandbox) throw Error("Prueba aislada");
  let device: string | undefined;
  if (hosted) {
    if (temp) {
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(temp),
      );
      device = Array.from(new Uint8Array(hash), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
    } else {
      device = await lock("cloud-device", async () => {
        const name = "radica-cloud-device";
        const saved = localStorage.getItem(name);
        if (saved) return saved;
        const token = Array.from(
          crypto.getRandomValues(new Uint8Array(32)),
          (v) => v.toString(16).padStart(2, "0"),
        ).join("");
        localStorage.setItem(name, token);
        return token;
      });
    }
  }
  return fetch(hosted ? gateway : "/api/radica", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cmd,
      args,
      temp: hosted ? undefined : temp,
      device,
    }),
    signal,
    cache: "no-store",
    referrerPolicy: "no-referrer",
  });
}
export async function rpc(
  cmd: string,
  args: Record<string, unknown>,
  temp?: string,
) {
  if (!configured || !navigator.onLine) throw Error("Pendiente de conexión");
  const signal = AbortSignal.timeout(16000);
  let raw: unknown;
  if (local || hosted) {
    raw = await lock("local-session", async () => {
      const r = await transport(cmd, args, signal, temp);
      if (!r.ok)
        throw Error(
          r.status === 403
            ? "Origen no autorizado"
            : r.status === 401
              ? "Sesión caducada"
              : r.status === 400 || r.status === 413
                ? "Dato inválido o lote demasiado grande"
                : "Servidor local inaccesible",
        );
      return r.json();
    });
  } else {
    const supa = await lock("auth", async () => {
      const { createClient } = await import("@supabase/supabase-js");
      const s = temp
        ? (guest ??= createClient(base, key, {
            auth: {
              persistSession: false,
              storageKey: "radica3-temp",
              detectSessionInUrl: false,
            },
          }))
        : (client ??= createClient(base, key, {
            auth: { storageKey: "radica3-auth", detectSessionInUrl: false },
          }));
      const existing = await s.auth.getSession();
      if (existing.error) throw Error("Revisa la sesión");
      if (!existing.data.session) {
        const { error } = await s.auth.signInAnonymously();
        if (error) throw Error("No se pudo iniciar la sesión anónima");
      }
      return s;
    });
    const reply = await supa
      .rpc("radica_rpc", { cmd, args })
      .abortSignal(signal);
    if (reply.error) throw Error("Revisa la conexión y la sesión");
    raw = reply.data;
  }
  const value = result.parse(raw);
  if (value.error)
    throw Error(
      (
        {
          unavailable:
            "Usuario no disponible. Cambia el usuario en Editar perfil y vuelve a sincronizar.",
          denied:
            cmd === "login" || cmd === "password"
              ? "Revisa el usuario y la contraseña"
              : cmd === "sync"
                ? "Acceso interrumpido. Revisa la sesión o vincula de nuevo el perfil"
                : "Acceso o código no válido",
          limit: "Demasiados intentos. Espera cinco minutos",
          expired: "Solicitud vencida o no disponible",
          last: "Genera una clave privada antes de quitar el último equipo",
        } as Record<string, string>
      )[value.error] ?? "Requiere revisión",
    );
  return value;
}
export function forgetGuest() {
  guest?.auth.stopAutoRefresh();
  guest = undefined;
}
export async function exchange(p: Profile, temp?: string) {
  if (!p.created) {
    const ack = await rpc(
      "create",
      { profile: p.id, operation: p.operation, alias: p.data.pref.alias },
      temp,
    );
    if (ack.profile !== p.id) throw Error("Alta sin confirmar");
  }
  let invalid = false;
  const sent = p.queue
    .filter((e) => {
      try {
        if (
          !z.uuid().safeParse(e.id).success ||
          !Number.isSafeInteger(e.rev) ||
          e.rev < 1
        )
          throw Error();
        const probe = profile(undefined, false, undefined, true);
        merge(probe, e);
        validate(probe);
        return true;
      } catch {
        invalid = true;
        return false;
      }
    })
    .slice(0, 80);
  const response = await rpc(
    "sync",
    { profile: p.id, cursor: p.cursor, events: sent },
    temp,
  );
  if (!response.events || !response.time) throw Error("Sin confirmación");
  return {
    sent: sent.map((e) => e.id),
    invalid,
    ack: response.ack ?? response.events.map((e) => e.id),
    events: response.events as (Event & { seq: number })[],
    time: response.time,
  };
}
export function apply(p: Profile, reply: Awaited<ReturnType<typeof exchange>>) {
  const ack = new Set(reply.ack);
  const pendingKeys = new Set(
    p.queue.filter((e) => !ack.has(e.id)).map((e) => e.key),
  );

  p.created = true;
  p.last = reply.time;
  p.queue = p.queue.filter((e) => !ack.has(e.id));
  for (const event of reply.events) {
    if (event.seq <= p.cursor) continue;
    const current = p.events[event.key];
    if (
      pendingKeys.has(event.key) &&
      current &&
      current.id !== event.id &&
      current.rev <= event.rev
    )
      break;
    if (
      current &&
      current.rev === event.rev &&
      current.id !== event.id &&
      !p.queue.some((e) => e.key === event.key)
    ) {
      delete p.events[event.key];
      if (event.key.startsWith("runs:")) delete p.data.runs[event.key.slice(5)];
    }
    merge(p, event);
    p.cursor = event.seq;
  }
}
export async function sync(id: string) {
  return lock("sync-" + id, async () => {
    let p = await read(id);
    if (!p?.cloud) return;
    for (let i = 0; i < 30; i++) {
      const reply = await exchange(p);
      p = await edit(id, (current) => apply(current, reply));
      // Only the batch that was actually sent can be rejected. More writes
      // may have reached IndexedDB while the response was in flight.
      const waiting = new Set(p.queue.map((e) => e.id));
      const rejected = reply.sent.filter((id) => waiting.has(id));
      if (reply.invalid && !reply.sent.length)
        throw Error(
          "Hay un cambio que no se pudo leer. Descarga una copia para revisarlo.",
        );
      if (rejected.length && reply.events.length < 200) {
        if (reply.ack.some((id) => reply.sent.includes(id))) continue;
        throw Error(
          "Conflicto entre copias. Conservamos tus cambios. Descarga un respaldo antes de reintentar.",
        );
      }
      if (!p.queue.length && reply.events.length < 200) break;
    }
    return p;
  });
}
