import { useState } from "react";
import { mark, sound } from "./Visual";
import type { Profile } from "./model";
export function Counter({ p }: { p: Profile }) {
  const [step, S] = useState(0),
    [value, V] = useState(""),
    [note, N] = useState(""),
    [field, F] = useState(false),
    [show, A] = useState(false);
  const move = (i: number) => {
    S(i);
    V("");
    N("");
    A(false);
    F(false);
  };
  const key = "Taller10";
  const target = [0, 0, 100, 250, 1][step];
  function check() {
    const n = Number(value);
    if (!/^\d{1,4}$/.test(value.trim()) || n !== target) {
      N(
        step === 4
          ? "Ha cambiado el año. Inicia la nueva vigencia desde uno."
          : n === target - 1
            ? "Duplicarías un número confirmado. Avanza una unidad."
            : n === target + 1
              ? "Hay un salto. No dejes un número libre."
              : "Suma una unidad a " +
                String(target - 1).padStart(4, "0") +
                " en la misma secuencia.",
      );
      return;
    }
    sound(p);
    move(step + 1);
    if (step === 4) mark(p, key, { complete: true });
  }
  return (
    <section className="case41 panel" aria-label="Libro de entradas">
      <small>Ventanilla · Caso ficticio · {Math.min(step + 1, 5)} de 5</small>
      <h2 aria-live="polite">
        {
          [
            "Llega una solicitud",
            "Busca el último registro",
            "¿Qué número sigue?",
            "0100 · Ahora cambia de oficina",
            "Nuevo año, nueva secuencia",
            "Registro completo",
          ][step]
        }
      </h2>
      {step <= 3 && (
        <table>
          <caption>Entradas · 21 de diciembre · Misma serie</caption>
          <thead>
            <tr>
              <th>Hora</th>
              <th>Asunto</th>
              <th>Radicado</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["09:07", "Informe", "0098"],
              ["09:11", "Oficio", "0099"],
              ["09:16", "Solicitud", step === 3 ? "0100" : "?"],
            ].map(([h, a, r], i) => (
              <tr
                className={i === (step === 1 ? 1 : 2) ? "focus41" : ""}
                key={a}
              >
                <td>{h}</td>
                <th scope="row">{a}</th>
                <td>{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {step === 0 && (
        <>
          <p>Localiza la entrada de las 09:16. Todavía no tiene número.</p>
          <button className="primary" onClick={() => move(1)}>
            Siguiente
          </button>
        </>
      )}
      {step === 1 && (
        <>
          <p>
            ¿Qué campo identifica el ingreso dentro de esta serie y vigencia?
          </p>
          <div className="row">
            {["Fecha", "Hora", "Radicado"].map((x, i) => (
              <button
                key={x}
                onClick={() => {
                  F(i === 2);
                  N(
                    [
                      "La fecha se comparte entre varias entradas.",
                      "La hora ayuda a ordenar. Dos entradas podrían coincidir.",
                      "Exacto. A las 09:11 quedó confirmado el 0099.",
                    ][i],
                  );
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <p className="result41">
            0099 + 1 = 0100. El valor es 100. Usamos cuatro cifras por
            convención de este libro.
          </p>
          <button onClick={() => A(!show)}>
            {show ? "Ocultar" : "Ver demostración resuelta"}
          </button>
          {show && (
            <>
              {!p.data.pref.reduce &&
                !matchMedia("(prefers-reduced-motion:reduce)").matches && (
                  <img
                    src="./colibri/Ventanilla.webp"
                    alt="La solicitud de las 09:16 recibe el 0100"
                  />
                )}
              {[1, 2, 3, 4].map((i) => (
                <details key={i}>
                  <summary>Lámina {i}</summary>
                  <img
                    src={"./colibri/paso-" + i + ".png"}
                    alt={
                      [
                        "",
                        "Ingreso sin número",
                        "Último oficio 0099",
                        "Completar la solicitud",
                        "Se confirma 0100",
                      ][i]
                    }
                  />
                </details>
              ))}
            </>
          )}
        </>
      )}
      {step >= 2 && step <= 4 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <label>
            {step === 2
              ? "Escribe el siguiente radicado"
              : step === 3
                ? "En otro libro, la última entrada es 0249. ¿Cuál sigue?"
                : "El 31 de diciembre cerraste en 0250. ¿Cuál será el primer número de enero en la nueva vigencia?"}
            <input
              autoComplete="off"
              inputMode="numeric"
              value={value}
              onChange={(e) => V(e.target.value)}
            />
          </label>
          <button className="primary">Comprobar número</button>
          {step === 2 && (
            <button
              type="button"
              onClick={() =>
                N(
                  "No reserves números. Registra en orden de recepción sin dejar espacios.",
                )
              }
            >
              Reservar número
            </button>
          )}
        </form>
      )}
      {step === 5 && (
        <p className="result41">
          En la otra oficina seguiste con 0250. En enero reiniciaste en 0001.
          Antes de sumar verifica la serie, la vigencia y el último registro
          válido.
        </p>
      )}
      <p role="status">{note}</p>
      <div className="row">
        {step > 0 && <button onClick={() => move(step - 1)}>Anterior</button>}
        {field && (
          <button className="primary" onClick={() => move(2)}>
            Siguiente
          </button>
        )}
        <button onClick={() => move(0)}>Reiniciar</button>
      </div>
      <a
        href="https://normograma.mintic.gov.co/mintic/compilacion/docs/acuerdo_archivo_0001_2024.htm"
        target="_blank"
        rel="noreferrer"
      >
        Acuerdo AGN 001 de 2024 · art. 4.2.3 ↗
      </a>
    </section>
  );
}
