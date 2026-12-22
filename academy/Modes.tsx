import { useState } from "react";
import type { Props } from "./Pages.tsx";
import { bank, pool, select, units } from "../bank.ts";
import {deepSelection} from "./install5";import {viewed} from "./model";
import { stats, reports } from "./model.ts";
import { Sheet, Badge } from "./Visual.tsx";
const skills = [
  "Comprensión lectora",
  "Secuencias",
  "Deducción",
  "Atención al detalle",
  "Cálculo",
  "Interpretación de tablas",
  "Priorización",
  "Juicio situacional",
];
export function Modes({
  p,
  launch,
  go,
  diagnostic,
  custom,
  duo,
}: Props & Record<"diagnostic" | "custom" | "duo", React.ReactNode>) {
  const [skill, S] = useState(0),
    [timed, T] = useState(true),
    [blocks, B] = useState(2),
    [mins, M] = useState(20);
  const s = stats(p.data),
    all = pool(p.data.pref.job).filter((q) => !q.transfer),
    seen = viewed(p.data);
  const match = [
    [6, 7, 2],
    [0, 4, 1],
    [1, 6, 9],
    [4, 7, 8, 0],
    [3, 9, 10],
    [3, 8, 10, 6],
    [5, 4, 0],
    [2, 5],
  ][skill];
  const candidates = all.filter((x) => match.includes(x.unit)).map((x) => x.id);
  const body = all.map((x) => x.id);
  const doubts = s.latest
    .filter((x) => x.answer >= 0 && Object.values(p.data.runs).some(r=>r.done===x.time&&r.confidence?.[r.ids.indexOf(x.id)]==='baja') && !bank[x.id].transfer)
    .map((x) => x.id);
  const modes: Record<string, React.ReactNode> = {
    Diagnóstico: diagnostic,
    Rápido: (
      <section className="panel">
        <Badge id="rapido" />
        <small>Decide en poco tiempo</small>
        <h2>Rápido · 10 preguntas</h2>
        <p>
          Entrena la lectura de casos breves.{" "}
          {timed ? "Un minuto por pregunta en promedio." : "Sin reloj."}
        </p>
        <div className="row">
          <button
            className="primary"
            onClick={() =>
              launch(
                "Rápido",
                select(
                  all.filter((x) => x.task.length < 200).map((x) => x.id),
                  10,
                  seen,
                ),
                timed ? 10 : 0,
              )
            }
          >
            Iniciar rápido
          </button>
          <label>
            <input type="checkbox" checked={timed} onChange={() => T(!timed)} />{" "}
            Reloj de 10 minutos
          </label>
        </div>
      </section>
    ),
    Profundo: (
      <section className="panel">
        <Badge id="profundo" />
        <small>Profundo</small>
        <h3>Cinco expedientes · 15 preguntas</h3>
        <p>
          Interpreta los soportes y toma tres decisiones independientes por
          expediente. Sin reloj.
        </p>
        <button
          onClick={() =>
            launch(
              "Profundo",
              deepSelection(p.data.pref.job,seen),
            )
          }
        >
          Iniciar profundo
        </button>
      </section>
    ),
    Integral: (
      <section className="panel">
        <Badge id="integral" />
        <small>Práctica integral</small>
        <h3>{blocks * 10} preguntas mixtas</h3>
        <p>
          Bloques de diez.{" "}
          {mins ? "Reloj compartido entre bloques." : "Sin reloj."}
        </p>
        <div className="row">
          <select
            aria-label="Bloques"
            value={blocks}
            onChange={(e) => B(+e.target.value)}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} × 10
              </option>
            ))}
          </select>
          <select
            aria-label="Minutos de integral"
            value={mins}
            onChange={(e) => M(+e.target.value)}
          >
            {[0, 10, 20, 40, 60].map((n) => (
              <option key={n} value={n}>
                {n ? n + " min" : "Sin reloj"}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              launch("Integral", select(body, blocks * 10, seen), mins)
            }
          >
            Iniciar integral
          </button>
        </div>
      </section>
    ),
    "Por habilidad": (
      <section className="panel">
        <Badge id="habilidad" />
        <small>Por habilidad</small>
        <h3>Práctica focalizada</h3>
        <select
          aria-label="Habilidad"
          value={skill}
          onChange={(e) => S(+e.target.value)}
        >
          {skills.map((v, i) => (
            <option key={v} value={i}>
              {v}
            </option>
          ))}
        </select>
        <p>
          5 preguntas · Sin reloj · Unidades relacionadas ·{" "}
          {match
            .filter((i) => all.some((x) => x.unit === i))
            .map((i) => units[i][0])
            .join(", ")}
        </p>
        <button
          onClick={() => launch("Por habilidad", select(candidates, 5, seen))}
        >
          Practicar habilidad
        </button>
      </section>
    ),
    Repaso: (
      <section className="panel">
        <Badge id="repaso" />
        <small>Repaso</small>
        <h3>Recupera lo aprendido</h3>
        <p>
          {doubts.length}{" "}
          {doubts.length === 1 ? "caso disponible" : "casos disponibles"} sin
          confianza alta en tu última respuesta. Hasta 10 por bloque, sin reloj,
          con ayuda y corrección inmediata.
        </p>
        <div className="row">
          <button onClick={() => go("Progreso")}>Elegir repaso</button>
          <button
            disabled={!doubts.length}
            onClick={() => launch("Repaso", doubts.slice(-10))}
          >
            {doubts.length
              ? "Repasar " +
                Math.min(10, doubts.length) +
                (doubts.length === 1
                  ? " respuesta con dudas"
                  : " respuestas con dudas")
              : "Sin dudas registradas"}
          </button>
        </div>
      </section>
    ),
    Simulacro: custom,
    Dupla: duo,
  };
  const last =
    reports(p.data, p.data.pref.job).find((x) => Object.hasOwn(modes, x.mode))
      ?.mode ?? (seen.length ? "Rápido" : "Diagnóstico");
  return (
    <>
      <p>
        Evaluaciones sin ayudas, con corrección al entregar. Repaso y Dupla
        tienen sus propias reglas. Sin ponderación oficial.
      </p>
      <div className="wrap41">
        <div className="grid41">
          {[last, ...Object.keys(modes).filter((n) => n !== last)].map((n) => (
            <div className="mode41" key={n}>
              {modes[n]}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
export function Evolution({ p, go }: Pick<Props, "p" | "go">) {
  const d = p.data,
    s = stats(d),
    runs = reports(d, d.pref.job),
    times = runs
      .flatMap((x) => Object.values(x.seconds ?? {}))
      .sort((a, b) => a - b);
  const n = times.length,
    k = Math.floor(n / 2),
    median = n
      ? Math.round((times[k] + times[Math.floor((n - 1) / 2)]) / 2)
      : null;
  const again = s.rows.filter((x) => !s.first.includes(x));
  const ratio = (rows: typeof s.rows) =>
    rows.length
      ? rows.filter(s.right).length + " de " + rows.length
      : "Todavía sin datos";
  const groups = [...new Set(pool(d.pref.job).map((q) => q.unit))]
    .map((t) => ({ t, rows: s.first.filter((h) => bank[h.id].unit === t) }))
    .filter((x) => x.rows.length);
  const count = Math.min(10, Math.floor(s.first.length / 2));
  return (
    <section className="panel">
      <small>Primer intento · Casos distintos</small>
      <h2>¿Qué necesitas reforzar?</h2>
      {!groups.length && (
        <button onClick={() => go("Aula")}>Comenzar un tema</button>
      )}
      {groups.map(({ t, rows }) => (
        <button
          key={t}
          className="line"
          onClick={() => go("Aula/AULA-F" + String(t + 1).padStart(2, "0"))}
        >
          <b>{units[t][0]}</b>
          <progress
            aria-label={units[t][0]}
            max={rows.length}
            value={rows.filter(s.right).length}
          />
          <span>{ratio(rows)}</span>
        </button>
      ))}
      <p>
        Mediana por respuesta ·{" "}
        {median === null
          ? "Todavía sin datos"
          : median + " s en " + n + " respuestas medidas"}{" "}
        · {s.better}{" "}
        {s.better === 1 ? "error recuperado" : "errores recuperados"}
      </p>
      <details>
        <summary>Comparar nuevos y repasos</summary>
        <Sheet
          headers={["Muestra", "Aciertos"]}
          rows={[
            ["Nuevos", ratio(s.first)],
            ["Repasos", ratio(again)],
            ...groups.map((x) => [units[x.t][0], ratio(x.rows)]),
            ...(count
              ? [
                  ["Primeros " + count, ratio(s.first.slice(0, count))],
                  ["Últimos " + count, ratio(s.first.slice(-count))],
                ]
              : []),
          ]}
        />
      </details>
    </section>
  );
}
