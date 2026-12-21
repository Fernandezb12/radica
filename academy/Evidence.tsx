import { useState } from "react";
export function Evidence({ id }: { id: string }) {
  const [n, set] = useState(0);
  const actions: Record<string, [string, string, string]> = {
    Caso01: ["Gestionar", "Cerrar", "Transferir"],
    Caso02: ["Oficio", "Acta", "Informe"],
    Caso03: ["Gestión", "Central", "Disposición"],
    Caso06: ["Recibir", "Confirmar", "Orientar"],
    Caso07: ["Ver original", "Ordenar filas", "Ordenar solo códigos"],
    Caso09: ["Planear", "Verificar", "Actuar"],
    Caso10: ["Entrada", "Verificar", "Registrar"],
    Caso11: ["Saldo inicial", "Recibir 8", "Entregar 5"],
    Caso12: ["Salida", "Visita", "Constancia"],
    Caso13: ["Fuente", "Borrador", "Corregido"],
    Caso14: ["Dos lotes", "Tres lotes", "Cuatro lotes"],
    Caso16: ["Información", "Petición general", "Consulta"],
    Caso17: ["Original", "Copia pública", "Justificación"],
    Caso18: ["Manual", "SIMO", "Contrastar"],
  };
  const messages: Record<string, string[]> = {
    Caso01: [
      "La solicitud está abierta. Ubica la carpeta en gestión.",
      "Al cerrar el expediente comienza el plazo de esta tabla.",
      "Cumplido el plazo, prepara el inventario para la transferencia primaria.",
    ],
    Caso02: [
      "Señora Pérez, damos respuesta a su solicitud de copia…",
      "Sesión 08 · Se acordó hacer inventario el martes. Responsable, equipo de apoyo.",
      "En mayo se recibieron 60 casos. El retraso bajó tras reasignar dos turnos.",
    ],
    Caso03: [
      "Años 1–2 · Oficina productora",
      "Años 3–10 · Archivo central",
      "Consulta la columna final de la TRD. No elimines por el solo vencimiento del plazo.",
    ],
    Caso06: [
      "Buenos días. ¿A qué dependencia se dirige?",
      "Voy a consultar con el área si pueden recibirle.",
      "Por favor, siga a la sala de espera. Le avisaré en cuanto confirmen.",
    ],
    Caso07: [
      "0012 · Compras / 0007 · Archivo",
      "0007 · Archivo / 0012 · Compras",
      "0007 · Compras / 0012 · Archivo. Se rompió la relación entre campos.",
    ],
    Caso09: [
      "Meta de entregas completas · 95 %",
      "18 ÷ 20 × 100 = 90 %",
      "Revisar anexos antes de despachar y medir de nuevo en el próximo lote.",
    ],
    Caso10: [
      "08:14 · Solicitud sin número",
      "Último número confirmado · 0035",
      "08:14 · Radicado 0036. Anotar anexos y emitir constancia.",
    ],
    Caso11: [
      "12 útiles en el estante",
      "12 + 8 = 20 unidades",
      "20 − 5 = 15 unidades. Compara con el conteo.",
    ],
    Caso12: [
      "Guía 52 · En ruta",
      "14:10 · Ausente. Dejar novedad para reintento.",
      "16:30 · Recibe y firma. Conservar los dos registros.",
    ],
    Caso13: [
      "Ref. 021 · Compras · 2 anexos",
      "Ref. 012 · Compras · 2 anexos. Las dos últimas cifras cambiaron de lugar.",
      "Ref. 021 · Compras · 2 anexos. Comprobar también los archivos adjuntos.",
    ],
    Caso14: [
      "20 kits · Faltan 17",
      "30 kits · Faltan 7",
      "40 kits · Todos cubiertos. Quedan 3 de reserva.",
    ],
    Caso16: [
      "Copia de un acta existente · 10 días hábiles",
      "Solicitud de actuación sin plazo especial · 15 días hábiles",
      "Concepto sobre materia a cargo · 30 días hábiles",
    ],
    Caso17: [
      "Obra 8 · Contacto privado ficticio 000 000 0000",
      "Obra 8 · [dato protegido]",
      "Verifica el fundamento de la restricción y conserva visible el resto. En una copia real elimina también el texto oculto.",
    ],
    Caso18: [
      "Manual · Código, grado y funciones",
      "Oferta vigente · Número OPEC, requisitos y vacantes",
      "Contrasta la entidad, el código y el grado. Verifica modificaciones antes de inscribirte.",
    ],
  };
  if (!actions[id]) return null;
  const amount =
    id === "Caso14"
      ? [20, 30, 37][n]
      : id === "Caso11"
        ? [12, 20, 15][n]
        : id === "Caso09"
          ? [19, 18, 18][n]
          : 0;
  return (
    <details className="evidence41">
      <summary>Explorar el ejemplo paso a paso</summary>
      <div className="row">
        {actions[id].map((label, i) => (
          <button key={label} aria-pressed={i === n} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
      {amount > 0 && (
        <div aria-hidden="true" className="seats41">
          {Array.from({ length: id === "Caso14" ? 37 : 20 }, (_, i) => (
            <i className={i < amount ? "filled41" : ""} key={i} />
          ))}
        </div>
      )}
      <p key={n} className="result41" aria-live="polite">
        {messages[id][n]}
      </p>
    </details>
  );
}
