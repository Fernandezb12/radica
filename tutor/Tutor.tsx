import { useRef, useState, useEffect, useId } from "react";
import { BookOpenCheck, X, ArrowRight, Lightbulb } from "lucide-react";
import { bank, grade } from "../bank.ts";
import {
  code,
  lookup,
  editorial,
  sequence,
  extra,
  type Query,
  type Lesson,
} from "./catalog.ts";
import { explain } from "./remote.ts";
import "./tutor.css";
const config = {
  enabled: import.meta.env.VITE_TUTOR_ENABLED === "true",
  url: import.meta.env.VITE_TUTOR_URL ?? "",
};
export function Tutor({
  job,
  id,
  answer,
  excluded,
}: {
  job: number;
  id: number;
  answer: number;
  excluded: number[];
}) {
  const c = code(job);
  if (!c || !bank[id]) return null;
  const x: Query = {
    id,
    code: c,
    option: answer === -1 ? null : answer,
    version: bank[id].version,
    action: "explain",
  };
  return lookup(x) ? (
    <Panel key={JSON.stringify(x)} query={x} excluded={excluded} />
  ) : null;
}
function Panel({ query: x, excluded }: { query: Query; excluded: number[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    pending = useRef<AbortController | null>(null),
    title = useId();
  const [lesson, show] = useState<Lesson>(() => editorial(x)),
    [step, focus] = useState(-1),
    [practice, tryIt] = useState(false),
    [answer, choose] = useState(-1);
  const ref = lookup(x)!.ref,
    other = extra(x, excluded);
  function cancel() {
    pending.current?.abort();
    pending.current = null;
  }
  useEffect(() => () => cancel(), []);
  function open() {
    if (dialog.current?.open || pending.current) return;
    const token = new AbortController();
    pending.current = token;
    show(editorial(x));
    focus(-1);
    tryIt(false);
    choose(-1);
    dialog.current!.showModal();
    dialog.current!.scrollTop = 0;
    if (config.enabled && navigator.onLine)
      void explain(x, config, token.signal).then((result) => {
        if (!token.signal.aborted && pending.current === token) show(result);
      });
  }
  return (
    <>
      <button
        className="understand"
        onClick={open}
        ref={trigger}
        aria-haspopup="dialog"
      >
        <BookOpenCheck />
        Entender mi respuesta
      </button>
      <dialog
        className="coach"
        aria-labelledby={title}
        ref={dialog}
        onCancel={cancel}
        onClose={() => {
          cancel();
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className="cap">
          <small>
            <Lightbulb /> Tutor · {x.code} · R{x.id}
          </small>
          <button
            aria-label="Cerrar tutor"
            onClick={() => {
              cancel();
              dialog.current?.close();
            }}
          >
            <X />
          </button>
        </div>
        <h2 id={title}>{lesson.idea}</h2>
        <p>{lesson.explanation}</p>
        <ol className="chain">
          {sequence(x).map(([label, value], i) => (
            <li key={label} aria-current={step === i ? "step" : undefined}>
              <small>
                {step === i ? "Paso " + (i + 1) + " · " : ""}
                {label}
              </small>
              {value}
            </li>
          ))}
        </ol>
        <button onClick={() => focus((step + 1) % 3)}>
          {step === -1
            ? "Ver paso a paso"
            : step === 2
              ? "Volver al inicio"
              : "Paso siguiente"}{" "}
          <ArrowRight />
        </button>
        <span role="status" className="sr">
          {step >= 0 && sequence(x)[step].join(". ")}
        </span>
        <p className="source">
          {ref.rule ? (
            <a href={ref.context[1]} target="_blank" rel="noreferrer">
              {ref.context[0]} ↗
            </a>
          ) : (
            "Datos del ejercicio · " + ref.evidence
          )}
        </p>
        {!practice ? (
          <div className="check">
            <small>Comprueba lo aprendido</small>
            <strong>{lesson.check}</strong>
            <button className="primary" onClick={() => tryIt(true)}>
              Probar otro caso
            </button>
          </div>
        ) : (
          <div className="check" aria-live="polite">
            <small>Sin puntaje · {other ? "R" + other.id : "Reflexión"}</small>
            {other ? (
              <>
                <strong>{other.task}</strong>
                {[1, 0, 2].map((i) => (
                  <button
                    key={i}
                    disabled={answer >= 0}
                    aria-pressed={i === answer}
                    className="option"
                    onClick={() => choose(i)}
                  >
                    {other.options[i].label}
                  </button>
                ))}
                {answer >= 0 && (
                  <p>
                    {grade(other.id, answer)
                      ? "Correcto. "
                      : "Revisa tu decisión. "}
                    {other.options[answer].why}.{" "}
                    {answer !== 0 && other.options.find((o) => o.ok)?.why}
                  </p>
                )}
              </>
            ) : (
              <strong>
                ¿Cómo explicarías la decisión a quien recibe el turno?
              </strong>
            )}
            <button onClick={() => tryIt(false)}>
              Volver a la explicación
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
