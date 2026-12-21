import { openDB } from "idb";
import { get } from "idb-keyval";
import {
  profile,
  migrate,
  uid,
  merge,
  validate,
  type Profile,
  type Event,
} from "./model.ts";
export const sandbox = new URLSearchParams(location.search).has("prueba");
export const journalPrefix = sandbox ? "ensayo42-write-" : "radica3-write-";
const store = openDB(sandbox ? "radica-prueba42" : "radica-academia-v3", 1, {
  upgrade(db) {
    db.createObjectStore("profiles");
    db.createObjectStore("settings");
  },
});
export async function boot() {
  const db = await store;
  const raw = sandbox ? null : await get("radica");
  // Snapshot the original queue once per owner before replay or synchronization.
  const before = db.transaction(["settings", "profiles"], "readwrite");
  const settings = before.objectStore("settings");
  for (const p of await before.objectStore("profiles").getAll()) {
    const key = "pending41:" + p.id;
    if (p.queue?.length && !(await settings.get(key)))
      await settings.put(p, key);
  }
  await before.done;
  const tx = db.transaction(["settings", "profiles"], "readwrite"),
    s = tx.objectStore("settings");
  if (!(await s.get("migrated"))) {
    if (raw) {
      await s.put(raw, "phase2");
      try {
        for (const item of migrate(raw)) {
          const p = profile(item.data);
          await tx.objectStore("profiles").put(p, p.id);
          if (item.index === raw.active) await s.put(p.id, "current");
        }
      } catch {
        await s.put(true, "invalid");
      }
    }
    await s.put(true, "migrated");
  }
  if (!(await s.get("installation"))) await s.put(uid(), "installation");
  const installation = await s.get("installation"),
    active = await s.get("current"),
    invalid = await s.get("invalid");
  await tx.done;
  for (const name of Object.keys(localStorage).filter((k) =>
    k.startsWith(journalPrefix),
  )) {
    const entry = JSON.parse(localStorage.getItem(name) ?? "null");
    if (entry && (await db.get("profiles", entry.id))) {
      try {
        await persist(entry.id, entry.events);
        localStorage.removeItem(name);
      } catch {
        await db.put("settings", true, "invalid");
      }
    }
  }
  return {
    installation,
    active,
    invalid,
    profiles: (await db.getAll("profiles")) as Profile[],
  };
}
export async function write(p: Profile) {
  const db = await store;
  await db.add("profiles", p, p.id);
}
export async function snapshot(id: string) {
  return (await store).get("settings", "pending41:" + id);
}
export async function remove(id: string) {
  await (await store).delete("settings", "pending41:" + id);
  await (await store).delete("profiles", id);
}
export async function pick(id: string) {
  await (await store).put("settings", id, "current");
}
export async function read(id: string): Promise<Profile | undefined> {
  return (await store).get("profiles", id);
}
export async function edit(id: string, fn: (p: Profile) => void) {
  const tx = (await store).transaction("profiles", "readwrite");
  const p: Profile = await tx.store.get(id);
  if (!p) throw Error("Perfil no disponible");
  fn(p);
  validate(p);
  await tx.store.put(p, id);
  await tx.done;
  return p;
}
export function persist(id: string, events: Event[]) {
  return edit(id, (p) => {
    for (const e of events) {
      const stored = p.events[e.key];
      if (stored?.id === e.id || p.queue.some((x) => x.id === e.id)) continue;
      if (stored && stored.rev >= e.rev && e.key.startsWith("runs:")) {
        if (
          stored.rev > e.rev &&
          p.queue.some((x) => x.key === e.key && x.rev === e.rev)
        )
          continue;
        throw Error(
          "Otra pestaña modificó el intento. La copia de recuperación se conserva.",
        );
      }
      merge(p, e, true);
    }
  });
}
