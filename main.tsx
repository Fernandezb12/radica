import { Lab } from "./lab.tsx";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  House,
  BookOpen,
  BriefcaseBusiness,
  ClipboardCheck,
  ChartNoAxesColumn,
  LibraryBig,
  ArrowRight,
  Files,
  Boxes,
  Bookmark,
  Flag,
  Clock,
  Users,
  GraduationCap,
  MapPin,
  Play,
  FolderOpen,
  Inbox,
  MessagesSquare,
  Package,
  Send,
  Handshake,
  Search,
  PenLine,
  Table2,
  Building2,
  Target,
} from "lucide-react";
import {
  bank,
  pool,
  units,
  jobs,
  date,
  sources,
  select,
  grade,
  left,
  delay,
} from "./bank.ts";
import { schema, fresh, init, type State, type Run } from "./state.ts";
import { Desk, steps, Figure, Receipt } from "./turn.tsx";
import scene from "./office.svg";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
const icons = [
  Inbox,
  FolderOpen,
  MessagesSquare,
  Package,
  Send,
  Handshake,
  Search,
  PenLine,
  Table2,
  Building2,
  Target,
];
const nav = [
  "Inicio",
  "Cursos",
  "Oficina",
  "Simulacros",
  "Progreso",
  "Biblioteca",
];
const people = ["Sol", "Luna", "Río"];
const toggle = (a: number[], i: number) =>
  a.includes(i) ? a.filter((x) => x !== i) : [...a, i];
const root = createRoot(document.getElementById("root")!);
let db: State = init(),
  warning = "";
try {
  const saved = await get("radica");
  if (saved) db = schema.parse(saved);
} catch {
  warning = "No se pudo leer el progreso. Sesión temporal.";
}
const current = () =>
  decodeURIComponentSafe(location.hash.slice(1)) || "Inicio";
function decodeURIComponentSafe(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return "Inicio";
  }
}
function Source({ unit }: { unit: number }) {
  const [name, url] = sources[units[unit][5]];
  return (
    <p className="source">
      Fuente de contexto ·{" "}
      <a target="_blank" rel="noreferrer" href={url}>
        {name} ↗
      </a>
      <br />
      {unit === 0
        ? "Radicación · artículo 4.2.3"
        : "La solución aplica las condiciones del ejercicio."}{" "}
      · {date}
    </p>
  );
}
function App() {
  const [, update] = useState(0),
    [page, P] = useState(current()),
    [now, N] = useState(Date.now()),
    [tab, T] = useState(false),
    [pair, B] = useState<number[]>([]),
    [minutes, M] = useState(0),
    [size, Z] = useState(10);
  function save() {
    if (!warning)
      set("radica", structuredClone(db)).catch(() => {
        warning = "Almacenamiento no disponible. Exporta tu progreso.";
        update((v) => v + 1);
      });
    update((v) => v + 1);
  }
  function go(s: string) {
    location.hash = s;
    P(s);
    T(false);
    B([]);
    save();
    window.scrollTo(0, 0);
  }
  const p = db.people[db.active],
    j = p.job,
    r = p.runs[j],
    all = pool(j),
    ids = all.map((q) => q.id),
    available = all.filter((q) => !q.transfer).map((q) => q.id);
  const topics = [...new Set(all.map((q) => q.unit))].sort((a, b) =>
    j === 2 ? Number(b === p.focus) - Number(a === p.focus) : a - b,
  );
  const hist = p.history.filter(
      (h) =>
        h.job === j ||
        (bank[h.id].route === 2 &&
          !["Simulacro", "Diagnóstico"].includes(h.mode)),
    ),
    seen = hist.map((h) => h.id);
  const latest = (id: number) => hist.findLast((h) => h.id === id);
  const errors = ids
    .filter((i) => latest(i) && !grade(i, latest(i)!.answer))
    .sort((a, b) => Number(latest(b)!.sure) - Number(latest(a)!.sure));
  const due = ids.filter((i) => {
    const h = latest(i);
    return (
      h &&
      h.time +
        delay(
          hist.filter(
            (x) =>
              x.id === i &&
              grade(i, x.answer) &&
              x.time >
                (hist.findLast((h) => h.id === i && !grade(i, h.answer))
                  ?.time ?? 0),
          ).length,
        ) <=
        now
    );
  });
  const turn = j === 1 ? [0, 1, 2, 3, 6, 7, 8] : [0, 1, 2, 3, 4, 5];
  const desk = r?.mode === "Turno",
    exam = r?.mode === "Simulacro" || r?.mode === "Diagnóstico";
  const busy = r && !r.done,
    locked = busy && exam;
  function launch(mode: string, list: number[], min = 0) {
    if (!list.length) return;
    if (busy && !confirm("¿Reemplazar la actividad en curso?")) return;
    const start = Date.now();
    p.chosen = true;
    p.runs[j] = {
      mode,
      ids: list,
      answers: list.map(() => -1),
      marks: [],
      sure: list.map(() => false),
      pos: 0,
      start,
      end: min ? start + min * 60000 : 0,
      done: 0,
      order: list
        .map((_, i) => i % 3)
        .sort(() => Math.random() - 0.5)
        .map((i) => i),
      offset: 0,
    };
    const shift = Math.floor(Math.random() * 3);
    p.runs[j]!.order = p.runs[j]!.order.map((n) => (n + shift) % 3);
    N(start);
    go("Actividad");
  }
  function finish(s: Run, auto = false) {
    if (s.done) return;
    if (
      !auto &&
      s.answers.includes(-1) &&
      !confirm(
        "Quedan " +
          s.answers.filter((a) => a < 0).length +
          " sin responder. ¿Entregar?",
      )
    )
      return;
    s.done = auto && s.end ? s.end : Date.now();
    if (s.mode === "Turno") {
      p.shifts.push({ job: j, time: s.done, answers: s.answers.slice() });
    } else
      s.ids.forEach((id, k) =>
        p.history.push({
          id,
          answer: s.answers[k],
          time: s.done,
          mode: s.mode,
          job: j,
          sure: !!s.sure[k],
        }),
      );
    save();
  }
  useEffect(() => {
    const f = () => {
      P(current());
      T(false);
      B([]);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!busy || !r.end) return;
    function tick() {
      const n = Date.now();
      N(n);
      if (r && n >= r.end) finish(r, true);
    }
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [r, busy]);
  function choose(i: number) {
    p.job = i;
    p.chosen = true;
    go(p.runs[i] && !p.runs[i]?.done ? "Actividad" : "Oficina");
  }
  function review(i: number) {
    const q = bank[i],
      next =
        all.find(
          (x) =>
            x.unit === q.unit &&
            x.transfer &&
            !seen.includes(x.id) &&
            x.id !== i,
        ) ??
        all.find(
          (x) => x.unit === q.unit && !seen.includes(x.id) && x.id !== i,
        );
    launch("Repaso", [i, ...(next ? [next.id] : [])]);
  }
  const resume = busy ? (
    <button className="primary" onClick={() => go("Actividad")}>
      Continuar · {r.mode} ({r.pos + 1}/{r.ids.length}) <ArrowRight />
    </button>
  ) : null;
  const startTurn = () => {
    p.chosen = true;
    launch(
      "Turno",
      j === 1 ? [4, 0, 5, 10, 17, 13, 46] : [4, 0, 5, 10, 30, 38],
    );
  };
  const home = (
    <>
      <section className="hero">
        <div>
          <small>
            <GraduationCap /> Nivel asistencial · Colombia
          </small>
          <h1>
            Aprende resolviendo
            <br />
            un día de <em>trabajo.</em>
          </h1>
          <p>
            Practica con documentos, atiende solicitudes y toma decisiones en
            una oficina simulada.
          </p>
          <div className="row">
            {resume || (
              <button
                className="primary"
                onClick={() =>
                  p.chosen
                    ? startTurn()
                    : document.getElementById("rutas")?.scrollIntoView()
                }
              >
                {p.chosen ? "Iniciar turno · 6 min" : "Elegir mi ruta"}{" "}
                <ArrowRight />
              </button>
            )}
            <button
              className="ghost"
              onClick={() => launch("Caso de práctica", [0])}
            >
              <Play /> Probar un caso
            </button>
          </div>
        </div>
        <img
          src={scene}
          alt="Oficina con un expediente, sello y vista al río Magdalena"
        />
      </section>
      <section id="rutas">
        <div className="spread">
          <h2>Elige tu cargo</h2>
          <span>
            <MapPin /> Alcaldía de Neiva · Territorial 12
          </span>
        </div>
        <div className="grid">
          {[Files, Boxes].map((Icon, i) => (
            <button className={"job j" + i} key={i} onClick={() => choose(i)}>
              <i>
                <Icon />
              </i>
              <div>
                <small>
                  {i ? "Código 470 · Grado 02" : "Código 407 · Grado 04"}
                </small>
                <h3>{jobs[i]}</h3>
                <span>
                  {i
                    ? "Logística, materiales y calidad"
                    : "Redacción, oficios y sistemas de información"}
                </span>
              </div>
              <ArrowRight />
            </button>
          ))}
        </div>
        <div className="spread">
          <span>
            Ambas rutas incluyen archivo, atención, inventario y mensajería.
          </span>
          <button className="ghost" onClick={() => choose(2)}>
            Ruta general <ArrowRight />
          </button>
        </div>
      </section>
    </>
  );
  function activity(s: Run) {
    const k = s.pos,
      id = s.ids[k],
      q = bank[id],
      a = s.answers[k],
      u = units[q.unit],
      step = turn[k],
      answered = a >= 0 && !exam;
    function move(i: number) {
      s.pos = i;
      save();
      T(false);
      window.scrollTo(0, 0);
    }
    function answer(i: number) {
      if (s.end && Date.now() >= s.end) return finish(s, true);
      s.answers[k] = i;
      save();
    }
    const ok = (n: number) =>
      desk ? s.answers[n] === 0 : grade(s.ids[n], s.answers[n]);
    if (s.done) {
      const fail = s.ids.filter((_, i) => !ok(i));
      return (
        <>
          <small>
            {s.mode} · {jobs[j]}
          </small>
          <h1>
            {fail.length ? "Revisa tus decisiones" : "¡Recorrido completo!"}
          </h1>
          <div className="flow">
            {s.ids.length - fail.length} de {s.ids.length} aciertos ·{" "}
            {s.answers.filter((x) => x < 0).length} omitidas ·{" "}
            {Math.round((s.done - s.start) / 1000)} s
          </div>
          <h3>Siguiente sesión</h3>
          <div className="row">
            <button
              className="primary"
              onClick={() =>
                desk
                  ? launch("Transferencia", [j === 1 ? 52 : 37])
                  : fail.length
                    ? review(fail[0])
                    : launch("Práctica", select(available, 3, seen))
              }
            >
              {desk
                ? "Probar otro expediente"
                : fail.length
                  ? "Practicar este error"
                  : "Resolver tres casos"}{" "}
              <ArrowRight />
            </button>
            <button onClick={() => go("Progreso")}>Ver progreso</button>
          </div>
          {!desk && (
            <p>
              {[...new Set(s.ids.map((i) => bank[i].unit))]
                .map((t) => {
                  const list = s.ids.filter((i) => bank[i].unit === t);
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
            <details key={n} open={!ok(n)}>
              <summary>
                {ok(n) ? "✓ Acierto" : s.answers[n] < 0 ? "Omitida" : "Revisar"}{" "}
                ·{" "}
                {desk
                  ? steps[turn[n]][0]
                  : units[bank[i].unit][0] + " · " + (n + 1)}
              </summary>
              {desk ? (
                <p>
                  {steps[turn[n]][3]} · {steps[turn[n]][4]}
                </p>
              ) : (
                <>
                  <p>{bank[i].task}</p>
                  <Explanation id={i} a={s.answers[n]} />
                </>
              )}
            </details>
          ))}
        </>
      );
    }
    return (
      <>
        <div className="spread">
          <h2>
            {s.mode} · {k + 1} de {s.ids.length}
          </h2>
          {!!s.end && (
            <strong>
              <Clock /> {Math.floor(left(s.end, now) / 60)} min{" "}
              {left(s.end, now) % 60} s
            </strong>
          )}
        </div>
        <progress
          max={s.ids.length}
          value={s.answers.filter((x) => x >= 0).length}
        />
        {exam && (
          <div className="row">
            {s.ids.map((i, n) => (
              <button
                className="num"
                key={i}
                aria-pressed={k === n}
                onClick={() => move(n)}
              >
                {n + 1}
                {s.marks.includes(i) ? " ⚑" : s.answers[n] >= 0 ? " ✓" : ""}
              </button>
            ))}
          </div>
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
                <p>{q.task}</p>
                {!exam && !q.transfer && (
                  <>
                    <Figure unit={q.unit} />
                    <details>
                      <summary>Pista del tutor</summary>
                      <p>{u[1]}</p>
                      <p>{u[3]}</p>
                    </details>
                    <details>
                      <summary>Explícalo con otro ejemplo</summary>
                      <p>{u[4]}</p>
                    </details>
                  </>
                )}
              </>
            )}
            {!exam && (
              <Source
                unit={desk ? (step < 2 ? 0 : step === 2 ? 2 : q.unit) : q.unit}
              />
            )}
          </aside>
          <div>
            <button className="mobile" onClick={() => T(!tab)}>
              {tab ? "Documento" : "Pregunta"}
            </button>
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
                    <small>Caso de práctica · R{id}</small>
                    <button
                      aria-pressed={(exam ? s.marks : p.stars).includes(id)}
                      onClick={() => {
                        if (exam) s.marks = toggle(s.marks, id);
                        else p.stars = toggle(p.stars, id);
                        save();
                      }}
                    >
                      {exam ? <Flag /> : <Bookmark />}
                      {exam ? "Marcar" : "Favorito"}
                    </button>
                  </div>
                  <h3>{q.task}</h3>
                  {!answered && (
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
                  )}
                  {[0, 1, 2].map((n) => {
                    const i = (n + s.order[k]) % 3;
                    return (
                      <button
                        key={n}
                        className="option"
                        disabled={answered}
                        aria-pressed={a === i}
                        onClick={() => answer(i)}
                      >
                        {"ABC"[n]} · {q.options[i].label}
                      </button>
                    );
                  })}
                  {answered && <Explanation id={id} a={a} />}
                </section>
              )}
              <div className="row">
                {exam && k > 0 && (
                  <button onClick={() => move(k - 1)}>Anterior</button>
                )}
                {(answered || exam) && k < s.ids.length - 1 && (
                  <button className="primary" onClick={() => move(k + 1)}>
                    Siguiente <ArrowRight />
                  </button>
                )}
                {(exam || (answered && k === s.ids.length - 1)) && (
                  <button className="primary" onClick={() => finish(s)}>
                    Entregar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
  function content() {
    if (page === "Actividad" && r) return activity(r);
    if (page === "Oficina")
      return (
        <>
          <small>{jobs[j]}</small>
          <h1>Turno de oficina</h1>
          <section className="hero">
            <div>
              <h2>08:10 · Una copia urgente</h2>
              <p>
                Recibe dos anexos, genera el comprobante y{" "}
                {j === 1
                  ? "organiza la entrega y el cambio de salón."
                  : "revisa el oficio y la hoja de seguimiento."}
              </p>
              <div className="row">
                {resume}
                <button className="primary" onClick={startTurn}>
                  Iniciar turno · 6 min <ArrowRight />
                </button>
              </div>
            </div>
            <img src={scene} alt="Mesa de trabajo" />
          </section>
          <h2>Estaciones</h2>
          {courses(true)}
        </>
      );
    if (page === "Cursos")
      return (
        <>
          <small>{jobs[j]}</small>
          <h1>Cursos</h1>
          {resume}
          {j === 2 && (
            <label>
              Énfasis{" "}
              <select
                value={p.focus}
                onChange={(e) => {
                  p.focus = +e.target.value;
                  save();
                }}
              >
                {[1, 2, 7, 8].map((n, k) => (
                  <option value={n} key={n}>
                    {
                      [
                        "Archivo",
                        "Atención",
                        "Secretaría",
                        "Apoyo administrativo",
                      ][k]
                    }
                  </option>
                ))}
              </select>
            </label>
          )}
          <h3>Plan de hoy</h3>
          <div className="row">
            {[10, 20, 40].map((m, i) => (
              <button
                key={m}
                onClick={() =>
                  launch("Plan de " + m + " min", [
                    ...new Set([
                      due[0] ?? errors[0] ?? available[0],
                      all.find((q) => q.route !== 2 && !seen.includes(q.id))
                        ?.id ?? available.at(-1)!,
                      ...select(available, 3 + i * 5, seen),
                      all.find((q) => q.transfer && !seen.includes(q.id))?.id ??
                        ids.at(-1)!,
                    ]),
                  ])
                }
              >
                {m} minutos
              </button>
            ))}
          </div>
          <h2>Microlecciones</h2>
          {courses(false)}
        </>
      );
    if (page === "Simulacros")
      return (
        <>
          <small>{jobs[j]}</small>
          <h1>Simulacros</h1>
          {resume}
          <div className="grid">
            <section className="sheet">
              <h2>Bloque de práctica</h2>
              <p>
                Configuración libre. Las explicaciones aparecen al entregar.
              </p>
              <div className="row">
                <select
                  aria-label="Cantidad"
                  value={size}
                  onChange={(e) => Z(+e.target.value)}
                >
                  {[10, 20, 40]
                    .filter((x) => x <= available.length)
                    .map((x) => (
                      <option key={x} value={x}>
                        {x} preguntas
                      </option>
                    ))}
                </select>
                <select
                  aria-label="Tiempo"
                  value={minutes}
                  onChange={(e) => M(+e.target.value)}
                >
                  {[0, 1, 10, 20, 40, 60].map((x) => (
                    <option value={x} key={x}>
                      {x ? x + " min" : "Sin reloj"}
                    </option>
                  ))}
                </select>
              </div>
              <button
                className="primary"
                onClick={() =>
                  launch("Simulacro", select(available, size, seen), minutes)
                }
              >
                Comenzar simulacro
              </button>
            </section>
            <section className="sheet">
              <h2>Diagnóstico inicial</h2>
              <p>Un caso por unidad · Sin reloj</p>
              <button
                onClick={() =>
                  launch("Diagnóstico", select(available, topics.length, seen))
                }
              >
                Iniciar diagnóstico
              </button>
              <h3>
                <Users /> Reto en dupla
              </h3>
              <button onClick={() => go("Dupla")}>Jugar por turnos</button>
            </section>
          </div>
        </>
      );
    if (page === "Dupla")
      return (
        <section className="sheet">
          <small>Mismo dispositivo · Sin sincronización</small>
          <h2>
            {pair.length < 2
              ? "Turno " + (pair.length + 1)
              : "Comparen sus razones"}
          </h2>
          <p>{bank[18].task}</p>
          {pair.length < 2 ? (
            [2, 0, 1].map((i) => (
              <button
                className="option"
                key={i}
                onClick={() => B([...pair, i])}
              >
                {bank[18].options[i].label}
              </button>
            ))
          ) : (
            <>
              <p>
                {pair
                  .map(
                    (v, i) =>
                      "Turno " + (i + 1) + " · " + bank[18].options[v].label,
                  )
                  .join(" / ")}
              </p>
              <Explanation id={18} a={pair[0]} />
              <button onClick={() => B([])}>Repetir</button>
            </>
          )}
        </section>
      );
    if (page === "Biblioteca")
      return (
        <>
          <h1>Biblioteca</h1>
          <p>
            Práctica independiente basada en funciones. Última revisión del
            material · {date}.
          </p>
          <h2>Fuentes y contexto</h2>
          {sources.map(([s, url], i) => (
            <p key={i}>
              <a href={url} target="_blank" rel="noreferrer">
                {s} ↗
              </a>
            </p>
          ))}
          <h2>Novedades</h2>
          <p>
            El aviso de septiembre de 2026 sobre verificación de requisitos es
            histórico. Consulta los actos posteriores en la CNSC antes de
            planear tu participación.
          </p>
          <a href="https://www.cnsc.gov.co/sites/default/files/2026-02/acuerdo-no-1-alcaldia-de-neiva.pdf">
            Acuerdo 1 · Neiva · Proceso 2728 ↗
          </a>
        </>
      );
    if (page === "Progreso") {
      const first = hist.filter((h, i) => seen.indexOf(h.id) === i),
        ret = hist.filter((h, i) =>
          hist
            .slice(0, i)
            .some((v) => v.id === h.id && h.time - v.time >= 86400000),
        );
      return (
        <>
          <h1>Mi progreso</h1>
          <p>
            {people[db.active]} · {jobs[j]} · Temas comunes compartidos entre
            rutas. Los simulacros se guardan por cargo.
          </p>
          <div className="flow">
            {hist.length} {hist.length === 1 ? "intento" : "intentos"} ·{" "}
            {first.filter((h) => grade(h.id, h.answer)).length}/{first.length}{" "}
            aciertos iniciales · Retención a partir de 24 h{" "}
            {ret.filter((h) => grade(h.id, h.answer)).length}/{ret.length}
          </div>
          <div className="row">
            {[
              errors,
              due,
              p.stars.filter((i) => ids.includes(i)),
              available.filter((i) => !seen.includes(i)),
            ].map((list, i) => (
              <button
                key={i}
                disabled={!list.length}
                onClick={() =>
                  i === 0
                    ? review(list[0])
                    : launch("Repaso", list.slice(0, 10))
                }
              >
                {
                  [
                    "Errores",
                    "Repasos de hoy",
                    "Favoritos",
                    "Preguntas nuevas",
                  ][i]
                }{" "}
                · {list.length}
              </button>
            ))}
          </div>
          {r && (
            <button onClick={() => go("Actividad")}>
              {r.done ? "Último informe" : "Continuar"}
            </button>
          )}
          {topics.map((t) => {
            const a = first.filter(
              (h) => bank[h.id].unit === t && grade(h.id, h.answer),
            );
            return (
              <p key={t}>
                {units[t][0]} · {a.length} aciertos iniciales ·{" "}
                {a.some((h) => bank[h.id].transfer) && a.length > 1
                  ? "✓ Transferencia lograda"
                  : "Falta practicar"}
              </p>
            );
          })}
          <h2>Turnos de oficina</h2>
          {p.shifts.filter((h) => h.job === j).length === 0 && (
            <p>Falta practicar</p>
          )}
          {p.shifts
            .filter((h) => h.job === j)
            .slice(-5)
            .reverse()
            .map((h) => (
              <details key={h.time}>
                <summary>
                  {new Date(h.time).toLocaleString("es-CO")} ·{" "}
                  {h.answers.filter((a) => !a).length}/{h.answers.length}
                </summary>
                {h.answers.map((a, i) => (
                  <p key={i}>
                    {steps[turn[i]][0]} · {a ? "Revisar" : "Correcto"} ·{" "}
                    {steps[turn[i]][4]}
                  </p>
                ))}
              </details>
            ))}
          <h2>Datos locales</h2>
          <button
            onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([JSON.stringify(db)], { type: "application/json" }),
              );
              a.download = "radica.json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            }}
          >
            Exportar perfiles
          </button>
          <label>
            {" "}
            Importar perfiles{" "}
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const data = schema.parse(JSON.parse(await f.text()));
                  if (confirm("¿Sustituir todos los perfiles locales?")) {
                    db = data;
                    go("Inicio");
                  }
                } catch {
                  alert("Archivo incompatible. Se conservan tus datos.");
                }
              }}
            />
          </label>
          <button
            onClick={() => {
              if (
                confirm(
                  "¿Borrar todo el progreso de " + people[db.active] + "?",
                )
              ) {
                db.people[db.active] = fresh();
                go("Inicio");
              }
            }}
          >
            Borrar este perfil
          </button>
          <p>
            <label>
              <input
                type="checkbox"
                checked={p.reduce}
                onChange={() => {
                  p.reduce = !p.reduce;
                  save();
                }}
              />{" "}
              Reducir movimiento
            </label>
          </p>
        </>
      );
    }
    return home;
  }
  function courses(station: boolean) {
    return (
      <div className="grid">
        {topics.map((t) => {
          const Icon = icons[t],
            u = units[t],
            list = all.filter((q) => q.unit === t);
          return (
            <details key={t}>
              <summary>
                <Icon /> {u[0]} · {station ? "Caso" : "5 a 8 min"}
              </summary>
              {station && <Lab t={t} />}
              <p>{u[1]}</p>
              <Figure unit={t} />
              <p>{u[3]}</p>
              <details>
                <summary>Explícalo con otro ejemplo</summary>
                {u[4]}
              </details>
              <Source unit={t} />
              <button
                className="primary"
                onClick={() =>
                  launch(station ? "Estación" : "Lección", [
                    ...select(
                      list.filter((q) => !q.transfer).map((q) => q.id),
                      station ? 1 : 2,
                      seen,
                    ),
                    list.at(-1)!.id,
                  ])
                }
              >
                Resolver casos
              </button>
            </details>
          );
        })}
      </div>
    );
  }
  return (
    <div className={p.reduce ? "reduce" : ""}>
      <header>
        <div className="bar">
          <button className="brand" onClick={() => go("Inicio")}>
            <i>
              <Files />
            </i>
            Radica
          </button>
          <nav>
            {[
              House,
              BookOpen,
              BriefcaseBusiness,
              ClipboardCheck,
              ChartNoAxesColumn,
            ].map((Icon, i) => (
              <button
                className={nav[i] === page ? "active" : ""}
                key={i}
                onClick={() => go(nav[i])}
              >
                <Icon />
                {nav[i]}
              </button>
            ))}
          </nav>
          <button className="lib" onClick={() => go("Biblioteca")}>
            <LibraryBig /> Biblioteca
          </button>
          <select
            aria-label="Estudiante local"
            value={db.active}
            onChange={(e) => {
              db.active = +e.target.value;
              go("Inicio");
            }}
          >
            {people.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </header>
      <main>
        {warning && <p role="alert">{warning}</p>}
        {(page !== "Inicio" || p.chosen) && (
          <div className="spread">
            <select
              aria-label="Cambiar ruta"
              value={j}
              onChange={(e) => choose(+e.target.value)}
            >
              {jobs.map((v, i) => (
                <option key={v} value={i}>
                  {v}
                </option>
              ))}
            </select>
            {busy && page !== "Actividad" && resume}
          </div>
        )}
        {locked && page !== "Actividad" ? (
          <section className="sheet">
            <h2>{r.mode} en curso</h2>
            <p>Las ayudas se habilitan al entregar.</p>
            {resume}
          </section>
        ) : (
          content()
        )}
      </main>
    </div>
  );
}
function Explanation({ id, a }: { id: number; a: number }) {
  const q = bank[id];
  return (
    <div className={grade(id, a) ? "good" : "bad"}>
      <b>{grade(id, a) ? "¡Correcto!" : "Revisa la decisión"}</b>
      {q.options.map((o, i) => (
        <p key={i}>
          <strong>
            {o.ok ? "✓ " : ""}
            {o.label}
            {i === a ? " (tu elección)" : ""}
          </strong>{" "}
          · {o.why}
        </p>
      ))}
      <Source unit={q.unit} />
    </div>
  );
}
root.render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Sin caché local"));
