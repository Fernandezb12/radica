import { Letter, Supplies, Quality, Stock } from "../academy/Challenges.tsx";
import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { code } from "./catalog.ts";
const rows = [
  ["0185", "Compras", "12 may"],
  ["0186", "Archivo", "10 may"],
  ["0187", "Caja", "11 may"],
];
function Table() {
  const [mode, set] = useState(0),
    [pred, P] = useState("");
  if (!pred)
    return (
      <>
        <p>¿Qué anticipas al ordenar solo la fecha?</p>
        {["Se conserva la fila", "Se rompe la asociación"].map((t) => (
          <button
            className="option"
            key={t}
            onClick={() => {
              P(t);
              set(1);
            }}
          >
            {t}
          </button>
        ))}
      </>
    );
  const sorted = [...rows].sort((a, b) => a[2].localeCompare(b[2]));
  const visible =
    mode === 2
      ? sorted
      : rows.map((r, i) => (mode === 1 ? [r[0], r[1], sorted[i][2]] : r));
  return (
    <>
      <div className="row">
        {["Original", "Solo fechas", "Filas completas"].map((v, i) => (
          <button key={v} aria-pressed={mode === i} onClick={() => set(i)}>
            {v}
          </button>
        ))}
      </div>
      <table>
        <caption>Tu predicción · {pred}</caption>
        <thead>
          <tr>
            <th>Radicado</th>
            <th>Área</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r[0]}>
              <td>{r[0]}</td>
              <td>{r[1]}</td>
              <td>{mode === 1 ? <mark>{r[2]} ✕</mark> : r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        {
          [
            "El 0185 corresponde a Compras y al 12 de mayo.",
            "El 0185 quedó con el 10 de mayo, fecha del 0186. Se rompió la asociación.",
            "El 0185 vuelve a tener el 12 de mayo. Cada fecha viajó con su radicado y su área.",
          ][mode]
        }
      </p>
      ¿Qué columnas seleccionarías al ordenar?
    </>
  );
}
function Inventory() {
  const [v, set] = useState(0),
    initial = 20,
    plus = 6,
    out = 4,
    expected = initial + plus - out,
    count = 21;
  return (
    <>
      <p>
        Abres con 20 carpetas. Entran 6 y entregas 4. Elige el saldo esperado.
      </p>
      <div className="row">
        {[initial + plus, expected, count].map((n) => (
          <button key={n} aria-pressed={v === n} onClick={() => set(n)}>
            {n} carpetas
          </button>
        ))}
      </div>
      {v > 0 && (
        <div aria-live="polite">
          <div className="math">
            {initial} + {plus} <mark>− {out}</mark> = {expected}
          </div>
          <p>
            {v === 26
              ? "Al elegir 26 faltó descontar las cuatro carpetas que salieron."
              : v === expected
                ? "Correcto. Descontaste la salida."
                : "El conteo físico y el saldo esperado son distintos."}
          </p>
          <div className="tiles">
            {["Esperado", "Conteo físico", "Faltante"].map((s, i) => (
              <div key={s}>
                {s}
                <b>{[expected, count, expected - count][i]}</b>
              </div>
            ))}
          </div>
          <p>¿Qué soporte de salida revisarías antes de ajustar el saldo?</p>
        </div>
      )}
    </>
  );
}
export function Demo({ job, unit }: { job: number; unit: number }) {
  const c = code(job);
  if (
    !c ||
    !(
      unit === 3 ||
      (c === 407 && [7, 8].includes(unit)) ||
      (c === 470 && [9, 10].includes(unit))
    )
  )
    return null;
  return (
    <details className="demo" open>
      <summary>
        <ChartNoAxesCombined />
        Ejemplo interactivo
      </summary>
      <small>Demostración · Datos ficticios</small>
      <h3>
        {unit === 3
          ? "Saldo de carpetas"
          : unit === 7
            ? "Oficio y soporte"
            : unit === 8
              ? "Ordenar sin perder el vínculo"
              : unit === 10
                ? "Mejora de la atención"
                : "Materiales para la jornada"}
      </h3>
      {unit === 3 ? (
        <>
          <Inventory />
          <Stock />
        </>
      ) : unit === 7 ? (
        <Letter />
      ) : unit === 8 ? (
        <Table />
      ) : unit === 10 ? (
        <Quality />
      ) : (
        <Supplies />
      )}
    </details>
  );
}
