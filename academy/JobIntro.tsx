import { change } from "./controller";
import { useState } from "react";
import { jobs } from "../bank";
import { Art } from "./Visual";
import { roles } from "./knowledge";
import type { Profile } from "./model";
export function JobIntro({
  p,
  expanded = false,
  home = false,
}: {
  p: Profile;
  expanded?: boolean;
  home?: boolean;
}) {
  const { job: j, name } = p.data.pref;
  const role = roles[j];
  const [pick, set] = useState(-1);
  const key = "intro43" + j;
  const done = p.data.track?.[key]?.complete;
  const [hint, setHint] = useState(false);
  if (home && done) return null;
  return (
    <details className="panel intro42" open={expanded && !done}>
      <summary>
        Conoce tu cargo · {jobs[j]}
        {done ? " · Completado ✓" : ""}
      </summary>
      <div className="introRole">
        <Art id={j ? "logistica" : "archivo"} size={86} />
        <div>
          <small>{role.code} · Nivel asistencial</small>
          <h2>{name ? name + ", así" : "Así"} es un día en este cargo</h2>
          <p>{role.purpose}</p>
        </div>
      </div>
      <ol>
        {role.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <section>
        <small>Tu primer caso · Ejemplo ficticio</small>
        <h3>{role.example}</h3>
        <button
          className="plain"
          aria-expanded={hint}
          onClick={() => setHint(!hint)}
        >
          {hint ? "Ocultar pista" : "Ver pista"}
        </button>
        {hint && (
          <p role="note">
            {j
              ? "Multiplica cada opción por 10. Elige la menor cantidad que cubra a todas las personas."
              : "Compara lo que anuncia el oficio con lo que tienes en la mano. El registro debe permitir comprobar cualquier diferencia."}
          </p>
        )}
        <div className="row">
          {role.choices.map((v, i) => (
            <button key={v} aria-pressed={pick === i} onClick={() => set(i)}>
              {v}
            </button>
          ))}
        </div>
        {pick >= 0 && <p role="status">{role.feedback[pick]}</p>}
        {pick === j && !done && (
          <button
            className="primary"
            onClick={() =>
              change(p, (d) => {
                d.track ??= {};
                d.track[key] = { at: Date.now(), complete: true, answer: pick };
              })
            }
          >
            Completar y continuar
          </button>
        )}
      </section>
      <a
        href={
          "https://alcaldianeiva.gov.co/Gestion/Normatividad/DECRETO%200296%20DEL%2012-08-2025.pdf#page=" +
          (j ? 522 : 513)
        }
        target="_blank"
        rel="noreferrer"
      >
        Manual de Neiva · págs. {j ? "522–523" : "513–514"} ↗
      </a>
    </details>
  );
}
