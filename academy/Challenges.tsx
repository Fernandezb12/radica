import { useState } from "react";
export function Quality() {
  const [choices, C] = useState<string[]>(["", "", "", ""]),
    [done, D] = useState(false);
  const actions = [
    "Fijar la meta del 90 %",
    "Probar la nueva fila",
    "Comparar 17 de 20 con la meta",
    "Ajustar los turnos según el retraso",
  ];
  return (
    <>
      <p>
        Se quiere atender a tiempo al 90 % de las personas. Asocia cada fase con
        su decisión.
      </p>
      {["Planear", "Hacer", "Verificar", "Actuar"].map((v, i) => (
        <label key={v}>
          {v}
          <select
            value={choices[i]}
            onChange={(e) => {
              D(false);
              C(choices.map((a, k) => (k === i ? e.target.value : a)));
            }}
          >
            <option value="">Elige la acción</option>
            {[2, 0, 3, 1].map((k) => (
              <option key={k} value={actions[k]}>
                {actions[k]}
              </option>
            ))}
          </select>
          {done &&
            (choices[i] === actions[i]
              ? " ✓ Correcto"
              : " Revisa · " + actions[i])}
        </label>
      ))}
      <button disabled={choices.includes("")} onClick={() => D(true)}>
        Comprobar PHVA
      </button>
      {done && (
        <div className="math" role="status">
          17 de 20 = {(17 / 20) * 100} %. Brecha de {90 - (17 / 20) * 100}{" "}
          puntos porcentuales.
        </div>
      )}
    </>
  );
}
export function Letter() {
  const [i, I] = useState(0),
    [fields, F] = useState<number[]>([]),
    [changes, C] = useState<Record<number, string>>({}),
    [done, D] = useState(false);
  const source = i
    ? ["Entrega", "Caja", "0230", "Factura"]
    : ["Copia", "Archivo", "0187", "Plano"];
  const draft = i
    ? ["Pedido", "Caja", "0320", "Factura"]
    : ["Copia", "Caja", "0187", "Acta"];
  return (
    <>
      <p>Marca los campos que difieren del soporte y corrígelos.</p>
      {["Asunto", "Destinatario", "Radicado", "Anexo"].map((name, n) => (
        <div key={n}>
          <label>
            <input
              type="checkbox"
              checked={fields.includes(n)}
              onChange={() => {
                D(false);
                F(
                  fields.includes(n)
                    ? fields.filter((x) => x !== n)
                    : [...fields, n],
                );
              }}
            />
            {name} · {draft[n]}
            <br />
            Soporte · {source[n]}
          </label>
          {fields.includes(n) && (
            <input
              placeholder={"Corregir " + name}
              aria-label={"Corregir " + name}
              value={changes[n] ?? ""}
              onChange={(e) => {
                D(false);
                C({ ...changes, [n]: e.target.value });
              }}
            />
          )}
          {done && (
            <p>
              {(
                draft[n] !== source[n]
                  ? fields.includes(n) &&
                    changes[n]?.trim().toLowerCase() === source[n].toLowerCase()
                  : !fields.includes(n)
              )
                ? "✓ Correcto"
                : "Revisa · Debe quedar " + source[n]}
            </p>
          )}
        </div>
      ))}
      <div className="row">
        <button onClick={() => D(true)}>Comprobar oficio</button>
        <button
          onClick={() => {
            I(1 - i);
            F([]);
            C({});
            D(false);
          }}
        >
          Otro oficio
        </button>
      </div>
    </>
  );
}
export function Supplies() {
  const [n, N] = useState(35),
    [guess, G] = useState(""),
    [done, D] = useState(false),
    need = n * 2,
    packs = Math.ceil(need / 20);
  return (
    <>
      <p>
        {n} asistentes, dos formatos por persona y paquetes de 20. ¿Cuántos
        paquetes completos necesitas como mínimo?
      </p>
      <input
        type="number"
        aria-label="Paquetes"
        value={guess}
        onChange={(e) => {
          G(e.target.value);
          D(false);
        }}
      />
      <button disabled={!guess} onClick={() => D(true)}>
        Comprobar estimación
      </button>
      {done && (
        <div role="status">
          <div className="math">
            {n} × 2 = {need} formatos
          </div>
          <p>
            {+guess === packs ? "Correcto. " : "Revisa la división. "}
            {n === 35
              ? "Faltan diez formatos con tres paquetes."
              : "La división es exacta."}
          </p>
          <div className="packs">
            {Array.from({ length: packs }, (_, i) => (
              <b className={i >= +guess ? "missing" : ""} key={i}>
                20
              </b>
            ))}
          </div>
          <p>
            Necesitas {packs} paquetes. Sobran {packs * 20 - need} formatos.
            Confirma el conteo antes de abrir.
          </p>
          <button
            onClick={() => {
              N(n === 35 ? 30 : 35);
              D(false);
              G("");
            }}
          >
            Otro cálculo
          </button>
        </div>
      )}
    </>
  );
}
export function Stock() {
  const [v, V] = useState(""),
    [reason, R] = useState(""),
    [done, D] = useState(false),
    [count, N] = useState(29);
  return (
    <>
      <p>
        Reto · 28 carpetas iniciales, 9 de entrada y 6 de salida. Cuentas{" "}
        {count}.
      </p>
      <input
        type="number"
        aria-label="Saldo esperado"
        placeholder="Saldo esperado"
        value={v}
        onChange={(e) => {
          V(e.target.value);
          D(false);
        }}
      />
      <select
        aria-label="Explicar la diferencia"
        value={reason}
        onChange={(e) => {
          R(e.target.value);
          D(false);
        }}
      >
        <option value="">Explica la diferencia</option>
        <option value="less">Faltante · cotejar vales de salida</option>
        <option value="more">Sobrante · verificar entradas pendientes</option>
        <option value="equal">Saldo correcto · cerrar conteo</option>
      </select>
      <button onClick={() => D(true)} disabled={!v || !reason}>
        Verificar conteo
      </button>
      {done && (
        <>
          <p>
            {+v === 31 && reason === (count < 31 ? "less" : "more")
              ? "Correcto. "
              : "Revisa el saldo. "}
            28 + 9 − 6 = 31. Físico {count}.{" "}
            {count < 31
              ? "Faltan dos. Comprueba las salidas."
              : "Sobran dos. Revisa las entradas."}{" "}
            Recuenta antes de ajustar.
          </p>
          <button
            onClick={() => {
              N(count === 29 ? 33 : 29);
              D(false);
              V("");
              R("");
            }}
          >
            Cambiar conteo
          </button>
        </>
      )}
    </>
  );
}
