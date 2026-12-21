import { bank } from "../bank.ts";
const category = [
  "Registro de entrada",
  "Ficha de archivo",
  "Conversación",
  "Planilla de inventario",
  "Guía de entrega",
  "Nota de relevo",
  "Ficha de empleo",
  "Oficio o correo",
  "Hoja de cálculo",
  "Plan de jornada",
  "Indicador de calidad",
];
const tables: Record<number, string[][]> = {
  0: [
    ["Entrada", "Radicado"],
    ["Última", "0186"],
    ["Nueva", "Por asignar"],
  ],
  4: [
    ["Anexo", "En el registro"],
    ["Plano", "Sí"],
    ["Carta", "Sin verificar"],
  ],
  6: [
    ["Fase", "Plazo", "Estado"],
    ["Gestión", "2 años", "Cumplido"],
    ["Central", "6 años", "Por iniciar"],
  ],
  13: [
    ["Movimiento", "Sobres"],
    ["Apertura", "18"],
    ["Entrada", "12"],
    ["Salida", "7"],
  ],
  14: [
    ["Fuente", "Carpetas"],
    ["Libro", "42"],
    ["Conteo", "39"],
  ],
  15: [
    ["Reposición", "Unidades"],
    ["Umbral", "8 o menos"],
    ["Saldo", "8"],
    ["Objetivo", "25"],
  ],
  16: [
    ["Kits", "Cantidad"],
    ["Físicos", "50"],
    ["Asignados", "12"],
  ],
  25: [
    ["Publicación", "Cantidad"],
    ["Planta", "12"],
    ["Oferta abierta", "1"],
  ],
  30: [
    ["Referencia 0187", "Anexos"],
    ["Soporte", "2"],
    ["Oficio", "3"],
  ],
  35: [
    ["Campo", "Destino"],
    ["Soporte actualizado", "Compras"],
    ["Saludo", "Caja"],
  ],
  36: [
    ["Acta", "Día"],
    ["Sesión", "3"],
    ["Firma", "5"],
  ],
  41: [
    ["ID", "Estado"],
    ["0187", "Estado A"],
    ["0187", "Estado B"],
  ],
  43: [
    ["Antes", "Después"],
    ["0012", "12"],
  ],
  45: [
    ["Jornada 0187", "Cantidad"],
    ["Asistentes", "24"],
    ["Hojas por persona", "2"],
    ["Disponibles", "40"],
  ],
  49: [
    ["Actividad", "Referencia"],
    ["Apertura", "09:00"],
    ["Montaje", "25 min"],
    ["Pruebas", "10 min"],
  ],
  51: [
    ["Material", "Cantidad"],
    ["Paquetes de 6", "4"],
    ["Sueltas", "3"],
    ["Entrega", "25"],
  ],
  57: [
    ["Indicador", "Dato"],
    ["A tiempo", "18"],
    ["Total", "24"],
    ["Meta", "80 %"],
  ],
};
export function support(id: number) {
  const q = bank[id],
    entry = tables[id],
    parts = q.task.split("¿")[0].split(/\.\s+/).filter(Boolean);
  const type = category[q.unit];
  if (entry) return { type, headers: entry[0], rows: entry.slice(1) };
  const text =
    parts.length === 1 && parts[0] === q.task && !q.task.includes("¿")
      ? []
      : parts;
  return {
    type: text.length ? type : "Lectura directa",
    headers: ["Referencia", "Dato del caso"],
    rows: text.map((x, i) => [i ? "Condición " + i : "Situación", x]),
  };
}
