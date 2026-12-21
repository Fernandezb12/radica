import { z } from "zod";
import { bank, grade, pool, sources, units } from "../bank.ts";
export function code(job: number) {
  return job === 0 ? 407 : job === 1 ? 470 : null;
}
export const request = z.strictObject({
  code: z.union([z.literal(407), z.literal(470)]),
  id: z.number().int().nonnegative(),
  version: z.number().int().positive(),
  option: z.number().int().min(0).max(2).nullable(),
  action: z.literal("explain"),
});
export type Query = z.infer<typeof request>;
const norms = [
  "La numeración sigue el orden consecutivo de recepción. No se apartan números.",
  "La constancia de entrada identifica el número único, la fecha y la hora de recepción.",
  "La serie de cada año empieza en uno el primero de enero.",
  "El número de radicación no se puede repetir.",
  "El sistema debe permitir reportar los anexos. En este caso, la carta también acompaña la entrada.",
];
const checks = [
  "Si hoy asignas el 0187, ¿qué número recibirá la siguiente entrada de la misma serie?",
  "¿Qué hora permite comprobar cuándo llegó la solicitud?",
  "¿Qué marca el inicio de una serie anual nueva?",
  "¿Qué pasaría al buscar dos comunicaciones con el mismo número?",
  "¿Qué adjunto quedaría sin identificar si solo registras el plano?",
  "¿Qué diferencia hay entre el área que produce el contrato y la que lo consulta?",
  "¿En qué archivo debe cumplirse el segundo periodo de la tabla?",
  "¿Qué condición justifica llevar el expediente al histórico?",
  "¿Qué documento necesitas para saber cuáles expedientes conservar?",
  "¿Qué necesitas aclarar antes de consultar uno de los dos trámites?",
  "¿Cómo dirías que el caso está en revisión sin prometer aprobación?",
  "¿Qué debe llevar la persona para consultar en ventanilla?",
  "¿Qué información puedes confirmar mientras no haya fecha?",
  "¿Qué vale revisarías para confirmar la salida de sobres?",
  "¿Qué significa que el conteo sea menor que el saldo del libro?",
  "¿En qué se diferencia el punto de reposición de la cantidad por pedir?",
  "¿Por qué los kits asignados siguen en el conteo físico?",
  "¿Qué dejarías escrito para explicar el retorno del sobre?",
  "¿Qué cierre se incumple si visitas Archivo primero?",
  "¿Qué campo relaciona el recibo con un envío concreto?",
  "¿Cómo acreditarías que ambos sobres llegaron?",
  "¿Cómo impedirías que el relevo consulte casos cerrados?",
  "¿Dónde confirmarías quién tiene a cargo la respuesta?",
  "¿Qué dos soportes contrastarías antes de atribuir la entrega?",
  "¿Quién sigue sin conocer la falla después del aviso a soporte?",
  "¿Qué fuente usarías para contar vacantes abiertas?",
  "¿Qué campo distingue dos empleos con el mismo código?",
  "¿Qué revisarías para descartar un acto de otra entidad?",
  "¿Qué falta para presentar una función como eje de prueba confirmado?",
  "¿Qué etapa cambia expresamente en el aviso?",
  "¿Qué esperarías encontrar al cotejar la lista con los anexos físicos?",
  "¿Por qué conviene una sola comunicación para las diez sedes?",
  "¿Dónde quedaría constancia de los compromisos del comité?",
  "¿Qué parte del documento permite proponer mejoras?",
  "¿Qué carácter se pierde al escribir AB-040?",
  "¿Qué otra parte del oficio debes revisar después de cambiar el saludo?",
  "¿Qué fecha representa la sesión y cuál representa la firma?",
  "¿Qué dato del asunto permite localizar la solicitud sin identificar a su titular?",
  "¿Cómo comprobarías que la fecha sigue vinculada al mismo radicado?",
  "¿Cómo recuperarías la vista de cerrados después de filtrar?",
  "¿Qué permiso evitarías si solo se permite consultar?",
  "¿Cómo decidirías qué estado del radicado sigue vigente?",
  "¿Qué información se puede suprimir al publicar totales por área?",
  "¿Qué formato protege los ceros iniciales de un identificador?",
  "¿Qué caso ajeno a Caja entraría si usaras O en lugar de Y?",
  "¿Cuántas hojas necesitas en total antes de descontar existencias?",
  "¿Qué condición revisarías además del número de cupos?",
  "¿Quién puede autorizar una excepción a la lista?",
  "¿Qué constancia debe existir antes del retiro?",
  "¿Qué tarea quedaría sin tiempo si empezaras a las 8:35?",
  "¿Cómo orientarías a quien no recibió el aviso del traslado?",
  "¿Cuántas unidades sueltas utilizaste después de abrir los paquetes?",
  "¿Qué cantidad sigue pendiente de devolución?",
  "¿En qué momento se decide cómo medir la meta?",
  "¿Qué diferencia hay entre diseñar la señal y colocarla?",
  "¿Qué compararías antes de proponer una mejora?",
  "¿Qué evidencia motivó el cambio del proceso?",
  "¿Cuántos puntos porcentuales separan el resultado de la meta?",
  "¿Qué entregas entran en el denominador del indicador?",
  "¿En qué unidad expresarías todos los tiempos antes de comparar?",
];
const advice = [
  "Comprueba el consecutivo y la constancia de recepción.",
  "Identifica la serie y revisa la fase indicada en la tabla.",
  "Identifica la necesidad y confirma el canal disponible.",
  "Distingue el saldo registrado de las unidades disponibles.",
  "Contrasta el recorrido con las condiciones de entrega.",
  "Comprueba a quién corresponde la tarea y qué información necesita.",
  "Compara el alcance de la fuente con el dato solicitado.",
  "Coteja el propósito y el contenido con el soporte.",
  "Revisa la integridad de cada registro y el acceso autorizado.",
  "Contrasta los recursos disponibles con las condiciones de la jornada.",
  "Separa la acción realizada del indicador que mide su resultado.",
];
const equations: Record<number, string> = {
  13: "18 + 12 − 7 = " + (18 + 12 - 7) + " sobres",
  14: "42 − 39 = " + (42 - 39) + " carpetas faltantes",
  15: "25 − 8 = " + (25 - 8) + " unidades por pedir",
  16: "50 − 12 = " + (50 - 12) + " kits disponibles",
  45: "24 × 2 − 40 = " + (24 * 2 - 40) + " hojas faltantes",
  49: "25 + 10 = " + (25 + 10) + " minutos de preparación",
  51: "4 × 6 + 3 − 25 = " + (4 * 6 + 3 - 25) + " unidades",
  52: "10 − 9 = " + (10 - 9) + " pieza pendiente",
  57: "18 ÷ 24 × 100 = " + (18 / 24) * 100 + " %",
  58: "36 ÷ 40 × 100 = " + (36 / 40) * 100 + " %",
};
export const catalog = bank.map((q) => ({
  id: q.id,
  version: q.version,
  unit: q.unit,
  codes: q.route === 2 ? [407, 470] : [code(q.route)],
  context: sources[units[q.unit][5]],
  rule: q.source === 0 ? norms[q.id] : undefined,
  evidence: q.source === 0 ? "AGN-4.2.3" : "R" + q.id + "-v" + q.version,
  figure: equations[q.id] ? "balance" : "decision",
}));
export function lookup(raw: unknown) {
  const parsed = request.safeParse(raw);
  if (!parsed.success) return null;
  const x = parsed.data,
    q = bank[x.id],
    ref = catalog[x.id];
  if (
    !q ||
    q.version !== x.version ||
    ref.unit !== q.unit ||
    !ref.codes.includes(x.code) ||
    !pool(x.code === 407 ? 0 : 1).includes(q)
  )
    return null;
  return { x, q, ref };
}
export function editorial(input: Query) {
  const item = lookup(input);
  if (!item) throw Error("Caso sin respaldo");
  const { x, q, ref } = item,
    answer = q.options.find((o) => o.ok)!,
    chosen = x.option === null ? null : q.options[x.option];
  const correct = x.option !== null && grade(x.id, x.option);
  const idea = !chosen
    ? "Cómo abordar la pregunta"
    : correct
      ? "Por qué funciona tu decisión"
      : "Qué cambia con tu elección";
  const effect = chosen ? chosen.why : advice[q.unit];
  const explanation =
    (chosen && !correct ? effect + ". " : "") +
    (ref.rule ?? answer.why + ". " + advice[q.unit]);
  return {
    idea,
    explanation: explanation.trim(),
    figure: ref.figure,
    check: checks[q.id]??"¿Qué detalle del caso descarta las otras dos opciones?",
    evidence: ref.evidence,
  };
}
export type Lesson = ReturnType<typeof editorial>;
export function variants(x: Query) {
  const base = editorial(x);
  return [
    base,
    {
      ...base,
      idea:
        x.option === null
          ? "Punto de partida"
          : grade(x.id, x.option)
            ? "El detalle que identificaste"
            : "El detalle que faltó comprobar",
      check: units[bank[x.id].unit][1],
    },
  ];
}
export function approved(x: Query, value: unknown) {
  return variants(x).find(
    (item) =>
      z
        .strictObject({
          idea: z.literal(item.idea),
          explanation: z.literal(item.explanation),
          figure: z.literal(item.figure),
          check: z.literal(item.check),
          evidence: z.literal(item.evidence),
        })
        .safeParse(value).success,
  );
}
export function sequence(x: Query) {
  const q = bank[x.id],
    key = q.options.find((o) => o.ok)!,
    choice = x.option === null ? null : q.options[x.option];
  return [
    ["Punto de partida", choice?.label ?? "Pregunta sin responder"],
    [choice ? "Consecuencia" : "Qué revisar", choice?.why ?? advice[q.unit]],
    ["Comprobación", equations[x.id] ?? key.label + " · " + key.why],
  ];
}
export function extra(x: Query, exclude: number[] = []) {
  if (!lookup(x)) return;
  return pool(x.code === 407 ? 0 : 1).find(
    (q) =>
      !q.transfer &&
      q.id !== x.id &&
      q.unit === bank[x.id].unit &&
      !exclude.includes(q.id),
  );
}
