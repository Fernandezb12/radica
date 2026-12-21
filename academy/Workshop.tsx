import { Evidence } from "./Evidence";
import cases from "./aula/casos.json";
import { useState } from "react";
import { mark, sound } from "./Visual";
import type { Profile } from "./model";
import type { Go } from "./Profiles";
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const match = (p: Profile, c: (typeof cases)[number]) =>
  c.route === "Ambas" || c.route === (p.data.pref.job ? "470-02" : "407-04");
export function Finder({ p, go }: { p: Profile; go: Go }) {
  const [q, Q] = useState("");
  const list = cases.filter(
    (c) =>
      match(p, c) &&
      normalize([c.title, c.base, ...c.parts].join(" ")).includes(
        normalize(q.trim()),
      ),
  );
  return (
    <section className="panel case41">
      <label>
        Buscar en los talleres de tu cargo
        <input
          type="search"
          placeholder="Ej. petición, PHVA, relevo…"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
      </label>
      <details open={!!q}>
        <summary>
          {list.length} {list.length === 1 ? "taller" : "talleres"} · Ver índice
        </summary>
        {list.map((c) => (
          <button
            className="line"
            key={c.id}
            onClick={() => go("Aula/" + c.id)}
          >
            {p.data.track?.[c.id]?.complete ? "✓ " : ""}
            {c.title} · {c.base}
          </button>
        ))}
        {!list.length && (
          <p>Prueba con menos palabras o revisa el cargo elegido.</p>
        )}
      </details>
    </section>
  );
}
export function Workshops({
  p,
  unit,
  id,
  go,
}: {
  p: Profile;
  unit?: number;
  id?: string;
  go: Go;
}) {
  const list = cases.filter(
    (c) => match(p, c) && (id ? c.id === id : c.unit === unit),
  );
  const [i, I] = useState(0);
  const c = list[i] ?? list[0];
  if (!c)
    return (
      <button onClick={() => go("Aula")}>Ver talleres de este cargo</button>
    );
  return (
    <section className="panel case41">
      <small>
        Taller · {c.base} · {c.route === "Ambas" ? "Ambos cargos" : c.route}
      </small>
      {list.length > 1 && (
        <select
          style={{ maxWidth: "100%" }}
          aria-label="Cambiar taller"
          value={i}
          onChange={(e) => I(+e.target.value)}
        >
          {list.map((x, j) => (
            <option value={j} key={x.id}>
              {p.data.track?.[x.id]?.complete ? "✓ " : ""}
              {x.title}
            </option>
          ))}
        </select>
      )}
      <Task key={c.id} p={p} c={c} />
      {list.length > 1 && (
        <button onClick={() => I((i + 1) % list.length)}>Otro taller →</button>
      )}
      {id && <button onClick={() => go("Aula")}>Volver a temas</button>}
    </section>
  );
}
function Task({ p, c }: { p: Profile; c: (typeof cases)[number] }) {
  const [stage, S] = useState(0),
    [choice, C] = useState(-1),
    [lit, L] = useState(0);
  const [concept, a, b, q, yes, no, why, err, q2, ok, bad, reason] = c.parts;
  const rows = [a, b];
  const more: Record<string, string[]> = {
    Caso02: [
      "Acta · Decisiones y asistentes",
      "Informe · Hallazgos y resultados",
    ],
    Caso16: ["Consulta · 30 días hábiles"],
    Caso09: [
      "Planear → Hacer · Meta y ejecución",
      "Verificar → Actuar · Medición y ajuste",
    ],
  };
  const correct = (Number(c.id.slice(-2)) + stage) % 2;
  const pass = choice === correct;
  const opts = stage ? [ok, bad] : [yes, no];
  if (correct) opts.reverse();
  return (
    <>
      <h2>{c.title}</h2>
      <p>{concept}</p>
      {c.id === "Caso21" && (
        <p>
          El manual de Neiva usa «Orientación al usuario y al resultado» en las
          páginas 514 y 523. El Decreto 815 usa «Orientación al usuario y al
          ciudadano». Aquí practicamos la atención mediante dilemas ficticios.
        </p>
      )}
      {c.id === "Caso16" && (
        <details>
          <summary>¿Desde cuándo cuento?</summary>
          <p>
            Recepción el viernes por la autoridad competente, con fin de semana
            no laborable y lunes hábil. El lunes es día 1. Si hay traslado por
            falta de competencia, cuenta desde el día siguiente a la recepción
            por la competente. En petición escrita, el traslado e información al
            interesado proceden dentro de cinco días. Verifica normas
            especiales, requerimientos por información incompleta y atención
            prioritaria antes de fijar fechas.
          </p>
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=8426"
            target="_blank"
            rel="noreferrer"
          >
            Ley 4 de 1913 · art. 62
          </a>
        </details>
      )}
      <Evidence id={c.id} />
      <table>
        <caption>Ejemplo resuelto · Datos ficticios</caption>
        <tbody>
          {[...rows, ...(more[c.id] ?? [])].map((r, i) => (
            <tr key={i} className={lit === i ? "focus41" : ""}>
              <th scope="row">{r.split(" · ")[0]}</th>
              <td>{r.split(" · ").slice(1).join(" · ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => L((lit + 1) % (2 + (more[c.id]?.length ?? 0)))}>
        Resaltar siguiente dato
      </button>
      <p>
        <b>{stage ? "Aplica en otro caso" : "Práctica guiada"}</b> ·{" "}
        {stage ? q2 : q}
      </p>
      <div className="pick41">
        {opts.map((v, n) => (
          <button
            key={v}
            aria-pressed={choice === n}
            onClick={() => {
              C(n);
              if (n === correct) {
                sound(p);
                if (stage) mark(p, c.id, { complete: true, answer: n });
              }
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {choice >= 0 && (
        <p className="result41" role="status">
          <strong>{pass ? "Correcto. " : "Revisa la decisión. "}</strong>
          {stage ? reason : pass ? why : err}
        </p>
      )}
      {pass && (
        <button
          className="primary"
          onClick={() => {
            S(1 - stage);
            C(-1);
            L(0);
          }}
        >
          {stage ? "Repasar desde el inicio" : "Aplicar en otro caso"}
        </button>
      )}
      <p>
        {p.data.track?.[c.id]?.complete ? "✓ Aplicación completada · " : ""}
        <a href={c.url} target="_blank" rel="noreferrer">
          Consultar fuente ↗
        </a>
      </p>
    </>
  );
}
