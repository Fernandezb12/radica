import cases from "./aula/casos.json" with { type: "json" };
import { roles, topicFor, retrieve } from "./knowledge.ts";
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const privateText = (s: string) =>
  /(?:@|https?:|www\.|\b[A-Z]{2}\.[\w-]{12,}|\bAIza|\d(?:[ .-]?\d){6}|\b(?:me llamo|mi nombre|mi direccion|mi teléfono|mi telefono|contraseña|clave|cedula|cédula|mi correo|api key)\b)/i.test(
    s,
  );
export function guidance(
  input: string,
  job: number,
  prior: number,
  previous?: string,
) {
  const q = normalize(input);
  const role = roles[job];
  const matches = [
    /gestion documental|expediente|archivo/,
    /clases de documentos|circular|acta|informe/,
    /trd|retencion|serie documental|transferencia|ley 594/,
    /atencion|atender/,
    /comunicacion|cliente/,
    /protocolo|visita/,
    /excel|hoja de calculo|sistema de informacion|ceros/,
    /cortesia/,
    /phva|calidad|indicador|mipg/,
    /radicad|radicacion|ventanilla|consecutivo|correspondencia/,
    /inventario|kardex|saldo|faltante|sobrante/,
    /mensajeria|destinatario|guia de entrega/,
    /oficio|redaccion|anexo|transcrip/,
    /logistic|kit|lote|paquete|puesto/,
    /nivel asistencial/,
    /peticion|ley 1755|plazo|terminos/,
    /transparencia|ley 1712|copia publica/,
    /convocatoria|simo\b|opec|vacantes/,
    /aprendizaje continuo/,
    /orientacion a resultados/,
    /orientacion al usuario/,
    /compromiso/,
    /trabajo en equipo/,
    /adaptacion/,
    /manejo de informacion|datos personales/,
    /relaciones interpersonales/,
    /colaboracion/,
  ];
  const eligible = cases.filter(
    (c) => c.route === "Ambas" || c.route === (job ? "470-02" : "407-04"),
  );
  const match = eligible.find((c) =>
    matches[Number(c.id.slice(-2)) - 1]?.test(q),
  );
  const follow =
    /ejemplo|otro caso|mas facil|paso a paso|explica mejor|por que|y si|entonces|como asi|diferencia/.test(
      q,
    );
  const item =
    match ?? (follow ? eligible.find((c) => c.id === previous) : undefined);
  const documentQuery =
    /^(?:(?:que es|que significa|definicion de|define|explicame|que son) )?(?:un |el |los |un[oa]s )?documentos?(?: de archivo)?$/.test(
      q.replace(/[¿?¡!.,]/g, "").trim(),
    );
  const unit = documentQuery ? 1 : (item?.unit ?? topicFor(input, prior, job));
  const about =
    /auxiliar|funciones|mi cargo|mi trabajo|mi puesto|de que trata|para que sirve (el |mi )?cargo|mi vacante|que hace|perfil del cargo/.test(
      q,
    );
  let text = "";
  const quantity = q.match(
    /(\d{1,4})\s*(?:asistentes|personas|participantes|invitados|alumnos|estudiantes|puestos|kits)/,
  );
  const size = q.match(/(?:paquetes?|cajas?|lotes?)\s+(?:de |con )?(\d{1,4})/);
  if (documentQuery) {
    text =
      "Un **documento** es información registrada en un soporte, como papel, un archivo digital o una grabación. Puede servir para comunicar algo o dejar constancia de lo ocurrido.\n**Ejemplo** · " +
      (job
        ? "Una planilla de entrega de kits deja constancia de cuántos entregaste, a quién y en qué fecha."
        : "Una solicitud recibida por correo electrónico es un documento. Al radicarla, le asignas un número para poder seguir el trámite.");
  } else if (quantity && size && +size[1] > 0 && +quantity[1] > 0) {
    const n = +quantity[1],
      k = +size[1],
      packs = Math.ceil(n / k);
    text =
      "Necesitas **" +
      packs +
      " paquetes**. Con " +
      (packs - 1) +
      " solo cubres " +
      (packs - 1) * k +
      ". Al abrir " +
      packs +
      " tienes " +
      packs +
      " × " +
      k +
      " = " +
      packs * k +
      " unidades. Entrega " +
      n +
      " y registra las " +
      (packs * k - n) +
      " restantes.";
  } else if (/anexos?/.test(q) && /recib|falta|solo|lleg/.test(q)) {
    text =
      "Registra lo que realmente recibiste. Ejemplo de observación · «Se reciben dos de los tres anexos anunciados. Queda pendiente uno». Adapta las cantidades al conteo real, informa la diferencia y deja constancia de la solicitud del faltante.";
  } else if (about) {
    const r = /servicios generales|470/.test(q)
      ? roles[1]
      : /administrativ|407/.test(q)
        ? roles[0]
        : role;
    text =
      r.purpose +
      "\n" +
      r.steps.map((v) => "- " + v).join("\n") +
      "\n**Ejemplo** · " +
      r.example +
      " " +
      r.feedback[r === roles[0] ? 0 : 1];
  } else if (
    /tema oscuro|modo oscuro|modo claro|cambiar.*tema|cambiar.*tono/.test(q)
  )
    text =
      "Usa el selector Tema, arriba de tu cargo. Claro muestra los dibujos nuevos. Oscuro recupera las figuras originales. Auto sigue a tu dispositivo.";
  else if (/sincroniz|cambios pendientes|respaldo/.test(q))
    text =
      "Pulsa el indicador de guardado y descarga un respaldo. Si usas el servidor del PC, comprueba la conexión en Mi perfil y pulsa Reintentar. En la web entra con tu usuario y contraseña. Al recuperar la conexión, deja abierta la página hasta ver Sincronizado en la nube.";
  else if (
    /como (uso|funciona) radica|que es radica\b|como empiezo|como empezar/.test(
      q,
    )
  )
    text =
      "Radica te prepara para el cargo " +
      role.code +
      ". Empieza en Ruta con el ejemplo de tu cargo. En Ver temas tienes teoría y talleres. Después prueba el diagnóstico en Simulacros y consulta tus errores en Progreso.";
  else if (/simulacro|diagnostico|modo rapido|modo profundo/.test(q))
    text =
      "En Simulacros, Diagnóstico inicial combina nueve preguntas. Rápido propone diez casos breves. Profundo reúne cinco expedientes con tres decisiones cada uno. Durante la evaluación no hay ayudas y al entregar puedes revisar tus errores.";
  else if (
    item?.id === "Caso10" &&
    /\b\d{1,4}\b/.test(q) &&
    !/ley|acuerdo|decreto/.test(q)
  ) {
    const n = q.match(/\b\d{1,4}\b/)![0];
    text = /enero|nuevo ano|cambio de ano|nueva vigencia/.test(q)
      ? "Al cambiar de año el consecutivo empieza en 0001 en este ejemplo."
      : "Si sigues en la misma serie y vigencia, a " +
        n +
        " le sigue **" +
        String(Number(n) + 1).padStart(Math.max(n.length, 4), "0") +
        "**. Suma una unidad sin reservar ni repetir números.";
  } else if (item) {
    const a = item.parts;
    text = /otro|mas facil|aplica|ejemplo/.test(q)
      ? a[8] + "\n**Decisión** · " + a[9] + ". " + a[11]
      : a[0] +
        "\n**Ejemplo** · " +
        a[1] +
        " / " +
        a[2] +
        ".\n" +
        a[3] +
        " " +
        a[4] +
        ". " +
        a[6];
    if (item.id === "Caso03")
      text =
        "TRD significa Tabla de Retención Documental. Indica cuánto conservar cada serie documental en cada fase y su disposición final. " +
        text;
    if (item.id === "Caso09")
      text = "PHVA significa Planear, Hacer, Verificar y Actuar. " + text;
  } else if (follow || topicFor(input, -1, job) >= 0)
    text = retrieve(unit).example + " " + retrieve(unit).guide;
  else if (/^(hola|buen[ao]s|quien eres|que puedes)/.test(q))
    text =
      "Soy Radi. Te acompaño en la ruta " +
      role.code +
      ". Puedo explicarte las funciones del cargo, resolver un ejemplo o ayudarte a decidir qué repasar.";
  return { text, unit: about ? 6 : unit, item: about ? undefined : item };
}
