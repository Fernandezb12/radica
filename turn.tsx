import { useState } from "react";
import { units } from "./bank.ts";
import { Check, FileText } from "lucide-react";
export const steps = [
  [
    "08:10 · Recepción",
    "Petición de copia de un documento existente. Se adjuntan un plano de dos hojas y una constancia de una hoja.",
    "¿Cuántos anexos registras?",
    "2",
    "Identificaste los dos documentos. Contar hojas inflaría la relación.",
  ],
  [
    "08:11 · Consecutivo",
    "Último registro 0186. Te piden reservar el número siguiente para otra entrega.",
    "¿Qué haces?",
    "Radicar ahora con 0187",
    "El número sigue el orden de entrada. Reservarlo rompería la secuencia.",
    "Guardar 0187 y usar 0188",
    "Reutilizar 0186",
  ],
  [
    "08:12 · Directorio",
    "Archivo expide copias existentes. Compras recibe pedidos. Sistemas atiende fallas de acceso.",
    "¿A quién remites la petición?",
    "Archivo",
    "Archivo puede ubicar el original. Otra dependencia tendría que reenviar la petición.",
    "Compras",
    "Sistemas",
  ],
  [
    "08:14 · Atención",
    "«¿Ya está lista?». La petición figura en revisión. Se consulta en ventanilla con el número.",
    "¿Qué le respondes?",
    "Está en revisión. Consulta aquí con el 0187.",
    "Indicas el estado real y una forma de seguimiento.",
    "Ya está lista para retirar.",
    "Debes radicar de nuevo.",
  ],
  [
    "08:30 · Oficio",
    "Soporte 0187 · dos anexos · Archivo. Borrador 0187 · tres anexos · Archivo.",
    "¿Qué corriges?",
    "Cantidad de anexos",
    "La lista debe identificar el plano y la constancia.",
    "Dependencia",
    "Número del caso",
  ],
  [
    "08:45 · Seguimiento",
    "La hoja debe conservar todo el historial y mostrar primero los pendientes por hora.",
    "Filtra y ordena las filas completas. ¿Qué ID aparece primero entre los pendientes?",
    "0187",
    "Al filtrar se oculta el cerrado. La primera entrada pendiente es de las 08:10.",
  ],
  [
    "08:30 · Sobre",
    "Entrega personal de la copia 0187. El destinatario está ausente. El protocolo exige retorno con registro.",
    "¿Cómo cierras el intento?",
    "Devolver y anotar hora y ausencia",
    "Puedes explicar por qué no hubo entrega y quién tiene el sobre.",
    "Dejar en recepción",
    "Volver sin anotar",
  ],
  [
    "08:45 · Kárdex",
    "Para la jornada de entrega hay 19 carpetas, ingresan 8 y se retiran 6.",
    "¿Qué saldo queda disponible?",
    "21",
    "19 + 8 − 6 = 21. Confirma el saldo antes de prometer materiales.",
  ],
  [
    "09:05 · Cambio de salón",
    "Se esperan 20 personas. Debes garantizar un puesto por persona y avisar del traslado.",
    "¿Qué plan aplicas?",
    "Salón B de 22 y aviso en la entrada",
    "Quedan dos lugares libres y el grupo sabe dónde llegar.",
    "Salón C de 18 y aviso",
    "Salón B sin aviso",
  ],
];
export function Desk({
  step,
  onAnswer,
}: {
  step: number;
  onAnswer: (ok: boolean) => void;
}) {
  const [val, set] = useState(""),
    [filter, F] = useState(false),
    [sort, S] = useState(false);
  const [title, doc, task, key, , b, c] = steps[step];
  return (
    <section className="sheet">
      <small>Expediente de práctica · E-18</small>
      <h2>{title}</h2>
      <p>{doc}</p>
      {step === 0 && (
        <div className="row">
          {["Plano · 2 hojas", "Constancia · 1 hoja"].map((t) => (
            <details key={t}>
              <summary>
                <FileText />
                {t}
              </summary>
              Recibido y legible
            </details>
          ))}
        </div>
      )}
      {step === 5 && (
        <>
          <div className="row">
            <button aria-pressed={filter} onClick={() => F(!filter)}>
              Solo pendientes
            </button>
            <button aria-pressed={sort} onClick={() => S(!sort)}>
              Hora ↑
            </button>
          </div>
          {[
            "0188 · 08:15 · Pendiente",
            "0186 · 08:05 · Cerrado",
            "0187 · 08:10 · Pendiente",
          ]
            .filter((t) => !filter || !t.includes("Cerrado"))
            .sort((a, b) => (sort ? a.localeCompare(b) : 0))
            .map((t) => (
              <p key={t}>{t}</p>
            ))}
        </>
      )}
      <h3>{task}</h3>
      {b ? (
        [b, c, key]
          .sort((a, b) => a.localeCompare(b))
          .map((a) => (
            <button
              className="option"
              key={a}
              onClick={() => onAnswer(a === key)}
            >
              {a}
            </button>
          ))
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAnswer(val.trim() === key);
          }}
        >
          <input
            required
            aria-label={task}
            inputMode="numeric"
            placeholder="Tu registro"
            value={val}
            onChange={(e) => set(e.target.value)}
          />
          <button className="primary">Registrar</button>
        </form>
      )}
    </section>
  );
}
export function Figure({ unit }: { unit: number }) {
  return (
    <div className="flow">
      {units[unit][2].split(" → ").map((s, i) => (
        <span key={s}>
          {i > 0 && "→ "}
          {s}
        </span>
      ))}
    </div>
  );
}
export function Receipt({ answers }: { answers: number[] }) {
  return (
    <section className="ticket">
      <Check /> Comprobante · 0187
      <p>
        08:10 · Copia solicitada
        <br />
        Plano y constancia · 2 anexos
      </p>
      {answers.length >= 3 && <b>Remisión a Archivo</b>}
      <p>
        Expediente ficticio · Registro{" "}
        {answers.slice(0, 3).includes(1) ? "corregido" : "confirmado"}
      </p>
    </section>
  );
}
