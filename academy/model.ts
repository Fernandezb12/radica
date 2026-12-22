import { z } from "zod";
import { bank, grade, allowed, dossiers5 } from "../bank.ts";
import { person, schema, session, type Person, type Run } from "../state.ts";
export const uid = () => crypto.randomUUID();
const job = z.int().min(0).max(2);
const pref = z.object({
  name: z.string().trim().max(30),
  avatar: z.int().min(0).max(9),
  job: z.int().min(0).max(1),
  theme: z.enum(["auto", "light", "dark"]),
  goal: z.union([z.literal(10), z.literal(20), z.literal(30),z.literal(40)]),
  sound: z.boolean(),
  volume: z.number().min(0).max(1).optional(),
  alias: z
    .string()
    .regex(/^[a-zA-Z0-9_]{3,24}$/)
    .optional(),
  reduce: z.boolean(),
});
export type Pref = z.infer<typeof pref>;
export const defaults = (): Pref => ({
  job: 0,
  name: "",
  avatar: 0,
  theme: "light",
  goal: 10,
  sound: false,
  reduce: false,
});
const run = session
  .and(
    z.object({
      job,
      lesson: z.int().min(0).max(39).optional(),
      seconds: z
        .record(z.string().regex(/^\d{1,3}$/), z.number().nonnegative())
        .optional(),
      owner: z.string().max(60),
      rid: z.uuid(),
      abandoned: z.boolean().optional(),
      confidence: z.record(z.string(), z.enum(["alta", "baja"])).optional(),
      edition: z.number().optional(),
      seed:z.int().optional(), assisted:z.array(z.int()).optional(), viewed:z.array(z.int()).optional(),
    }),
  )
  .refine(
    (s) =>
      s.ids.every((id) =>
        allowed(id,s.job) && (s.mode!=="Profundo" || dossiers5.has(id)) || (id>=300 && id<315 && s.mode==="Profundo" && !bank[id]),
      ) &&
      (s.mode !== "Turno" || s.ids.length === (s.job === 1 ? 7 : 6)),
  );
export type RecordRun = z.infer<typeof run>;
const data = z.object({
  pref,
  track: z
    .record(
      z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/),
      z.object({
        step: z.int().min(0).max(5).optional(),
        at: z.number(),
        answer: z.int().min(-1).max(2).optional(),
        complete: z.boolean().optional(),
        method: z.enum(["video", "lectura"]).optional(),
        position: z.number().min(0).optional(),
        duration: z.number().min(0).optional(),
        watched: z.boolean().optional(),
      }),
    )
    .optional(),
  legacy: person.optional(),
  runs: z.record(z.uuid(), run),
  stars: z.record(z.string().regex(/^\d{1,5}$/), z.boolean()),
  reviews: z.record(
    z.string().regex(/^\d{1,4}$/),
    z.object({ due: z.int(), level: z.int().min(0).max(5) }),
  ),
  lessons: z.record(z.string().regex(/^\d{1,4}$/), z.int().min(0).max(5)),
});
export type Data = z.infer<typeof data>;
export type Event = { id: string; key: string; rev: number; value: unknown };
export type Profile = {
  id: string;
  operation: string;
  cloud: boolean;
  created: boolean;
  cursor: number;
  last: number;
  events: Record<string, Event>;
  queue: Event[];
  data: Data;
};
export const empty = (): Data => ({
  pref: defaults(),
  runs: {},
  stars: {},
  reviews: {},
  lessons: {},
});
export function flatten(d: Data) {
  const map: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d)) {
    if (k === "legacy") {
      if (v) map.legacy = v;
      continue;
    }
    for (const [sub, value] of Object.entries(v)) map[k + ":" + sub] = value;
  }
  return map;
}
export function merge(p: Profile, event: Event, local = false) {
  const prev = p.events[event.key];
  if (
    prev &&
    (prev.rev > event.rev || (prev.rev === event.rev && prev.id >= event.id))
  )
    return;
  if (
    !/^(legacy|track:[a-zA-Z0-9_-]{1,60}|pref:(alias|volume|name|avatar|goal|theme|job|sound|reduce)|runs:[0-9a-f-]{36}|(stars|reviews|lessons):\d{1,5})$/.test(
      event.key,
    )
  )
    throw Error("Dato desconocido");
  const [k, s] = event.key.split(":");
  if (k === "runs" && (prev?.value as RecordRun | undefined)?.done) return;
  if (k === "track") {
    if (!/^[a-zA-Z]/.test(s) || Object.hasOwn(Object.prototype, s))
      throw Error("Dato inválido");
    p.data.track ??= {};
  }
  if (k === "legacy") p.data.legacy = person.parse(event.value);
  else (p.data[k as keyof Data] as Record<string, unknown>)[s] = event.value;
  p.events[event.key] = event;
  if (local && p.cloud) p.queue.push(event);
}
export function diff(before: Record<string, unknown>, after: Data, p: Profile) {
  return Object.entries(flatten(after))
    .filter(([k, v]) => JSON.stringify(before[k]) !== JSON.stringify(v))
    .map(([key, value]) => ({
      key,
      value,
      id: uid(),
      rev: (p.events[key]?.rev ?? 0) + 1,
    }));
}
export function profile(
  d = empty(),
  cloud = false,
  id = uid(),
  linked = false,
): Profile {
  const p: Profile = {
    id,
    cloud,
    operation: uid(),
    created: linked,
    cursor: 0,
    last: 0,
    events: {},
    queue: [],
    data: empty(),
  };
  if (!linked) for (const e of diff({}, d, p)) merge(p, e, true);
  return p;
}
export function validate(p: Profile) {
  p.data = data.parse(p.data);
  for (const [k, r] of Object.entries(p.data.runs))
    if (k !== r.rid) throw Error("Informe incorrecto");
  return p;
}
export function old(v: Person, i: number) {
  const d = empty();
  d.pref = {
    ...defaults(),
    name: ["Sol", "Luna", "Río"][i],
    avatar: i,
    job: v.job === 1 ? 1 : 0,
    reduce: v.reduce,
  };
  d.legacy = structuredClone(v);
  v.stars.forEach((id) => (d.stars[id] = true));
  v.runs.forEach((r, j) => {
    if (r) {
      const rid = uid();
      d.runs[rid] = { ...r, job: j, rid, owner: "legacy" };
    }
  });
  return d;
}
export function migrate(value: unknown) {
  const a = schema.parse(value);
  return a.people.flatMap((v, i) =>
    v.chosen ||
    v.history.length ||
    v.stars.length ||
    v.shifts.length ||
    v.runs.some(Boolean) ||
    v.reduce ||
    v.focus !== 1
      ? [{ index: i, data: old(v, i) }]
      : [],
  );
}
export function backup(p: Profile) {
  const d = structuredClone(p.data);
  for (const r of Object.values(d.runs)) r.owner = "legacy";
  return JSON.stringify({ version: 3, data: d });
}
export function imports(input: unknown) {
  if ((input as { version?: number })?.version === 1)
    return migrate(input).map((x) => x.data);
  const d = z.object({ version: z.literal(3), data }).parse(input).data;
  for (const [id, r] of Object.entries(d.runs)) {
    if (id !== r.rid) throw Error();
    r.owner = "legacy";
  }
  return [d];
}
export const activeRuns=(d:Data)=>Object.values(d.runs).filter(r=>!d.track?.['archived5_'+r.rid]?.complete)
export const reports = (d: Data, j: number) =>
  activeRuns(d)
    .filter((r) => r.job === j && r.done)
    .sort((a, b) => b.done - a.done);
export const exam = (r: Run) =>
  [
    "Diagnóstico",
    "Simulacro",
    "Rápido",
    "Profundo",
    "Integral",
    "Por habilidad",
  ].includes(r.mode);
export function history(d: Data) {
  const rows = [...(d.legacy?.history ?? [])].filter(h=>h.answer>=0);
  for (const r of activeRuns(d)) {
    if (
      !r.done ||
      r.abandoned ||
      r.mode === "Turno" ||
      d.legacy?.runs.some((s) => s?.start === r.start && s?.done === r.done)
    )
      continue;
    r.ids.forEach((id, i) => r.answers[i]>=0 &&
      rows.push({
        job: r.job,
        id,
        answer: r.answers[i],
        mode: r.mode,
        time: r.done,
        sure: !!r.sure[i],
      }),
    );
  }
  return rows.sort((a, b) => a.time - b.time);
}
export const day = (ms: number) =>
  new Date(ms - 5 * 3600000).toISOString().slice(0, 10);
export const intervals=(d:Data)=>[1,3,7,14,30].map((v,i)=>d.track?.['interval'+i]?.duration??v)
export const viewed=(d:Data)=>activeRuns(d).sort((a,b)=>a.start-b.start).flatMap(r=>r.mode==='Turno'?[]:r.viewed??r.ids)
export function stats(d: Data, j = d.pref.job) {
  const rows = history(d).filter(
    (h) =>
      h.job === j ||
      (h.job !== 2 &&
        j !== 2 &&
        bank[h.id].route === 2 &&
        !["Diagnóstico", "Simulacro"].includes(h.mode)),
  );
  const attempts = new Map<number, (typeof rows)[number]>();
  const successes = new Map<number, number>();
  const assisted=new Set(activeRuns(d).flatMap(r=>r.assisted?.map(i=>r.done+'-'+i)??[]))
  for (const h of rows) {
    if (!attempts.has(h.id)) attempts.set(h.id, h);
    successes.set(
      h.id,
      grade(h.id, h.answer) && !assisted.has(h.time+'-'+h.id) ? (successes.get(h.id) ?? 0) + 1 : 0,
    );
  }
  const first = [...attempts.values()];
  const latest = [...new Map(rows.map((h) => [h.id, h])).values()];
  const right = (h: (typeof rows)[number]) => grade(h.id, h.answer);
  const mistakes=new Map<number,number>();for(const row of rows)if(!right(row))mistakes.set(row.id,(mistakes.get(row.id)??0)+1);const errors = latest
    .filter((h) => !right(h))
    .sort((a, b) => Number(b.sure) - Number(a.sure)||(mistakes.get(b.id)??0)-(mistakes.get(a.id)??0));
  const due = latest.filter(
    (h) =>
      h.time +
        86400000 *
          intervals(d)[
            Math.max(0, Math.min(4, (successes.get(h.id) ?? 0) - 1))
          ] <=
      Date.now(),
  );
  const days = new Set(rows.map((h) => day(h.time)));
  let streak = 0;
  const start = days.has(day(Date.now())) ? 0 : 1;
  while (days.has(day(Date.now() - (start + streak) * 86400000))) streak++;
  function state(t: number) {
    const a = latest.filter((h) => bank[h.id].unit === t);
    if (a.some((h) => !right(h))) return "Por reforzar";
    if (
      a.length >= 5 &&
      first.some(
        (h) => bank[h.id].unit === t && bank[h.id].transfer && right(h),
      )
    )
      return "Dominada";
    return a.length ? "En progreso" : "Disponible";
  }
  return {
    rows,
    first,
    latest,
    right,
    errors,
    due,
    days,
    streak,
    state,
    xp: latest.filter(right).length * 10,
    better: latest.filter((h) => right(h) && !right(attempts.get(h.id)!))
      .length,
  };
}

export function accuracyByTopic(
  rows: Pick<ReturnType<typeof history>[number], "id" | "answer">[],
  unit: number,
) {
  const answers = new Map<number, number>();
  for (const row of rows)
    if (row.answer >= 0 && bank[row.id].unit === unit)
      answers.set(row.id, row.answer);
  const total = answers.size,
    correct = [...answers].filter(([id, a]) => grade(id, a)).length;
  const remaining = Math.max(0, 5 - total);
  return {
    total,
    correct,
    remaining,
    percent: remaining ? null : Math.round((correct * 100) / total),
  };
}
