import { question42 } from "./options42";
import { useEffect, useRef, useState } from "react";
import { Clock, Files, ListChecks } from "lucide-react";
import { useAcademy } from "./controller";
import { SyncPanel } from "./SyncPanel";
import { left, grade, units } from "../bank";
import { reports, type Profile, type RecordRun } from "./model";
import { editionCases } from "./cases42";
import {similar} from "./install5";import {viewed} from "./model";
import type { Go } from "./Profiles";
import type { Launch } from "./Activity";
export function clock42(sec: number) {
  const total = Math.max(0, Math.floor(sec));
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}
export function ExamBar({
  s,
  move,
  onSubmit,
  onAbandon,
  documentOpen,
  toggleDocument,
}: {
  s: RecordRun;
  move: (i: number) => void;
  onSubmit: () => void;
  onAbandon: () => void;
  documentOpen: boolean;
  toggleDocument: () => void;
}) {
  const { p, label, temp } = useAcademy();
  const [panel, set] = useState(""),
    [now, tick] = useState(Date.now());
  const dialog = useRef<HTMLDialogElement>(null),
    sent = useRef(false);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  const count = s.answers.filter((v) => v >= 0).length,
    n = s.ids.length;
  const jump = (i: number) => {
    set("");
    move(i);
  };
  return (
    <>
      <div className="examBar">
        <div className="row42">
          <strong>
            {s.mode === "Por habilidad" ? "Habilidad" : s.mode} · {s.pos + 1} de{" "}
            {n}
          </strong>
          {!!s.end && (
            <b role="timer">
              <Clock size={15} /> {clock42(left(s.end, now))}
            </b>
          )}
          {p && <SyncPanel compact p={p} label={label} temp={temp} />}
        </div>
        <progress aria-label="Preguntas respondidas" value={count} max={n} />
        <div className="row42">
          <button onClick={() => set("map")}>
            <ListChecks /> Preguntas · {count}/{n}
          </button>
          <button
            className="doc42"
            aria-expanded={documentOpen}
            onClick={toggleDocument}
          >
            <Files />
            {documentOpen ? "Pregunta" : "Documento"}
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="panel modal42"
        aria-labelledby="modalTitle"
        onCancel={() => set("")}
      >
        <small>
          {s.mode} · {clock42((now - s.start) / 1000)} transcurridos
        </small>
        <h2 id="modalTitle">
          {panel === "exit"
            ? "¿Abandonar el intento?"
            : panel === "map"
              ? "Ir a una pregunta"
              : "Antes de entregar"}
        </h2>
        {panel === "exit" ? (
          <p>
            Las respuestas quedarán guardadas sin calificar. No podrás reanudar
            este intento.
          </p>
        ) : (
          <>
            <div className="metrics42">
              {[
                ["Contestadas", count],
                ["Omitidas", n - count],
                ["Marcadas", s.marks.length],
              ].map(([name, v]) => (
                <div key={name}>
                  <strong>{v}</strong>
                  {name}
                </div>
              ))}
            </div>
            <p>✓ Contestada · ⚑ Marcada · Elige un número para revisar.</p>
            <div className="map42">
              {s.ids.map((id, i) => (
                <button
                  key={id}
                  aria-current={s.pos === i ? "step" : undefined}
                  data-done={s.answers[i] >= 0}
                  onClick={() => jump(i)}
                >
                  {i + 1}
                  {s.marks.includes(id) ? " ⚑" : s.answers[i] >= 0 ? " ✓" : ""}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="row">
          <button onClick={() => set("")}>
            {panel === "map" ? "Continuar" : "Revisar"}
          </button>
          {panel === "map" ? (
            <button onClick={() => set("exit")}>Abandonar</button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                if (sent.current) return;
                sent.current = true;
                dialog.current?.close();
                if (panel === "exit") onAbandon();
                else onSubmit();
              }}
            >
              {panel === "exit" ? "Confirmar abandono" : "Confirmar entrega"}
            </button>
          )}
        </div>
      </dialog>
      <div className="foot42">
        <button disabled={!s.pos} onClick={() => move(s.pos - 1)}>
          Anterior
        </button>
        <button
          disabled={s.pos === n - 1}
          className={s.pos < n - 1 ? "primary" : ""}
          onClick={() => move(s.pos + 1)}
        >
          Siguiente
        </button>
        <button
          className={s.pos === n - 1 ? "primary" : ""}
          onClick={() => set("send")}
        >
          Entregar
        </button>
      </div>
    </>
  );
}

const correct = (id: number, a: number) => (id >= 300 ? a === 0 : grade(id, a));
const percent = (r: RecordRun) =>
  Math.round(
    (100 * r.ids.filter((id, i) => correct(id, r.answers[i])).length) /
      r.ids.length,
  );
export function Report42({
  p,
  s,
  go,
  launch,
}: {
  p: Profile;
  s: RecordRun;
  go: Go;
  launch: Launch;
}) {
  const item = (id: number) =>
    id >= 300 ? editionCases(s.edition)[id - 300] : question42(id, s.edition);
  const rows = s.ids.map((id, i) => ({
    id,
    i,
    t: item(id).unit,
    right: correct(id, s.answers[i]),
    answer: s.answers[i],
    sec: s.seconds?.[i] ?? 0,
  }));
  const high = rows.filter((x) => !x.right && x.answer >= 0 && s.sure[x.i]),
    low = rows.filter((x) => x.right && s.confidence?.[x.i] === "baja");
  const groups = [...new Set(rows.map((x) => x.t))]
    .map((t) => {
      const a = rows.filter((x) => x.t === t);
      return { t, n: a.filter(x=>x.answer>=0).length, hits: a.filter((x) => x.right).length };
    })
    .sort((a, b) => a.hits / a.n - b.hits / b.n);
  const difficult = rows
    .filter((x) => !x.right && x.answer>=0)
    .sort(
      (a, b) =>
        Number(high.includes(b)) - Number(high.includes(a)) || b.sec - a.sec,
    );
  const target =
    difficult[0] ?? low[0] ?? [...rows].sort((a, b) => b.sec - a.sec)[0];
  const prev = reports(p.data, s.job).find(
    (x) =>
      x.mode === s.mode &&
      (s.mode !== "Profundo" || x.edition === s.edition) &&
      x.done < s.done &&
      x.ids.length === s.ids.length &&
      !x.abandoned,
  );
  const delta = prev ? percent(s) - percent(prev) : 0;
  const next = similar(target.id,s.job,[...viewed(p.data),...s.ids]);
  const attempts=rows.filter(x=>x.answer>=0).length, hits=rows.filter(x=>x.right).length, errors=attempts-hits;
  const jump = (i: number) => {
    const el = document.getElementById("decision-" + i) as HTMLDetailsElement;
    el.open = true;
    el.querySelector("summary")?.scrollIntoView({ block: "center" });
  };
  const links = (label: string, list: typeof rows) => (
    <div className="row">
      <b>{label}</b>
      {list.length
        ? list.map((x) => (
            <button key={x.id} onClick={() => jump(x.i)}>
              P{x.i + 1}
            </button>
          ))
        : "Ninguno"}
    </div>
  );
  return (
    <section className="panel result42">
      <div className="score42">
        <strong>{percent(s)} %</strong>
        <div>
          <b>
            Aciertos · {rows.filter((x) => x.right).length} de {rows.length}
          </b>
          <p>
            {prev
              ? "Anterior " +
                percent(prev) +
                " % · " +
                (delta > 0 ? "+" : "") +
                delta +
                " puntos porcentuales"
              : "Primer registro de este formato y extensión"}
          </p>
        </div>
      </div>
      <p>{hits} {hits===1?'acierto':'aciertos'} de {rows.length} preguntas · {errors} {errors===1?'error':'errores'} · {rows.length-attempts} sin responder</p>
<p>{percent(s)} % sobre el total · {attempts?Math.round(100*hits/attempts)+' % de precisión en '+attempts+(attempts===1?' respondida':' respondidas'):'Sin respuestas para calcular precisión'}</p>
{attempts<rows.length&&<button onClick={()=>launch(s.mode==='Profundo'?'Profundo':'Simulacro',rows.filter(x=>x.answer<0).map(x=>x.id))}>Completar práctica</button>}
      <h3>Resultados por competencia</h3>
      {groups.map((g) => (
        <div key={g.t} className="metric42">
          <span>{units[g.t][0]}</span>
          {g.n?<><progress max={g.n} value={g.hits} aria-label={units[g.t][0]} />
          <b>{g.hits}/{g.n} respondidas</b></>:<b>Sin evaluar</b>}
        </div>
      ))}
      <h3>Prioridad de repaso</h3>
      <p>
        {difficult.length
          ? "Empieza por los errores con confianza alta y luego por las decisiones que tomaron más tiempo. Las omisiones también cuentan en el resultado."
          : "Compara tu razonamiento con la explicación de cada alternativa."}
      </p>
      {difficult.length > 0 && links("Revisa primero", difficult.slice(0, 3))}
      {links("Errores con confianza alta", high)}
      {links("Aciertos con confianza baja", low)}
      <div className="rec42">
        <b>
          Pregunta {target.i + 1} · {units[target.t][0]}
        </b>
        <p>
          {target.answer < 0
            ? "Relee el documento y señala el dato que hace falta para decidir."
            : item(target.id).options[target.answer]?.why}
        </p>
        <div className="row">
          <button onClick={() => go("Revisar/"+target.id+"/"+s.rid)}>
            Estudiar el tema
          </button>
          {next && (
            <button onClick={() => launch("Práctica", [next.id])}>
              Practicar otro caso
            </button>
          )}
          <button
            className="primary"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("radi-review", { detail: target.i }),
              )
            }
          >
            Consultar a Radi
          </button>
        </div>
      </div>
    </section>
  );
}
