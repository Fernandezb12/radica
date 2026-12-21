import route from "./aula/ruta.json" with { type: "json" };
import { units, sources } from "../bank.ts";
const agn = "https://normativa.archivogeneral.gov.co/ley-594-de-2000/";
const decree =
  "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=86304";
export const docs = [
  {
    tags: [0, 4],
    name: sources[0][0],
    url: sources[0][1],
    text: "En la radicación de entrada se asigna un número consecutivo. Evita reservar números o duplicarlos.",
  },
  {
    tags: [1],
    name: "Ley 594 de 2000 · arts. 23 y 24",
    url: agn,
    text: "Las fases del archivo son gestión, central e histórico. Las entidades del Estado deben elaborar y adoptar tablas de retención documental.",
  },
  {
    tags: [1],
    name: "Acuerdo AGN 001 de 2024",
    url: "https://normativa.archivogeneral.gov.co/acuerdo-no-001-del-2024/",
    text: "Consulta el acuerdo de función archivística y la tabla aplicable en tu entidad. Los plazos del ejercicio son ficticios.",
  },
  {
    tags: [2, 5],
    name: "Función Pública · Decreto 815 de 2018",
    url: decree,
    text: "El trabajo en equipo implica colaborar para alcanzar metas comunes. Escucha, comparte información y confirma responsabilidades.",
  },
  {
    tags: [6],
    name: "CNSC · Territorial 12",
    url: "https://www.cnsc.gov.co/convocatorias/territorial-12",
    text: "Consulta el Acuerdo 1 de Neiva y el anexo aplicable. Esta práctica no establece pesos ni fechas del examen.",
  },
  {
    tags: [6],
    name: "SIMO · Oferta de empleo",
    url: sources[4][1],
    text: "Contrasta entidad, grado y número de oferta en la ficha individual de SIMO. Las referencias de oferta aún requieren cotejo.",
  },
  {
    tags: [3, 7, 8, 9, 10],
    name: "Manual de Neiva · Decreto 0296 de 2025",
    url: sources[1][1],
    text: "Para el empleo 407 grado 04 consulta las páginas 513–514. Para el 470 grado 02 consulta 522–523. El procedimiento de cada ejercicio es didáctico.",
  },
];
export const actions = [
  "Explícame este tema",
  "Explícamelo más fácil",
  "Dame un ejemplo visual",
  "¿Por qué me equivoqué?",
  "Dame una pista",
  "Quiero practicar algo parecido",
  "Hazme una pregunta",
  "¿Qué debería estudiar ahora?",
];
export const widgets = [
  "tabla",
  "tiempo",
  "proceso",
  "mapa",
  "inventario",
  "documento",
  "razonamiento",
  "operacion",
  "tarjeta",
  "pregunta",
] as const;
export function retrieve(unit: number) {
  const u = route[unit];
  return {
    topic: u.unidad,
    theory: u.teoria,
    example: u.ejemplo,
    guide: units[unit][3],
    refs: docs.filter((d) => d.tags.includes(unit)),
  };
}
export function topicFor(t: string, fallback: number, j: number) {
  const text = t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const i = [
    /radica|ventanilla|consecutiv/,
    /archivo|ley 594|trd|retencion|transferencia|serie documental/,
    /atencion|ciudadan/,
    /inventario|saldo|faltante|sobrante/,
    /mensaj|envio|custodia/,
    /equipo|relevo/,
    /oferta|opec|vacante|simo/,
    /redaccion|oficio|anexo/,
    /excel|sistema|fila|columna/,
    /logistica|paquete/,
    /calidad|phva|indicador/,
  ].findIndex((x) => x.test(text));
  return i < 0 || (i >= 7 && i >= 9 !== !!j) ? fallback : i;
}

export const roles = [
  {
    code: "407-04",
    purpose:
      "El auxiliar administrativo ayuda a que la información llegue al área correcta y a que cada trámite se pueda consultar después. Atiende personas, prepara oficios y organiza expedientes.",
    steps: [
      "Recibe una solicitud y revisa sus anexos.",
      "Registra la entrada y remítela al área responsable.",
      "Prepara el oficio según las indicaciones, comprueba los datos y guarda la constancia.",
    ],
    example:
      "Un oficio anuncia dos anexos, pero solo encuentras uno. ¿Qué haces?",
    choices: [
      "Registro lo recibido y dejo constancia de la diferencia",
      "Marco ambos anexos como recibidos",
    ],
    feedback: [
      "Bien. Registra el anexo real, informa la novedad y sigue el procedimiento para solicitar el faltante.",
      "Revisa el soporte. Si registras dos, el área siguiente buscará un documento que nunca llegó.",
    ],
  },
  {
    code: "470-02",
    purpose:
      "El auxiliar de servicios generales apoya el funcionamiento diario de la dependencia. En esta ficha de Neiva prepara materiales para actividades, controla existencias y colabora con la correspondencia y el archivo.",
    steps: [
      "Confirma cuántas personas asistirán y qué materiales necesitan.",
      "Comprueba las existencias y prepara los puestos.",
      "Registra las entregas, los materiales devueltos y cualquier faltante.",
    ],
    example:
      "La sala recibe a 37 personas y los kits vienen en paquetes de 10. ¿Cuántos paquetes necesitas?",
    choices: ["Tres paquetes", "Cuatro paquetes"],
    feedback: [
      "Tres cubren a 30 personas. Todavía faltan siete kits.",
      "Exacto. Cuatro paquetes dan 40 kits. Entrega 37 y registra los tres restantes.",
    ],
  },
];
