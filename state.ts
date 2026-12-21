import { z } from "zod";
import { bank, pool } from "./bank.ts";
const id = z
    .number()
    .int()
    .min(0)
    .max(bank.length - 1),
  job = z.number().int().min(0).max(2),
  num = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  opt = z.number().int().min(-1).max(2);
const attempt = z.object({
  id,
  answer: opt,
  time: num,
  sure: z.boolean(),
  job,
  mode: z.string().max(40),
});
export const session = z
  .object({
    mode: z.string().max(40),
    ids: z.array(z.int().min(0).max(314)).min(1).max(60),
    answers: z.array(opt),
    marks: z.array(z.int().min(0).max(314)),
    sure: z.array(z.boolean()),
    pos: num,
    start: num,
    end: num,
    done: num,
    offset: job,
    order: z.array(job).default([]),
  })
  .refine(
    (v) =>
      v.ids.every((i) => (v.mode === "Profundo" ? i >= 300 : i < 300)) &&
      v.order.length === v.ids.length &&
      v.pos < v.ids.length &&
      v.ids.length === v.answers.length &&
      new Set(v.ids).size === v.ids.length,
  );
export const person = z
  .object({
    job,
    chosen: z.boolean(),
    shifts: z
      .array(z.object({ job, time: num, answers: z.array(opt).max(7) }))
      .default([]),
    history: z.array(attempt),
    stars: z.array(id),
    runs: z.array(session.nullable()).length(3),
    focus: z.number().int().min(0).max(10),
    reduce: z.boolean(),
  })
  .refine((p) =>
    p.runs.every((s, i) => !s || s.ids.every((n) => pool(i).includes(bank[n]))),
  );
export const schema = z.object({
  version: z.literal(1),
  active: job,
  people: z.array(person).length(3),
});
export type State = z.infer<typeof schema>;
export type Person = State["people"][number];
export type Run = NonNullable<Person["runs"][number]>;
export const fresh = (): Person => ({
  job: 0,
  chosen: false,
  history: [],
  shifts: [],
  stars: [],
  runs: [null, null, null],
  focus: 1,
  reduce: false,
});
export const init = (): State => ({
  version: 1,
  active: 0,
  people: [fresh(), fresh(), fresh()],
});
