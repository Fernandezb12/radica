import {Notebook,Focus5} from "./Learn5"; import { viewed,accuracyByTopic } from "./model";
import { JobIntro } from "./JobIntro";
import { Originals, Badge } from "./Visual";
import { Modes, Evolution } from "./Modes.tsx";
import { lessons4,Gateway } from "./Aula.tsx";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  Clock,
  BookOpen,
  ClipboardCheck,
  Layers,
  Users,
  ChevronRight,
  CalendarDays,
  Award,
  Target,
} from "lucide-react";
import { bank, pool, units, sources, date, grade, select } from "../bank.ts";
import { day, stats, reports, type RecordRun, type Profile } from "./model.ts";
import { change } from "./controller.ts";
import { type Launch, Explanation } from "./Activity.tsx";
import type { Go } from "./Profiles.tsx";
import scene from "../office.svg";
export type Props = { p: Profile; go: Go; launch: Launch };
export function Today({
  p,
  go,
  launch,
  current,
}: Props & { current?: RecordRun }) {
  const d = p.data,
    v = d.pref,
    j = v.job,
    s = stats(d),
    q = s.errors[0] ?? s.due[0],
    topic = q ? bank[q.id].unit : 0;
  const available = pool(j).filter((q) => !q.transfer);
  const chosen =
    available.find(
      (x) => x.unit === topic && !s.rows.some((h) => h.id === x.id),
    ) ?? available.find((x) => x.unit === topic)!;
  const seen = viewed(d);
 const tier=s.latest.length<5?1:s.latest.filter(s.right).length/s.latest.length>=0.8?4:s.latest.filter(s.right).length/s.latest.length>=0.6?3:2
 const fresh=available.filter(x=>!seen.includes(x.id)),recommended=fresh.filter(x=>x.level<=tier)
 const candidates=recommended.length>=v.goal/2?recommended:fresh
  const rec = current
    ? "Continúa tu actividad"
    : q
      ? "Refuerza " + units[topic][0].toLowerCase()
      : s.first.length
        ? "Tu siguiente misión"
        : "Primera misión";
  const title = current
    ? current.mode
    : q
      ? units[topic][0]
      : s.first.length
        ? "Tres decisiones de oficina"
        : "Recibe una petición";
  const today = reports(d, j)
    .filter((r) => day(r.done) === day(Date.now()))
    .reduce(
      (total, r) => total + Math.min(r.done - r.start, r.ids.length * 300000),
      0,
    );
  function plan() {
    const eligible = candidates.map(q=>q.id)
 const list=[...new Set([...s.due.slice(0,Math.floor(v.goal/6)).map(h=>h.id),...(q?[q.id]:[]),...select(eligible.length?eligible:available.map(q=>q.id),v.goal/2,seen)])]
 launch('Plan de '+v.goal+' min',list.slice(0,v.goal/2))
  }
  return (
    <>
      <div className="spread">
        <h1>{v.name ? "Hola, " + v.name : "Tu día de estudio"}</h1>
        <span>
          {new Intl.DateTimeFormat("es-CO", {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "America/Bogota",
          }).format(new Date())}
        </span>
      </div>
      {!current && <JobIntro key={j} home p={p} expanded={!s.first.length} />}
      {!current && <Gateway p={p} go={go} />}
      <section className="today">
        <div>
          <small>
            <Clock /> {rec} ·{" "}
            {current
              ? Math.max(1, current.ids.length - current.pos)
              : q
                ? 3
                : 5}{" "}
            min
          </small>
          <h2>{title}</h2>
          <p>
            {current
              ? "Retoma la decisión " +
                (current.pos + 1) +
                " de " +
                current.ids.length +
                " sin perder tus respuestas."
              : q
                ? s.errors.length
                  ? "En tu última respuesta quedó un detalle por corregir. Practica con el soporte a la vista."
                  : "Ya pasó el intervalo de repaso. Comprueba si recuerdas el procedimiento."
                : s.first.length
                  ? "Aplica lo aprendido en una selección de casos de tu cargo."
                  : "Aprende a asignar el consecutivo y a dejar constancia de una solicitud en ventanilla."}
          </p>
          <button
            className="primary"
            onClick={() =>
              current
                ? go("Actividad/" + current.rid)
                : launch(
                    q ? "Refuerzo" : "Misión",
                    q
                      ? [...new Set([q.id, chosen.id])]
                      : s.first.length
                        ? select(
                            available.map((x) => x.id),
                            3,
                            seen,
                          )
                        : [0, 1, 2],
                  )
            }
          >
            {current ? "Continuar" : q ? "Reforzar ahora" : "Empezar misión"}
            <ArrowRight />
          </button>
        </div>
        <img src={scene} alt="Mesa de recepción frente al río Magdalena" />
      </section>
      <div className="dashboard">
        <section>
          <h2>Tu plan de hoy</h2>
          <button className="line" onClick={() => go("Ruta")}>
            <i>
              <BookOpen />
            </i>
            <div>
              <strong>Recorrer mi ruta</strong>
              <span>Siete estaciones comunes y dos de tu cargo</span>
            </div>
            <ChevronRight />
          </button>
          <button className="line" onClick={() => go("Tarjetas")}>
            <i>
              <Layers />
            </i>
            <div>
              <strong>Tarjetas de memoria</strong>
              <span>Recuerda primero y comprueba después</span>
            </div>
            <ChevronRight />
          </button>
          <button
            className="line"
            onClick={() => go(s.first.length ? "Progreso" : "Simulacros")}
          >
            <i>
              <ClipboardCheck />
            </i>
            <div>
              <strong>
                {s.first.length
                  ? "Revisar mis resultados"
                  : "Diagnóstico inicial"}
              </strong>
              <span>
                {s.first.length
                  ? s.due.length +
                    (s.due.length === 1
                      ? " repaso pendiente · "
                      : " repasos pendientes · ") +
                    s.errors.length +
                    " por corregir"
                  : "Una decisión por unidad · Sin reloj"}
              </span>
            </div>
            <ChevronRight />
          </button>
        </section>
        <section className="panel goal">
          <small>
            <Target /> Meta diaria
          </small>
          <h2>
            {Math.floor(today / 60000)} de {v.goal} min
          </h2>
          <progress value={Math.max(0, today)} max={v.goal * 60000} />
          <p>Tiempo estimado en actividades entregadas.</p>
          <div className="row">
            {[10, 20, 30, 40].map((n) => (
              <button
                key={n}
                aria-pressed={n === v.goal}
                onClick={() =>
                  change(p, (t) => (t.pref.goal = n as 10 | 20 | 30 | 40))
                }
              >
                {n} min
              </button>
            ))}
          </div>
          <p>{q?'Empieza por el repaso pendiente de '+units[topic][0]+'.':'Lee primero la explicación del módulo.'} {fresh.length?'Seleccionamos casos nuevos según tus últimos resultados.':'Terminaste los casos independientes. Puedes repasar o elegir expedientes.'}</p>
<button onClick={()=>go('Aula/'+lessons4[topic].id)}>Teoría · {units[topic][0]}</button>
<button onClick={plan}>
            Practicar mi plan <ArrowRight />
          </button>
        </section>
      </div>
      {p.created && !sessionStorage.getItem("later-" + p.id) && (
        <div className="notice">
          Guarda un código privado para recuperar tu perfil.{" "}
          <button onClick={() => go("Perfil")}>Ir a recuperación</button>{" "}
          <button
            onClick={(e) => {
              sessionStorage.setItem("later-" + p.id, "1");
              e.currentTarget.parentElement!.hidden = true;
            }}
          >
            Más tarde
          </button>
        </div>
      )}
    </>
  );
}
export function Progress({
  p,
  go,
  launch,
  review,
  archive = false,
}: Props & { review: (i: number) => void; archive?: boolean }) {
  const d = p.data,
    j = archive ? 2 : d.pref.job,
    s = stats(d, j),
    topics = [...new Set(pool(j).map((q) => q.unit))];
  const [filter, F] = useState("Todos"),
    all = reports(d, j),
    transfer = s.first.filter((h) => bank[h.id].transfer);
  const ret = s.rows.filter((h) =>
    s.first.some((a) => a.id === h.id && h.time - a.time >= 86400000),
  );
  const days = Array.from({ length: 14 }, (_, i) =>
    day(Date.now() - (13 - i) * 86400000),
  );
  const exposed=new Set(viewed(d));const favorites = pool(j)
    .filter((x) => d.stars[x.id] && !x.transfer)
    .map((x) => x.id);
  const answered = s.first.filter(s.right);
  return (
    <>
      <h1>{archive ? "Archivo de la ruta general" : "Mi progreso"}</h1>
      {archive ? (
        <>
          <p>
            Solo consulta · El avance general anterior permanece fuera de las
            rutas activas.
          </p>
          {d.legacy?.history
            .filter((h) => h.job === 2)
            .map((h, i) => (
              <details key={i}>
                <summary>
                  {h.mode} · R{h.id}
                </summary>
                {bank[h.id].task}
                <Explanation id={h.id} edition={h.id>=315?50:undefined} a={h.answer} />
              </details>
            ))}
          {d.legacy?.shifts
            .filter((h) => h.job === 2)
            .map((h, i) => (
              <p key={i}>
                Turno · {h.answers.filter((x) => x === 0).length}/
                {h.answers.length}
              </p>
            ))}
        </>
      ) : (
        <>
          <Notebook p={p} go={go} launch={launch}/><Evolution p={p} go={go} />
          <p>
            Un error abierto es una última respuesta incorrecta. El repaso se
            programa para más adelante, así que puedes tener errores y cero
            repasos vencidos hoy. Los casos inéditos son de transferencia y se
            registran por separado.
          </p>
          <div className="numbers">
            {[
              ["Primer intento", answered.length + " / " + s.first.length],
              [
                "Casos inéditos",
                transfer.filter(s.right).length + " / " + transfer.length,
              ],
              [
                "Repaso tras 24 h",
                ret.filter(s.right).length + " / " + ret.length,
              ],
              ["Días seguidos", s.streak],
            ].map(([k, v]) => (
              <div key={k}>
                <b>{v === "0 / 0" ? "Todavía sin datos" : v}</b>
                {k}
              </div>
            ))}
          </div>
          <div className="row">
            {["Errores", "Repasos pendientes", "Favoritos", "Casos nuevos"].map(
              (name, i) => {
                const list = [
                  s.errors.map((h) => h.id),
                  s.due.map((h) => h.id),
                  favorites,
                  pool(j)
                    .filter(
                      (x) =>
                        !x.transfer && !exposed.has(x.id),
                    )
                    .map((x) => x.id),
                ][i];
                return (
                  <button
                    disabled={!list.length}
                    key={name}
                    onClick={() =>
                      i === 0
                        ? review(list[0])
                        : launch(name, list.slice(0, 10))
                    }
                  >
                    {name} · {list.length}
                  </button>
                );
              },
            )}
          </div>
          <div className="dashboard">
            <section className="panel">
              <h2>Por competencia</h2>
              <p>
                El dominio es orientativo. Requiere cinco casos distintos correctos, uno
                inédito al primer intento y sin errores abiertos.
              </p>
              <p>
                El porcentaje de aciertos aparece desde cinco casos distintos.
                Cuenta la última respuesta de cada caso y excluye las omisiones.
              </p>
              {topics.map((t) => {
                const { total, correct, percent, remaining } = accuracyByTopic(
                  s.rows,
                  t,
                );
                return (
                  <div className="skill" key={t}>
                    <div className="spread">
                      <b>{units[t][0]}</b>
                      <strong>
                        {percent === null
                          ? total===0?"Sin evaluar":remaining === 1
                            ? "Falta 1 caso"
                            : "Faltan " + remaining + " casos"
                          : percent + " %"}
                      </strong>
                    </div>
                    {percent !== null && (
                      <progress
                        style={{ width: "100%" }}
                        aria-label={"Aciertos en " + units[t][0]}
                        max={total}
                        value={correct}
                      />
                    )}
                    <p style={{ margin: "4px 0 14px" }}>
                      {s.state(t)} ·{" "}
                      {total
                        ? correct + " de " + total + " correctos"
                        : "Sin respuestas"}
                    </p>
                  </div>
                );
              })}
            </section>
            <section className="panel">
              <h3>
                <CalendarDays /> Últimos 14 días
              </h3>
              <div className="calendar">
                {days.map((d) => (
                  <span
                    title={d}
                    key={d}
                    className={s.days.has(d) ? "active" : ""}
                  >
                    {d.slice(-2)}
                    {s.days.has(d) ? " ✓" : ""}
                  </span>
                ))}
              </div>
              <p>Hora de Bogotá · ✓ día de práctica.</p>
              <h3>
                <Award /> {s.xp} XP
              </h3>
              <p>
                10 XP por caso distinto con última respuesta correcta. Los
                comunes se cuentan una vez por ruta.
              </p>
              {[
                ["Constancia", s.days.size >= 3, "Practica tres días"],
                ["Mejora", !!s.better, "Corrige un error inicial"],
                [
                  "Dominio",
                  topics.some((t) => s.state(t) === "Dominada"),
                  "Domina una unidad",
                ],
              ].map(([k, v, h]) => (
                <p key={String(k)}>
                  <b>
                    {v ? "✓ " : ""}
                    {k}
                  </b>{" "}
                  · {h}
                </p>
              ))}
            </section>
          </div>
        </>
      )}
      <h2>Historial de informes</h2>
      <select
        aria-label="Filtrar informes"
        value={filter}
        onChange={(e) => F(e.target.value)}
      >
        {["Todos", ...new Set(all.map((r) => r.mode))].map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      {!all.length && <p>Tus entregas aparecerán aquí.</p>}
      {all
        .filter((r) => filter === "Todos" || r.mode === filter)
        .map((r, i) => {
          const score = (run: RecordRun) =>
            run.answers.filter((a, k) =>
              ["Turno", "Profundo"].includes(run.mode)
                ? a === 0
                : grade(run.ids[k], a),
            ).length;
          const prev = all.find(
            (v) =>
              v.mode === r.mode &&
              v.done < r.done &&
              v.ids.length === r.ids.length,
          );
          return (
            <button
              className="line"
              key={r.rid}
              disabled={archive}
              onClick={() => go("Actividad/" + r.rid)}
            >
              <div>
                <strong>
                  {r.mode} · {score(r)}/{r.ids.length}
                </strong>
                <span>
                  {new Date(r.done).toLocaleString("es-CO")}
                  {prev
                    ? " · Cambio de " +
                      (score(r) - score(prev)) +
                      (Math.abs(score(r) - score(prev)) === 1
                        ? " acierto"
                        : " aciertos")
                    : ""}
                </span>
              </div>
              <ChevronRight />
            </button>
          );
        })}
      {!archive && d.legacy && (
        <details>
          <summary>Respuestas importadas de fase 2</summary>
          {d.legacy.history
            .filter((h) => h.job === j)
            .map((h, i) => (
              <p key={i}>
                {h.mode} · R{h.id} ·{" "}
                {h.answer < 0 ? "Omitida" : bank[h.id].options[h.answer].label}
              </p>
            ))}
          {d.legacy.shifts
            .filter((h) => h.job === j)
            .map((h, i) => (
              <p key={i}>
                Turno · {h.answers.filter((a) => a === 0).length}/
                {h.answers.length}
              </p>
            ))}
        </details>
      )}
    </>
  );
}
export function Practice({
  p,
  launch,
  go,
  resume,
}: Props & { resume: ReactNode }) {
  const [size, Z] = useState(10),
    [minutes, M] = useState(0),
    all = pool(p.data.pref.job).filter((q) => !q.transfer),
    seen = viewed(p.data);
  return (
    <>
      <div className="spread">
        <h1>Simulacros</h1>
        {!location.search.includes("prueba") && (
          <a href="?prueba=1" target="_blank" rel="noreferrer">
            Probar sin afectar mi progreso ↗
          </a>
        )}
      </div>
      {resume}
      <Focus5 p={p} go={go} launch={launch}/><Modes
        p={p}
        go={go}
        launch={launch}
        custom={
          <section className="panel">
            <Badge id="personalizado" />
            <small>Personalizado</small>
            <h2>Bloque de práctica</h2>
            <p>
              Marca preguntas y revisa tus decisiones al entregar. Configuración
              de práctica independiente.
            </p>
            <div className="row">
              <select
                aria-label="Cantidad"
                value={size}
                onChange={(e) => Z(+e.target.value)}
              >
                {[10, 20, 40]
                  .filter((x) => x <= all.length)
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
                {[0, 1, 10, 20, 40, 60].map((v) => (
                  <option value={v} key={v}>
                    {v ? v + " min" : "Sin reloj"}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="primary"
              onClick={() =>
                launch(
                  "Simulacro",
                  select(
                    all.map((x) => x.id),
                    size,
                    seen,
                  ),
                  minutes,
                )
              }
            >
              Comenzar simulacro
            </button>
          </section>
        }
        diagnostic={
          <section className="panel">
            <Badge id="diagnostico" />
            <small>Primer paso</small>
            <h2>Diagnóstico inicial</h2>
            <p>
              9 preguntas de distintas unidades. Sin reloj y sin ayudas hasta
              entregar.
            </p>
            <button
              onClick={() =>
                launch(
                  "Diagnóstico",
                  select(
                    all.filter((q) => q.level <= 2).map((q) => q.id),
                    9,
                    seen,
                  ),
                )
              }
            >
              Iniciar diagnóstico
            </button>
          </section>
        }
        duo={
          <section className="panel">
            <Badge id="dupla" />
            <small>Dos participantes</small>
            <h2>Reto en dupla</h2>
            <p>
              5 o 10 casos por turnos. Sin reloj ni ayudas. Comparen ambas
              respuestas tras el segundo voto.
            </p>
            <button className="line" onClick={() => go("Dupla")}>
              Reto en dupla <ChevronRight />
            </button>
          </section>
        }
      />{" "}
    </>
  );
}
export function Dupla() {
  const [ids, I] = useState<number[]>([]),
    [round, R] = useState(0),
    [votes, V] = useState<number[]>([]),
    [pass, P] = useState(false),
    [first, F] = useState(0),
    [score, S] = useState([0, 0]);
  function start(n: number) {
    const list = bank
      .filter((x) => x.id<300 && x.route === 2 && !x.transfer)
      .map((x) => x.id);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    if (list[0] === ids.at(-1)) list.reverse();
    I(list.slice(0, n));
    R(0);
    V([]);
    F(ids.length ? 1 - first : 0);
    S([0, 0]);
  }
  const q = bank[ids[round]],
    who = (first + round + votes.length) % 2;
  return (
    <section className="panel editor">
      <small>
        <Users /> Reto en dupla
      </small>
      {!ids.length ? (
        <>
          <h2>Dos miradas, un caso</h2>
          <p>
            Resuelvan el mismo caso por turnos. La solución se revela después de
            la segunda elección. Sin puntaje en sus perfiles.
          </p>
          <div className="row">
            {[5, 10].map((n) => (
              <button key={n} onClick={() => start(n)}>
                {n} casos
              </button>
            ))}
          </div>
        </>
      ) : !q ? (
        <>
          <h2>Resultado de la ronda</h2>
          <p>
            Participante 1 · {score[0]}{" "}
            {score[0] === 1 ? "acierto" : "aciertos"}
          </p>
          <p>
            Participante 2 · {score[1]}{" "}
            {score[1] === 1 ? "acierto" : "aciertos"}
          </p>
          <button onClick={() => start(ids.length)}>Revancha</button>
        </>
      ) : pass ? (
        <>
          <h2>Pasa el dispositivo</h2>
          <button onClick={() => P(false)}>Listo para responder</button>
        </>
      ) : (
        <>
          <h3>
            Caso {round + 1} de {ids.length} ·{" "}
            {votes.length === 2
              ? "Comparen las razones"
              : "Participante " + (who + 1)}
          </h3>
          <p>{q.task}</p>
          {votes.length < 2 ? (
            [0, 1, 2].map((n) => {
              const a = (n + round + first + 1) % 3;
              return (
                <button
                  className="option"
                  key={n}
                  onClick={() => {
                    V([...votes, a]);
                    P(!votes.length);
                    S(
                      score.map(
                        (s, i) => s + Number(i === who && grade(q.id, a)),
                      ),
                    );
                  }}
                >
                  {q.options[a].label}
                </button>
              );
            })
          ) : (
            <>
              {votes.map((v, i) => (
                <p key={i}>
                  Participante {((first + round + i) % 2) + 1} ·{" "}
                  {q.options[v].label} · {q.options[v].why}
                </p>
              ))}
              <strong>
                Mejor respuesta · {q.options.find((o) => o.ok)?.label}
              </strong>
              <p>
                <button
                  className="primary"
                  onClick={() => {
                    V([]);
                    R(round + 1);
                  }}
                >
                  Siguiente
                </button>
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
export function Library({ go, enrolled }: { go: Go; enrolled: boolean }) {
  return (
    <>
      <h1>Biblioteca</h1>
      <Originals />
      {enrolled && (
        <button className="primary" onClick={() => go("Aula")}>
          Fichas, videos y curso de TRD
        </button>
      )}
      <section className="panel">
        <h2>Fuentes y contexto</h2>
        <p>
          Neiva · Territorial 12 · Proceso 2728. Programa de práctica
          independiente. Las referencias OPEC 246263 y 246268 están pendientes
          de contraste individual en SIMO.
        </p>
        {enrolled && (
          <button onClick={() => go("Tarjetas")}>Practicar con tarjetas</button>
        )}
        {sources.map(([s, url], i) => (
          <p key={s}>
            <small>{i === 0 ? "Regla verificada" : "Para ampliar"}</small>{" "}
            <a href={url} target="_blank" rel="noreferrer">
              {s} ↗
            </a>
          </p>
        ))}
        <p>
          Decreto 0296 de 2025 · Fichas 407 grado 04 en pp. 513–514 y 470 grado
          02 en pp. 522–523. Ejemplos y procedimientos de práctica ficticios.
        </p>
        <a href="https://www.cnsc.gov.co/sites/default/files/2026-02/acuerdo-no-1-alcaldia-de-neiva.pdf">
          Acuerdo 1 de Neiva ↗
        </a>
        <h3>Novedades</h3>
        <p>
          El aplazamiento comunicado en septiembre de 2026 es histórico.
          Consulta los actos posteriores en la CNSC. Revisión del material ·{" "}
          {date}.
        </p>
      </section>
    </>
  );
}
export function Sample({ go }: { go: Go }) {
  const [a, A] = useState(-1);
  return (
    <section className="panel editor">
      <small>Ventanilla · 45 s · Sin guardar</small>
      <h2>Una solicitud acaba de llegar</h2>
      <p>{bank[0].task}</p>
      {a < 0 ? (
        [2, 0, 1].map((i, n) => (
          <button key={i} className="option" onClick={() => A(i)}>
            {"ABC"[n]} · {bank[0].options[i].label}
          </button>
        ))
      ) : (
        <>
          <Explanation id={0} a={a} offset={2} />
          <button className="primary" onClick={() => go("Crear")}>
            Crear mi perfil
          </button>
        </>
      )}
    </section>
  );
}
