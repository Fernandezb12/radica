import { question42 } from "./options42";
import { ExamBar, Report42 } from "./Exam42";
import { support } from "./support.ts";
import { editionCases, difficulty } from "./cases42";
import {detail} from "./install5"; import {dossiers5} from "../bank"; import { useRef } from "react";
import { Sheet, sound, Art } from "./Visual.tsx";
import { lessons4 } from "./Aula.tsx";
import { useState } from "react";
import { Tutor } from "../tutor/Tutor.tsx";
import { Desk, steps, Figure, Receipt } from "../turn.tsx";
import {
  bank,
  jobs,
  grade,
  units,
  sources,
  date,
  select,
  pool,
} from "../bank.ts";
import { Bookmark, Flag, ArrowRight } from "lucide-react";
import { change } from "./controller.ts";
import {
  exam as assessment,
  stats,
  type Profile,
  type RecordRun,
} from "./model.ts";
import type { Go } from "./Profiles.tsx";
export type Launch = (
  mode: string,
  list: number[],
  min?: number,
  lesson?: number,
) => void;
const toggle = (a: number[], i: number) =>
  a.includes(i) ? a.filter((x) => x !== i) : [...a, i];

export function Source({ unit, id }: { unit: number; id?: number }) {
  const [name, url] = sources[units[unit][5]];
  return (
    <p className="source">
      {unit === 0 && (id === undefined || id < 5)
        ? "Regla verificada"
        : "Datos del ejercicio · Para ampliar"}{" "}
      ·{" "}
      <a href={url} target="_blank" rel="noreferrer">
        {name} ↗
      </a>{" "}
      · {date}
    </p>
  );
}
export function Activity({
  p,
  record,
  launch,
  go,
  finish,
  review,
}: {
  p: Profile;
  record: RecordRun;
  launch: Launch;
  go: Go;
  finish: (r: RecordRun, auto?: boolean) => void;
  review: (id: number) => void;
}) {
  const deep = editionCases(record.edition),
    item4 = (id: number) =>
      id >= 300 ? deep[id - 300] : question42(id, record.edition);
  const s = structuredClone(record),
    j = s.job,
    exam = assessment(s),
    desk = s.mode === "Turno",
    turn = j === 1 ? [0, 1, 2, 3, 6, 7, 8] : [0, 1, 2, 3, 4, 5];
  const start = useRef(performance.now());
  const [tab, T] = useState(exam || s.mode === "Repaso" || s.mode==="Práctica"||s.ids[s.pos]>=300);
  const stars = Object.keys(p.data.stars)
    .filter((k) => p.data.stars[k])
    .map(Number);
  const seen = stats(p.data, j).rows.map((h) => h.id),
    available = pool(j)
      .filter((q) => !q.transfer)
      .map((q) => q.id);
  function save() {
    if (!s.done)
      change(p, (d) => {
        if (!d.runs[s.rid].done) d.runs[s.rid] = s;
      });
  }
  const k = s.pos,
    id = s.ids[k],
    q = item4(id),
    a = s.answers[k],
    u = units[q.unit],
    step = turn[k],
    answered = a >= 0 && !exam;
  const doc = id < 300 ? support(id) : null;
  function move(i: number) {
    s.viewed=[...new Set([...(s.viewed??s.ids),s.ids[i]])];s.pos = i;
    start.current = performance.now();
    save();
    T(exam || s.mode === "Repaso"||s.mode==="Práctica"||s.ids[i]>=300);
    window.scrollTo(0, 0);
  }
  function answer(i: number) {
    if (s.end && Date.now() >= s.end) return finish(s, true);
    if (s.answers[k] === -1) {
      s.seconds ??= {};
      s.seconds[k] = (performance.now() - start.current) / 1000;
    }
    s.answers[k] = i;
    if (!exam && grade(id, i)) sound(p);
    save();
  }
  const ok = (n: number) =>
    desk || s.mode === "Profundo"
      ? s.answers[n] === 0
      : grade(s.ids[n], s.answers[n]);
  if (s.done) {
    const fail = s.ids.filter((_, i) => !ok(i)); const wrong=s.ids.filter((_,i)=>!ok(i)&&s.answers[i]>=0);
    const timed = s.ids
      .flatMap((_, i) => {
        const seconds = s.seconds?.[i];
        return s.answers[i] >= 0 &&
          seconds !== undefined &&
          Number.isFinite(seconds) &&
          seconds >= 0
          ? [{ i, seconds }]
          : [];
      })
      .sort((a, b) => b.seconds - a.seconds);
    const slow = timed[0];
    const median = timed.length
      ? (timed[Math.floor(timed.length / 2)].seconds +
          timed[Math.floor((timed.length - 1) / 2)].seconds) /
        2
      : 0;
    const duration = (seconds: number) =>
      seconds < 1 ? "< 1 s" : Math.round(seconds) + " s";
    return (
      <>
        <small>
          {s.mode} · {jobs[j]}
        </small>
        <h1>
          {fail.length ? "Revisa tus decisiones" : "¡Recorrido completo!"}
        </h1>
        <div className="flow">
          {s.ids.length - fail.length} {s.ids.length - fail.length === 1 ? "acierto" : "aciertos"} de {s.ids.length} ·{" "}
          {s.answers.filter((x) => x < 0).length} sin responder ·{" "}
          {Math.round((s.done - s.start) / 1000)} s
        </div>
        <p>
          Se conserva la primera entrega confirmada de este intento. Los
          intentos diferentes se añaden a tu historial.
        </p>
        {exam && <Report42 p={p} s={s} go={go} launch={launch} />}
        {slow && s.ids.length > 1 && (
          <section className="panel">
            <small>
              Tiempo hasta la primera respuesta · {timed.length} de{" "}
              {s.ids.length} con registro
            </small>
            <h2>
              {duration(
                timed.reduce((sum, t) => sum + t.seconds, 0) / timed.length,
              )}{" "}
              en promedio
            </h2>
            <p>Mediana · {duration(median)}</p>
            <p>
              {timed.length > 1
                ? "La que más tiempo tomó"
                : "Respuesta registrada"}{" "}
              · Pregunta {slow.i + 1} · {duration(slow.seconds)} ·{" "}
              {ok(slow.i) ? "Acertaste" : "Revisa tu elección"}
            </p>
            <button
              onClick={() => {
                const target = document.getElementById("decision-" + slow.i);
                if (target instanceof HTMLDetailsElement) {
                  target.open = true;
                  const summary = target.querySelector("summary");
                  summary?.focus({ preventScroll: true });
                  summary?.scrollIntoView({ block: "center" });
                }
              }}
            >
              Revisar pregunta {slow.i + 1}
            </button>
          </section>
        )}
        <h3>Siguiente sesión</h3>
        <div className="row">
          <button
            className="primary"
            onClick={() =>
              desk
                ? launch("Transferencia", [j === 1 ? 52 : 37])
                : wrong.length
                  ? review(wrong[0])
                  : launch("Práctica", select(available, 3, seen))
            }
          >
            {desk
              ? "Probar otro expediente"
              : wrong.length
                ? "Practicar este error"
                : "Resolver tres casos"}{" "}
            <ArrowRight />
          </button>
          <button onClick={() => go("Progreso")}>Ver progreso</button>
        </div>
        {!desk && !exam && (
          <p>
            {[...new Set(s.ids.map((i) => item4(i).unit))]
              .map((t) => {
                const list = s.ids.filter((i) => item4(i).unit === t);
                return (
                  units[t][0] +
                  " " +
                  list.filter((i) => ok(s.ids.indexOf(i))).length +
                  "/" +
                  list.length
                );
              })
              .join(" · ")}
          </p>
        )}
        {s.ids.map((i, n) => (
          <details id={"decision-" + n} key={n} open={!ok(n)}>
            <summary>
              {ok(n) ? "✓ Acierto" : s.answers[n] < 0 ? "Omitida" : "Revisar"} ·{" "}
              {desk
                ? steps[turn[n]][0]
                : units[item4(i).unit][0] + " · " + (n + 1)}
              {s.answers[n] >= 0 &&
                s.seconds?.[n] !== undefined &&
                " · " + duration(s.seconds[n])}
            </summary>
            {desk ? (
              <p>
                {steps[turn[n]][3]} · {steps[turn[n]][4]}
              </p>
            ) : (
              <>
                {i >= 300 && <p>{deep[i - 300].doc.note}</p>}
                <small>
                  {difficulty(i, bank[i]?.level)} · Pregunta {n + 1}
                </small>
                <p>{item4(i).task}</p>
                <Explanation
                  edition={s.edition}
                  id={i}
                  a={s.answers[n]}
                  offset={s.order[n]}
                />
                <button onClick={()=>go("Revisar/"+i+"/"+s.rid)}>Estudiar esta decisión</button>
                {i < 300 && (
                  <>
                    <Tutor
                      key={p.id}
                      job={j}
                      id={i}
                      answer={s.answers[n]}
                      excluded={s.ids}
                    />
                  </>
                )}
              </>
            )}
          </details>
        ))}
      </>
    );
  }
  return (
    <>
      {exam ? (
        <ExamBar
          s={s}
          move={move}
          documentOpen={!tab}
          toggleDocument={() => {
            T(!tab);
            window.scrollTo(0, 0);
          }}
          onSubmit={() => finish(s)}
          onAbandon={() => {
            change(p, (d) => {
              if (!d.runs[s.rid].done) d.runs[s.rid].abandoned = true;
            });
            go("Simulacros");
          }}
        />
      ) : (
        <>
          <h2>
            {s.mode} · {k + 1} de {s.ids.length}
          </h2>
          <progress
            aria-label="Preguntas respondidas"
            max={s.ids.length}
            value={s.answers.filter((x) => x >= 0).length}
          />
        </>
      )}
      <div className="split">
        <aside className={tab ? "hide" : ""}>
          <small>{desk ? "Turno de oficina" : "Material del caso"}</small>
          <h2>{desk ? "Petición de copia" : u[0]}</h2>
          {desk ? (
            <>
              {turn.map((v, n) => (
                <p key={n} className={k === n ? "active" : ""}>
                  {n < k ? "✓ " : ""}
                  {steps[v][0]}
                </p>
              ))}
              {(k > 1 || (k === 1 && answered)) && (
                <Receipt answers={s.answers.slice(0, k + 1)} />
              )}
            </>
          ) : (
            <>
              {id >= 300 ? (
                <>
                  <h3>{deep[id - 300].doc.title}</h3>
                  <p>{deep[id - 300].doc.note}</p>
                </>
              ) : (
                doc && (
                  <>
                    <h3>{doc.type}</h3>
                    {doc.rows.length ? (
                      <Sheet
                        headers={doc.headers}
                        rows={
                          id === 0 && answered
                            ? [doc.rows[0], ["Nueva", "0187"]]
                            : doc.rows
                        }
                      />
                    ) : (
                      <Art id={lessons4[q.unit].figura} size={106} />
                    )}
                  </>
                )
              )}
              {!exam && !q.transfer && (
                <>
                  <details onToggle={e=>{if(e.currentTarget.open&&!answered){s.assisted=[...new Set([...(s.assisted??[]),id])];save()}}}>
                    <summary>Ver modelo de referencia</summary>
                    <Figure unit={q.unit} />
                  </details>
                  <details onToggle={e=>{if(e.currentTarget.open&&!answered){s.assisted=[...new Set([...(s.assisted??[]),id])];save()}}}>
                    <summary>Pista del tutor</summary>{detail(id)&&<p>{detail(id)?.tip}</p>}
                    <p>{u[1]}</p>
                    <p>{u[3]}</p>
                  </details>
                  <details onToggle={e=>{if(e.currentTarget.open&&!answered){s.assisted=[...new Set([...(s.assisted??[]),id])];save()}}}>
                    <summary>Explícalo con otro ejemplo</summary>
                    <p>{u[4]}</p>
                  </details>
                </>
              )}
            </>
          )}
          {!exam && (
            <Source
              id={desk ? undefined : q.id}
              unit={desk ? (step < 2 ? 0 : step === 2 ? 2 : q.unit) : q.unit}
            />
          )}
        </aside>
        <div>
          {!exam && (
            <button className="mobile" onClick={() => T(!tab)}>
              {tab ? "Documento" : "Pregunta"}
            </button>
          )}
          <div className={tab ? "" : "smallHide"}>
            {desk ? (
              !answered ? (
                <Desk
                  key={k}
                  step={step}
                  onAnswer={(ok) => answer(ok ? 0 : 1)}
                />
              ) : (
                <section className="sheet">
                  <h2>
                    {a === 0 ? "¡Correcto!" : "Corrección del expediente"}
                  </h2>
                  <b>{steps[step][3]}</b>
                  <p>{steps[step][4]}</p>
                </section>
              )
            ) : (
              <section className="sheet">
                <div className="spread">
                  <small>
                    {dossiers5.has(id)
                      ? "Expediente " + (1 + Math.floor((id - 300) / 3))
                      : "Caso de práctica · R" + id}
                  </small>
                  <button
                    aria-pressed={(exam ? s.marks : stars).includes(id)}
                    onClick={() => {
                      if (exam) s.marks = toggle(s.marks, id);
                      else change(p, (d) => (d.stars[id] = !d.stars[id]));
                      save();
                    }}
                  >
                    {exam ? <Flag /> : <Bookmark />}
                    {exam ? "Marcar" : "Favorito"}
                  </button>
                </div>

                {id>=300&&<details className="evidence5" open><summary>Datos del caso</summary><p>{deep[id-300].doc.note}</p></details>}
                <h3>{q.task}</h3>
                {!exam && (
                  <button
                    className="plain"
                    onClick={() => {
                      T(false);
                      requestAnimationFrame(() =>
                        document.querySelector("aside")?.scrollIntoView(),
                      );
                    }}
                  >
                    Ver el documento
                  </button>
                )}
                {exam ? (
                  <div className="confidence42">
                    <span>Confianza</span>
                    {(["alta", "baja"] as const).map((v) => (
                      <button
                        key={v}
                        aria-pressed={
                          s.confidence?.[k] === v ||
                          (!s.confidence?.[k] && s.sure[k] && v === "alta")
                        }
                        onClick={() => {
                          s.confidence ??= {};
                          if (s.confidence[k] === v) delete s.confidence[k];
                          else s.confidence[k] = v;
                          s.sure[k] = s.confidence[k] === "alta";
                          save();
                        }}
                      >
                        {v === "alta" ? "Alta" : "Baja"}
                      </button>
                    ))}
                  </div>
                ) : (
                  !answered && (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!s.sure[k]}
                        onChange={() => {
                          s.sure[k] = !s.sure[k];
                          save();
                        }}
                      />{" "}
                      Seguridad alta (opcional)
                    </label>
                  )
                )}
                {[0, 1, 2].map((n) => {
                  const i = (n + s.order[k]) % 3;
                  return (
                    <button
                      key={n}
                      className={
                        "option " +
                        (answered
                          ? q.options[i].ok
                            ? "right4"
                            : i === a
                              ? "wrong4"
                              : ""
                          : "")
                      }
                      disabled={answered}
                      aria-pressed={a === i}
                      onClick={() => answer(i)}
                    >
                      {"ABC"[n]} · {q.options[i].label}
                      {answered && (
                        <strong>
                          {q.options[i].ok
                            ? " ✓ Respuesta correcta"
                            : i === a
                              ? " ✕ Tu respuesta"
                              : ""}
                        </strong>
                      )}
                    </button>
                  );
                })}
                {answered && (
                  <>
                    <Explanation edition={s.edition} id={id} a={a} offset={s.order[k]} />
                    <button onClick={() => review(id)}>
                      Practicar uno parecido
                    </button>
                    {!grade(id, a) && (
                      <>
                        <button
                          onClick={() => go("Revisar/" + id + "/" + s.rid)}
                        >
                          Ver paso de la lección
                        </button>
                      </>
                    )}
                    {id<300&&<Tutor key={p.id} job={j} id={id} answer={a} excluded={s.ids}/>}
                  </>
                )}
              </section>
            )}
            {!exam && answered && (
              <div className="row">
                {k < s.ids.length - 1 ? (
                  <button className="primary" onClick={() => move(k + 1)}>
                    Siguiente <ArrowRight />
                  </button>
                ) : (
                  <button className="primary" onClick={() => finish(s)}>
                    Entregar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export function Explanation({
  id,
  a,
  edition,
  offset = 0,
}: {
  id: number;
  a: number;
  edition?: number;
  offset?: number;
}) {
  const q =
    id >= 300 ? editionCases(id>=315?50:edition)[id - 300] : question42(id, edition);
  return (
    <div role="status" className="explain4">
      {a < 0 && <p>Sin responder</p>}
      <b>{q.options[a]?.ok ? "¡Correcto!" : "Revisa la decisión"}</b>
      <details open>
        <summary>Ver por qué</summary>
        {[0, 1, 2].map((n) => {
          const i = (n + offset) % 3,
            o = q.options[i];
          return (
            <p key={i} className={o.ok ? "right4" : i === a ? "wrong4" : ""}>
              {"ABC"[n]} ·
              <strong>
                {o.ok
                  ? "✓ Respuesta correcta · "
                  : i === a
                    ? "✕ Tu respuesta · "
                    : ""}
                {o.label}
                {i === a ? " (tu elección)" : ""}
              </strong>{" "}
              · {o.why}
            </p>
          );
        })}
      </details>
      {id < 300 ? (
        <Source id={q.id} unit={q.unit} />
      ) : (
        <><small>Supuesto del ejercicio · {detail(id)?.reason}</small><Source unit={q.unit} id={id}/></>
      )}
    </div>
  );
}
