import { ask } from "./dialog42";
import { local } from "./sync.ts";
import { useEffect, useState } from "react";
import {
  journalPrefix,
  sandbox,
  boot,
  read,
  write,
  persist,
  pick,
  remove,
  edit,
} from "./store.ts";
import {
  merge,
  flatten,
  diff,
  uid,
  type Profile,
  profile,
  empty,
  validate,
} from "./model.ts";
import { exchange, apply, sync, forgetGuest, configured, rpc } from "./sync.ts";
import {install5} from './install5'
const batches = await Promise.all([import('./common5'),import('./admin5'),import('./services5')])
install5(batches[0].common5,batches[1].admin5,batches[2].services5)
let initial;
try {
  initial = await boot();
} catch {
  initial = {
    installation: uid(),
    active: "",
    profiles: [] as Profile[],
    invalid: true,
  };
}
export const installation = initial.installation;
let profiles: Profile[] = initial.profiles;
let active: string = initial.active;
let temp = "",
  demo = false;
let message = initial.invalid
  ? "Hay datos que no se pudieron leer. La copia anterior se conserva."
  : "";
let status = "",
  busy = false,
  timer = 0,
  retries = 0;
const chan =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel(sandbox ? "ensayo42" : "radica3-change")
    : null;
const listeners = new Set<() => void>();
export function notify() {
  listeners.forEach((fn) => fn());
}
export function error(e: unknown) {
  message = e instanceof Error ? e.message : "No se pudo guardar el cambio";
  notify();
}
const writing = new Set<string>();
const failed = new Set<string>();
function refresh(p: Profile) {
  const index = profiles.findIndex((x) => x.id === p.id);
  if (index >= 0) profiles[index] = p;
  else profiles.push(p);
  notify();
}
function schedule(ms = 950) {
  clearTimeout(timer);
  timer = window.setTimeout(() => void synchronize(), ms);
}
let pending: Promise<unknown> = Promise.resolve();
export function change(p: Profile, fn: (p: Profile["data"]) => void) {
  const current = profiles.find((v) => v.id === p.id);
  if (!current) return;
  const next = structuredClone(current.data);
  fn(next);
  const events = diff(flatten(current.data), next, current);
  if (!events.length) return;
  for (const e of events) merge(current, e, true);
  notify();
  if (temp || demo) {
    if (temp) schedule();
    return;
  }
  const journal = journalPrefix + events[0].id;
  try {
    localStorage.setItem(journal, JSON.stringify({ id: current.id, events }));
  } catch {
    message =
      "Espacio insuficiente para la copia temporal. Espera a que se guarden tus respuestas.";
  }
  writing.add(current.id);
  notify();
  const task = (pending = pending
    .then(() => persist(current.id, events))
    .then((saved) => {
      localStorage.removeItem(journal);
      chan?.postMessage(current.id);
      if (task === pending && active === current.id) {
        refresh(saved);
        if (saved.cloud) schedule();
      }
    })
    .catch(() => {
      failed.add(current.id);
      message =
        "No se pudo guardar. Conserva esta pestaña y exporta una copia.";
      notify();
    })
    .finally(() => {
      if (task === pending) writing.clear();
      notify();
    }));
}
export async function synchronize() {
  const current = profiles.find((x) => x.id === active);
  if (!current?.cloud || demo) return;
  if (busy) {
    schedule(2000);
    return;
  }
  if (!configured) {
    status = "Servicio sin configurar";
    notify();
    return;
  }
  if (!navigator.onLine) {
    status = "Pendiente de conexión";
    notify();
    return;
  }
  const session = temp;
  busy = true;
  notify();
  try {
    await pending;
    if (session) {
      const reply = await exchange(current, session);
      if (temp === session && active === current.id) {
        apply(current, reply);
        validate(current);
        if (
          reply.sent.some((id) => !reply.ack.includes(id)) &&
          reply.events.length < 200
        )
          throw Error(
            "No se confirmaron todos los cambios. Guarda una copia antes de reintentar",
          );
        if (reply.events.length === 200 || current.queue.length) schedule();
      }
    } else {
      const saved = await sync(current.id);
      await pending;
      if (saved && active === current.id && !writing.has(current.id)) {
        const latest = await read(current.id);
        if (latest && !writing.has(current.id) && active === current.id)
          refresh(latest);
        if (saved.cursor !== current.cursor || saved.last !== current.last)
          chan?.postMessage(current.id);
      }
    }
    if (active === current.id) {
      status = "";
      retries = 0;
    }
  } catch (e) {
    if (active === current.id) {
      status =
        "Necesita revisión · " +
        (e instanceof TypeError ||
        (e instanceof Error && ["TimeoutError", "AbortError"].includes(e.name))
          ? "Servidor inaccesible. Comprueba que esté encendido"
          : e instanceof Error && e.message.length < 160
            ? e.message
            : "Dato inválido o respuesta incompleta");
      if (!session) {
        const latest = await read(current.id);
        if (latest && active === current.id && !writing.has(current.id))
          refresh(latest);
      }
      if (retries++ < 4 && !/Conflicto|inválido|interrumpido/.test(status))
        schedule(4000 * 2 ** retries);
    }
  } finally {
    busy = false;
    notify();
  }
}
let draining = false;
async function sendInactive() {
  if (draining || temp || demo || !navigator.onLine || !configured) return;
  draining = true;
  try {
    await pending;
    for (const p of profiles) {
      if (!p.cloud || !p.queue.length || p.id === active || temp || demo)
        continue;
      try {
        const saved = await sync(p.id);
        if (saved && !temp && !demo && !writing.has(p.id) && active !== p.id) {
          const latest = await read(p.id);
          if (latest) {
            refresh(latest);
            chan?.postMessage(p.id);
          }
        }
      } catch {
        /* Reintentar cuando vuelva la red o al abrir el perfil. */
      }
    }
  } finally {
    draining = false;
  }
}
let watching = false;
function watch() {
  const resume = () => {
    if (!document.hidden) {
      schedule(100);
      void sendInactive();
    }
  };
  window.addEventListener("online", resume);
  window.addEventListener("offline", notify);
  document.addEventListener("visibilitychange", resume);
  if (chan)
    chan.onmessage = async ({ data: id }) => {
      if (temp || demo) return;
      await pending;
      const p = await read(id);
      if (writing.has(id)) return;
      if (p) refresh(p);
      else {
        profiles = profiles.filter((x) => x.id !== id);
        notify();
      }
    };
  schedule(100);
  void sendInactive();
  const t = setInterval(() => {
    if (!document.hidden && !busy && retries < 4) schedule(300);
  }, 30000);
  return () => {
    clearInterval(t);
    window.removeEventListener("online", resume);
    window.removeEventListener("offline", notify);
    document.removeEventListener("visibilitychange", resume);
  };
}
export function useAcademy() {
  const [, render] = useState(0);
  useEffect(() => {
    const f = () => render((v) => v + 1);
    listeners.add(f);
    if (!watching) {
      watching = true;
      watch();
    }
    return () => {
      listeners.delete(f);
    };
  }, []);
  const p = profiles.find((x) => x.id === active);
  const label = demo
    ? "Demostración"
    : p && failed.has(p.id)
      ? "Guardado sin confirmar"
      : p && writing.has(p.id)
        ? "Guardando…"
        : !p?.cloud
          ? "Guardado en este navegador"
          : busy
            ? "Sincronizando…"
            : !navigator.onLine
              ? "Pendiente de conexión"
              : status ||
                (!p.created || p.queue.length
                  ? "Guardado aquí"
                  : p.last
                    ? local
                      ? "Guardado en el servidor de este PC"
                      : "Sincronizado en la nube"
                    : "Pendiente de conexión");
  return {
    p,
    profiles,
    temp,
    demo,
    message,
    label:
      label +
      (p?.cloud && p.queue.length
        ? " · " +
          p.queue.length +
          (p.queue.length === 1 ? " cambio pendiente" : " cambios pendientes")
        : ""),
    clear() {
      message = "";
      notify();
    },
  };
}
export async function refreshAttempt(id: string) {
  await pending;
  if (demo || temp || active !== id) return;
  const saved = await read(id);
  if (saved && !writing.has(id) && active === id) refresh(saved);
}
export async function select(id: string) {
  if (!temp && !demo) await pick(id);
  active = id;
  retries = 0;
  status = "";
  notify();
  schedule(80);
  void sendInactive();
}
export async function add(p: Profile, temporary = "", sample = false) {
  if (!temporary && !sample) {
    await write(p);
    chan?.postMessage(p.id);
  }
  temp = temporary;
  demo = sample;
  refresh(p);
  await select(p.id);
}
export async function attach(id: string, temporary = "") {
  const existing = await read(id);
  if (existing && !temporary) {
    refresh(existing);
    await select(id);
    return;
  }
  const p = profile(empty(), true, id as ReturnType<typeof uid>, true);
  const reply = await exchange(p, temporary);
  apply(p, reply);
  validate(p);
  await add(p, temporary);
}
export async function activate(p: Profile) {
  await pending;
  refresh(
    await edit(p.id, (v) => {
      if (!v.cloud) {
        v.cloud = true;
        v.queue = Object.values(v.events);
      }
    }),
  );
  await synchronize();
}
export async function discard(p: Profile, cloud = false) {
  await pending;
  if (
    !cloud &&
    (p.queue.length ||
      failed.has(p.id) ||
      (!temp && (await read(p.id))?.queue.length))
  ) {
    error(
      Error(
        "Hay cambios pendientes. Respalda el perfil y reintenta antes de desvincular.",
      ),
    );
    return false;
  }
  if (!cloud && p.created && !demo) {
    try {
      await rpc("leave", { profile: p.id }, temp);
    } catch (e) {
      if (!temp && !(e instanceof Error && e.message.includes("Acceso")))
        throw e;
      if (
        !(await ask(
          "No se confirmó la desvinculación. ¿Quitar solo la copia local?",
        ))
      )
        return false;
    }
  }
  await pending;
  if (temp) {
    forgetGuest();
    temp = "";
  } else if (!demo) {
    await remove(p.id);
    chan?.postMessage(p.id);
  }
  demo = false;
  profiles = profiles.filter((v) => v.id !== p.id);
  const previous = await read(p.id);
  if (previous) profiles.push(previous);
  await select("");
  return true;
}
