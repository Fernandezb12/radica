import { bank } from "../bank.ts";
// Keep historical text and numeric keys intact. Version 4.2 revises distractors only.
const alternatives: Record<number, [string, string, string, string]> = {
  41: [
    "Conservar el estado de la última fila",
    "La posición de la fila no acredita cuál cambio ocurrió después.",
    "Mantener el estado más avanzado",
    "Un trámite puede haber sido devuelto. Verifica la secuencia real.",
  ],
  69: [
    "Enviado, pendiente de acuse",
    "Falta evidencia de transmisión. El correo aún está en la bandeja de salida.",
    "Entregado, pendiente de archivo",
    "La firma del oficio no demuestra que el destinatario lo recibió.",
  ],
  93: [
    "Cerrar el salto renumerando desde el 4",
    "Se perdería la referencia que permite identificar la ausencia.",
    "Retirar el 4 hasta que aparezca el 3",
    "También dejarías fuera un anexo efectivamente recibido.",
  ],
  100: [
    "Abrir otro registro y cruzarlo después",
    "El guion exige retomar la referencia inicial sin duplicar el caso.",
    "Repetir el registro completo en una nueva llamada",
    "Volver al inicio no aprovecha la constancia existente ni identifica lo pendiente.",
  ],
  104: [
    "Le avisaremos por correo para retirar",
    "Introduce un aviso no acordado y omite la referencia.",
    "Su solicitud está lista en la oficina",
    "No indica qué debe presentar para recogerla.",
  ],
  131: [
    "Devolución conforme por equivalencia del modelo",
    "El serial identifica el bien específico prestado.",
    "Cambio definitivo del equipo en la ficha",
    "No hay evidencia que autorice la sustitución.",
  ],
  140: [
    "Cerrado con firma en trámite",
    "La firma pendiente no sustituye el acuse exigido.",
    "Devuelto por falta de confirmación",
    "La falta de acuse no demuestra una devolución.",
  ],
  143: [
    "Portaplanos cilíndrico con cierre hermético",
    "Protege de la humedad pero obliga a enrollar el plano.",
    "Carpeta plana de cartón sin recubrimiento",
    "Mantiene el formato pero no ofrece protección frente al agua.",
  ],
  180: [
    "Rige desde el viernes y se divulga el lunes",
    "Confunde la firma con el inicio de la vigencia.",
    "Se firma y entra en vigor el próximo lunes",
    "Traslada la firma al día equivocado.",
  ],
  186: [
    "Coincidencia entre el asunto y el encabezado",
    "El título puede coincidir aunque falte una respuesta.",
    "Número de párrafos frente al de solicitudes",
    "Un párrafo puede abordar más de una pregunta o repetir otra.",
  ],
  212: [
    "Filtro que muestra solo los estados válidos",
    "Oculta las variantes pero permite ingresarlas.",
    "Formato condicional para marcar excepciones",
    "Advierte una diferencia después del ingreso. No impide escribirla.",
  ],
  234: [
    "Eliminar los espacios en todo el campo",
    "Puede cambiar códigos con separadores internos válidos.",
    "Crear un identificador nuevo y enlazarlo",
    "El problema es de formato y no exige crear otro registro.",
  ],
  238: [
    "Periodo indicado en el título del gráfico",
    "El título podría ser fijo y no reflejar la última carga.",
    "Fecha de apertura del archivo por el usuario",
    "Abrir el archivo no garantiza que se hayan importado los datos.",
  ],
  258: [
    "Emitir una nueva entrega como reposición",
    "Todavía no hay evidencia que autorice reponer el kit.",
    "Anular el movimiento anterior y volver a despachar",
    "Anular sin cotejo elimina la evidencia necesaria para decidir.",
  ],
  273: [
    "A todos los usuarios de la entidad",
    "La muestra no incluye los demás canales.",
    "A todos los que abrieron el chat",
    "El dato directo solo describe a quienes contestaron la medición.",
  ],
  299: [
    "El porcentaje publicado y la fecha de corte",
    "No se conocen el numerador, el denominador ni el método.",
    "Una captura de la gráfica y el periodo evaluado",
    "La imagen no permite reconstruir los datos usados ni la operación.",
  ],
};
export function question42(id: number, edition?: number) {
  const q = bank[id],
    changes = alternatives[id];
  if (!q || (edition??0)<42 || !changes) return q;
  return {
    ...q,
    options: q.options.map((o, i) =>
      i === 0
        ? o
        : { ...o, label: changes[i * 2 - 2], why: changes[i * 2 - 1] },
    ),
  };
}
