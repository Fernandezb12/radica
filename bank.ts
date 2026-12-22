import { z } from "zod";
export const date = "20/12/2026";
export const sources = [
  [
    "Acuerdo AGN 001 de 2024 · art. 4.2.3, p. 27",
    "https://normativa.archivogeneral.gov.co/wp-content/uploads/2024/04/2024-02_29_AcuerdoAGN-FIRMADO.pdf#page=27",
  ],
  [
    "Manual de funciones de Neiva · Decreto 0296 de 2025",
    "https://alcaldianeiva.gov.co/NuestraAlcaldia/Dependencias/Paginas/ManualFunciones.aspx",
  ],
  [
    "Instrumentos de gestión documental · Neiva",
    "https://alcaldianeiva.gov.co/Gestion/Paginas/Gestion-Documental.aspx",
  ],
  ["Acuerdos del Huila · CNSC", "https://www.cnsc.gov.co/node/55046"],
  ["Oferta de empleo · SIMO", "https://simo.cnsc.gov.co/#ofertaEmpleo"],
  [
    "Aviso histórico sobre verificación de requisitos · CNSC",
    "https://www.cnsc.gov.co/node/69048",
  ],
  [
    "Ley 594 de 2000 · arts. 23 y 24",
    "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4275",
  ],
  [
    "Ley 1755 de 2015 · art. 15",
    "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=65334",
  ],
  [
    "Decreto 815 de 2018 · competencias",
    "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=86304",
  ],
];
export const jobs = [
  "Auxiliar Administrativo",
  "Auxiliar de Servicios Generales",
  "Administrativo general",
];
export const units = [
  [
    "Ventanilla",
    "¿Cómo reconstruirías la recepción sin ver el original?",
    "Recibir → cotejar anexos → numerar → remitir",
    "Con último registro 0050, la siguiente entrada del mismo año recibe 0051. Conserva hora y detalle de anexos.",
    "Un plano de tres hojas es un anexo. Cuenta documentos y registra aparte sus hojas.",
    0,
  ],
  [
    "Archivo",
    "¿Quién produjo la serie y qué indica su tabla?",
    "Gestión → primaria → Central → secundaria → Histórico*",
    "Una tabla ficticia fija dos años en gestión y cinco en central. Al completar dos corresponde la primera transferencia.",
    "*Solo si procede conservación permanente. Con selección, consulta los criterios antes de mover el conjunto.",
    6,
  ],
  [
    "Atención",
    "¿Qué necesita la persona y cómo volverá a contactarte?",
    "Escuchar → aclarar → acordar canal",
    "Ante «quiero el papel», pregunta si busca copia o constancia. Explica el paso siguiente en palabras comunes.",
    "Si no usa correo, ofrece los canales presenciales disponibles y verifica que entendió.",
    1,
  ],
  [
    "Inventario",
    "¿Qué movimiento cambia el saldo disponible?",
    "Inicial + entradas − salidas = esperado",
    "De 20 carpetas recibes 6 y entregas 4. Esperas 22. Si cuentas 21, investiga la diferencia de una.",
    "Una reserva reduce lo disponible para prometer, aunque las unidades sigan en el estante.",
    1,
  ],
  [
    "Mensajería",
    "¿Qué evidencia permite reconstruir la entrega?",
    "Custodia → destino → constancia o novedad",
    "Un sobre restringido vuelve cerrado si falta la única persona autorizada. Registra hora y motivo según el protocolo del caso.",
    "Si la ruta cambia, actualiza el recorrido antes de entregar para que el equipo pueda localizar el envío.",
    1,
  ],
  [
    "Trabajo en equipo",
    "¿Qué información necesita realmente el relevo?",
    "Escuchar → delimitar → confirmar",
    "Una compañera cubre el turno. Comparte la cola de pendientes por el canal habilitado y confirma quién asume cada caso.",
    "Para resolver una diferencia, comparen soportes y documenten el acuerdo. Reflexiona sobre cómo pedirías ayuda.",
    8,
  ],
  [
    "Lectura de la oferta",
    "¿Qué documento respalda cada dato?",
    "Entidad → código y grado → oferta → actos vigentes",
    "Un manual describe puestos de planta. Para contar vacantes consulta la oferta específica.",
    "Dos empleos pueden tener el mismo nombre y distinto grado. Comprueba la ficha completa antes de comparar requisitos.",
    3,
  ],
  [
    "Redacción",
    "¿Qué debe poder comprobar quien reciba el texto?",
    "Soporte → borrador → cotejo → envío",
    "Un oficio individual responde a una persona. Una circular difunde la misma instrucción a un grupo en este ejercicio.",
    "El acta recoge acuerdos de una reunión. El informe explica resultados con evidencias.",
    1,
  ],
  [
    "Sistemas",
    "¿Qué campo mantiene unidos los datos de cada fila?",
    "Identificador → fila completa → filtro → permiso",
    "Ordenar solo las fechas puede asignarlas a otros radicados. Selecciona la tabla completa.",
    "Para contar pendientes filtra por estado sin borrar el histórico de cerrados.",
    1,
  ],
  [
    "Logística",
    "¿Cuántas personas y materiales caben realmente?",
    "Demanda → capacidad → acceso → confirmación",
    "Si llegan 30 personas y solo hay 24 sillas, faltan seis. Verifica también el aforo antes de traerlas.",
    "Un cambio de sede exige actualizar la invitación y orientar a quienes lleguen al sitio inicial.",
    1,
  ],
  [
    "Calidad",
    "¿Estás midiendo el resultado o ajustando el método?",
    "Planear → Hacer → Verificar → Actuar",
    "Si la meta es 90 % y cumplieron 17 de 20, el resultado es 85 %. Faltan cinco puntos porcentuales.",
    "Comparar tiempos es verificar. Ajustar la secuencia ante un retraso comprobado es actuar.",
    1,
  ],
] as const;
const rows = `0|Última entrada 0186. Piden apartar la siguiente para mañana. ¿Cómo registras la solicitud de hoy?|Asignar 0187 ahora|Respeta el consecutivo de recepción|Saltar a 0188|Dejarías un número reservado|Compartir 0186|Se confundirían dos trámites
0|El sistema muestra hora de envío y de recepción. Para dejar constancia de entrada necesitas…|Fecha y hora de recibo y número único|Permiten situar la recepción|Solo fecha del escrito y número|Falta la hora real de entrada|Hora de revisión y asunto|La revisión puede ocurrir después
0|El último registro del año fue 9724. Llega la primera entrada del nuevo año. ¿Qué número corresponde?|0001|La serie anual reinicia en uno|9725|Prolonga la serie anterior|0000|La numeración inicia en uno
0|Al capturar una comunicación detectas que su número ya existe en la misma serie. ¿Qué evitas?|Reutilizarlo para otra entrada|Cada radicado debe ser único|Verificar el último consecutivo|El cotejo previene duplicados|Comparar los dos registros|La comparación aclara el incidente
0|Una entrada incluye plano y carta. Solo figura el plano. ¿Qué dato falta para reconstruir el envío?|Identificación de la carta adjunta|Completa el detalle de anexos|Nombre del formato del plano|No documenta la carta|Número de copias del registro|Contar recibos no identifica anexos
1|TRD ficticia de Compras, serie Contratos. Recibes un contrato producido por Compras y consultado por Caja. ¿Qué pareja coincide?|Compras · Contratos|Coinciden productor y serie|Caja · Contratos|Caja solo consulta|Compras · Facturas|La serie no corresponde
1|Tabla del caso, gestión 2 años cumplidos, central 6 por iniciar, conservación total. ¿Qué sigue?|Transferencia primaria al central|Finaliza la primera fase|Transferencia al histórico|Falta la etapa central|Permanecer seis años en gestión|Los seis corresponden al central
1|Expediente en central con tiempo cumplido y destino permanente. El caso ordena pasar al histórico. ¿Qué registras?|Transferencia secundaria|Une central e histórico|Transferencia primaria|Esa fue la salida de gestión|Préstamo temporal|No se espera devolución
1|La tabla del ejercicio exige seleccionar la muestra según un anexo ausente. ¿Qué falta antes de disponer?|Obtener el criterio de muestreo|Define qué conservar|Escoger los más recientes|La antigüedad no es el criterio confirmado|Trasladar todo como permanente|Ignora la selección indicada
2|«No me llegó lo mío». Hay dos trámites abiertos. ¿Cómo inicias?|¿Cuál solicitud desea consultar?|Aclara el objeto antes de informar|¿Desea repetir el envío?|Presupone que ya se envió|¿Quiere cerrar el trámite?|No se ha aclarado la necesidad
2|La pantalla dice «remisión interna». El directorio indica revisión por Archivo. ¿Cómo lo explicas?|Archivo recibió el caso para revisarlo|Describe el paso sin prometer resultado|Archivo aprobó su solicitud|La remisión no implica aprobación|Se surtió el traslado funcional|Mantiene la expresión técnica
2|Solo se ofrecen teléfono y ventanilla. La persona no puede llamar. ¿Qué acuerdas?|Consulta presencial con el comprobante|Usa un canal disponible|Aviso por correo|No está habilitado|Nueva llamada obligatoria|Ignora la limitación
2|Una persona exige una fecha que el sistema aún no muestra. ¿Cómo cierras la atención?|Confirmar estado y cómo consultarlo|Permite seguimiento sin inventar fecha|Dar la fecha del caso anterior|Otro trámite puede variar|Estimar según la fila visible|La fila no muestra todo el proceso
3|Kárdex de sobres, abre con 18, ingresan 12 y salen 7. ¿Qué saldo esperas?|23 sobres|18 más 12 menos 7|11 sobres|Omites la entrada|37 sobres|Sumas la salida
3|El libro marca 42 carpetas y cuentas 39. Según el control, primero se reconfirma la diferencia. ¿Qué haces?|Recontar y cotejar vales por tres faltantes|Comprueba causa y magnitud|Crear una salida de tres|Falta el soporte del movimiento|Anotar tres sobrantes|El físico es menor
3|Reponer al quedar 8 unidades o menos hasta llegar a 25. Quedan 8. ¿Qué pides?|17 unidades|Alcanzas el objetivo desde el umbral|25 unidades|No descuentas existencias|Esperar a quedar en 7|La regla incluye el ocho
3|Hay 50 kits físicos, 12 asignados y aún sin retirar. ¿Cuántos puedes ofrecer sin tocar reservas?|38 kits|Descuentas los comprometidos|50 kits|Incluyes reservas|62 kits|Las reservas ya están dentro del total
4|Sobre de entrega personal. Si el titular está ausente, el protocolo pide retorno documentado. ¿Qué haces?|Devolver cerrado con hora y motivo|Conservas custodia y evidencia|Dejar con portería y firma|La firma no habilita a terceros|Volver sin registrar el intento|Se pierde la novedad
4|Dos destinos a cinco minutos cada uno. Son las 9 y Caja cierra a las 9:07. Archivo recibe hasta las 10. ¿Por dónde empiezas?|Caja y luego Archivo|Llegas a Caja a las 9:05|Archivo y luego Caja|Llegarías a Caja a las 9:10|Esperar diez minutos para agrupar|La ventana de Caja se cierra
4|El formato pide receptor, hora e ID. Ya anotaste receptor y hora. ¿Qué vincula la entrega al sobre?|Identificador del envío|Es el campo faltante|Nombre de la sede|Puede recibir varios sobres|Hora de salida|No distingue el envío
4|Dos sobres llevan el mismo destino y distintos ID. Debes acreditar cada entrega. ¿Qué compruebas?|Que el recibo relacione ambos ID|Hay una referencia por envío|Que aparezca solo el primero|Falta evidencia del segundo|Que conste el peso total|El peso no distingue entregas
5|El relevo solo puede ver pendientes. ¿Qué vista le permite trabajar respetando ese límite?|Cola filtrada con acceso restringido|Permite consultar lo asignado|Libro completo con filas ocultas|Ocultar filas no controla el acceso|Total agregado por día|Faltan casos para actuar
5|Dos personas van a responder el mismo caso. El equipo exige responsable único. ¿Qué coordinas?|Asignación visible y confirmada|Previene doble envío|Dos respuestas simultáneas|Duplica la actuación|Un borrador sin responsable|La asignación sigue pendiente
5|Hay discrepancia sobre una entrega. El equipo acordó contrastar soportes antes de atribuirla. ¿Cómo colaboras?|Revisar juntos recibo y bitácora|Parte de evidencia común|Elegir la versión más reciente|La fecha no prueba exactitud|Votar por una versión|La mayoría no sustituye el soporte
5|Se cae el sistema. El plan interno exige avisar a soporte y al siguiente turno. Ya avisaste a soporte. ¿Qué falta?|Comunicar el incidente al relevo|Completa la coordinación|Repetir el aviso a soporte|No llega al turno siguiente|Esperar a que se resuelva|El relevo necesita contexto ahora
6|La ficha ficticia describe 12 puestos en planta. La oferta indica una plaza abierta. ¿Qué cantidad usarías para la oferta?|Una vacante|Es el dato de la oferta|Doce vacantes|Confunde planta con convocatoria|Once vacantes|La diferencia no mide vacantes
6|Buscas código 407 grado 04. ¿Qué ficha de la misma entidad coincide?|407 · 04|Ambos campos coinciden|407 · 02|Cambia el grado|470 · 04|Cambia el código
6|El ejercicio exige la última modificación aplicable a la entidad A. ¿Qué texto eliges?|Modificación vigente de A|Coinciden ámbito y versión|Versión de A sustituida|Ya fue reemplazada|Última reforma de B|Es otra entidad
6|Una lista de tareas dice «apoyar inventarios». No aparece una guía de pruebas. ¿Cómo rotulas tu práctica?|Ejercicio basado en funciones|Identifica su origen|Eje oficial confirmado|Falta la guía que lo confirme|Pregunta oficial liberada|No existe evidencia de publicación
6|El aviso ficticio solo amplía inscripciones. ¿Qué fecha puedes actualizar con ese texto?|Fin de inscripciones|Es el alcance del aviso|Aplicación de pruebas|Es otra etapa|Publicación de resultados|El texto no la regula
7|Caso 0187. El soporte trae dos anexos y el oficio anuncia tres. ¿Qué ajustas para que coincidan?|Cambiar la relación a dos tras cotejar|Refleja el soporte real|Adjuntar una copia para sumar tres|Duplicar no corrige el listado|Dejar tres y enviar dos|El receptor esperará otro
7|El modelo local usa circular para instrucciones colectivas y oficio para respuesta individual. Diez sedes reciben la misma directriz. ¿Qué usas?|Circular|Hay una instrucción común|Oficio de respuesta|No hay petición individual|Acta de reunión|No se documenta sesión
7|El comité pide constancia de asistentes, decisiones y compromisos de su sesión. ¿Qué formato recoge esos acuerdos?|Acta|Documenta lo sucedido en sesión|Circular|Difunde instrucciones|Solicitud|Inicia una petición
7|La dirección pide resultados mensuales, análisis y recomendaciones. ¿Qué pieza reúne esos elementos?|Informe de gestión|Permite explicar resultados|Constancia de recepción|Solo acredita recibo|Invitación|Convoca antes de la actividad
7|Transcripción literal del ID AB-0040. ¿Qué texto conserva todos los caracteres?|AB-0040|Respeta ceros y separador|AB-040|Falta un cero|AB0040|Falta el guion
7|El soporte cambió de destinatario de Caja a Compras. La plantilla aún saluda a Caja. ¿Qué revisas antes de despachar?|Encabezado, saludo y dirección de Compras|Alinea todas las referencias|Solo el asunto|El saludo sigue mal|Solo el sobre externo|El documento conserva el error
7|El acta indica sesión del 3 y firma del 5. El índice pide fecha de sesión. ¿Qué transcribes?|Día 3|Es la celebración de la reunión|Día 5|Es la suscripción|Del 3 al 5|No consta sesión continua
7|El asunto debe incluir acción e ID sin identificación personal. ¿Cuál cumple?|Respuesta a solicitud 0210|Contiene acción y referencia|Solicitud 0210|Falta la acción de respuesta|Respuesta con cédula del titular|Incluye un dato excluido
8|Hoja 0187. Quieres ordenar por fecha sin separar cada ID de su estado. ¿Qué seleccionas?|Tabla completa y clave fecha|Cada fila viaja unida|Solo la columna fecha|Las fechas cambiarían de caso|Solo ID y fecha|El estado quedaría fijo
8|El tablero debe mostrar pendientes conservando cerrados en la base. ¿Qué operación aplicas?|Filtro por estado pendiente|Conserva filas sin mostrarlas|Eliminar cerrados|Pierdes histórico|Ordenar por fecha|Los cerrados siguen visibles
8|Archivo solo debe consultar la hoja. ¿Qué permiso mínimo asignas?|Lectura|Permite revisar sin modificar|Edición|Habilita cambios innecesarios|Administración|Permite gestionar permisos
8|Una fila por ID. Ves 0187 dos veces con estados distintos. ¿Qué control aplicas antes de consolidar?|Cotejar ambos con el historial|Permite resolver la contradicción|Borrar el primer registro visible|El orden no indica vigencia|Sumar ambos como trámites|Duplicarías la cuenta
8|El informe público del caso pide totales por área sin datos individuales. ¿Qué exportas?|Recuento por dependencia|Cumple el nivel agregado|Listado con teléfonos|Expone datos innecesarios|Hoja original con nombres ocultos|Los datos siguen en el archivo
8|Los ID deben conservar cuatro posiciones al importar. 0012 se vuelve 12. ¿Qué tratamiento previene la pérdida?|Importar la columna como texto|Preserva los caracteres iniciales|Convertir a entero|Descarta ceros iniciales|Ordenar de menor a mayor|El orden no cambia el formato
8|Se buscan casos de Caja que sigan abiertos. ¿Cómo combinas ambos filtros?|Caja Y abierto|Exige las dos condiciones|Caja O abierto|Incluye abiertos de otras áreas|Caja Y cerrado|Excluye la cola requerida
9|Jornada 0187. Hay 24 asistentes y se requieren dos hojas por persona. Hay 40 hojas. ¿Qué falta?|8 hojas|48 necesarias menos 40|4 hojas|Cuatro son las personas sin kit|24 hojas|Es el número de asistentes
9|Cierran el salón A. El plan pide sede con 30 cupos y acceso sin escalones. ¿Cuál confirmas?|B, 32 cupos y rampa accesible|Cumple ambas condiciones|C, 40 cupos y solo escaleras|Falla el acceso|D, 28 cupos a nivel|Faltan dos lugares
9|Solo entran personas en lista o validadas por coordinación. Llega alguien sin registro. ¿Qué haces?|Solicitar validación antes del ingreso|Aplica la excepción prevista|Aceptar con aval de un asistente|No es coordinación|Negar sin consultar|Omite la opción de validación
9|El préstamo exige vale firmado antes del retiro. Hay autorización verbal. ¿Qué gestionas?|Formalizar el vale antes de entregar|Deja constancia previa|Firmar al devolver|Queda un retiro sin soporte|Anotar solo la hora|Falta la firma
9|La jornada inicia a las 9. Montar toma 25 minutos y probar después toma 10. ¿Último inicio posible?|8:25|Necesitas 35 minutos seguidos|8:35|Omites la prueba|8:15|Sirve, pero no es el último inicio
9|El salón cambió. El plan exige notificar y señalizar el lugar anterior. Se envió el aviso. ¿Qué falta?|Poner orientación en el sitio previo|Ayuda a quienes no vieron el aviso|Repetir el mismo mensaje|Falta señalización|Cerrar la sede nueva|Impediría la jornada
9|Hay 4 paquetes sellados de 6 y 3 unidades sueltas. Se entregan 25 unidades. ¿Qué queda?|2 unidades|27 menos 25|3 unidades|Se usó una suelta|Un paquete|Quedan menos de seis
9|Material prestado debe regresar completo. Vuelven 9 de 10 piezas. ¿Qué deja visible la incidencia?|Registrar 9 y una pendiente|Distingue recibido de adeudado|Cerrar por 10|Oculta el faltante|Registrar cero devueltas|Desconoce la devolución parcial
10|En PHVA aún no inicia la jornada. Se define meta y responsable. ¿Qué fase es?|Planear|Se fijan objetivos y recursos|Hacer|Todavía no se ejecuta|Verificar|No hay resultados
10|Se instala la señalización prevista en el plan piloto. ¿Qué fase se está ejecutando?|Hacer|Se realiza la actividad prevista|Planear|El diseño ya está definido|Verificar|No se mide el efecto
10|Comparas atención real con meta antes de decidir ajustes. ¿Qué fase identificas?|Verificar|Se evalúa el desempeño|Actuar|El ajuste aún no ocurrió|Hacer el montaje|La instalación no es una medición
10|Tras detectar filas por registro doble se elimina el paso repetido como mejora. ¿Qué fase cierra el ciclo?|Actuar|Se corrige a partir de evidencia|Verificar|La medición ya terminó|Planear la primera jornada|La jornada ya ocurrió
10|Se atendieron a tiempo 18 de 24 solicitudes. La meta era 80 %. ¿Qué concluyes?|75 %, faltan 5 puntos|18 dividido por 24 es 0,75|80 %, se alcanzó|Se confunde meta con resultado|25 %, faltan 55 puntos|Es la proporción tardía
10|Indicador del caso, entregas completas sobre entregas realizadas. De 50 previstas se hicieron 40 y 36 fueron completas. ¿Qué calculas?|36 sobre 40|El denominador son las realizadas|36 sobre 50|Incluye entregas no realizadas|40 sobre 50|Mide ejecución del plan
10|Dos sedes usan minutos y horas para tiempos de espera. ¿Qué permite comparar promedios de la misma semana?|Convertir a una unidad común|Permite interpretar ambas escalas|Comparar los números sin unidad|Una hora parecería menor que dos minutos|Sumar cantidades de usuarios|Mide volumen y no espera`;
import u0 from "./academy/unit0.ts"
import u1 from "./academy/unit1.ts"
import u2 from "./academy/unit2.ts"
import u3 from "./academy/unit3.ts"
import u4 from "./academy/unit4.ts"
import u5 from "./academy/unit5.ts"
import u6 from "./academy/unit6.ts"
import u7 from "./academy/unit7.ts"
import u8 from "./academy/unit8.ts"
import u9 from "./academy/unit9.ts"
import u10 from "./academy/unit10.ts"
const batches=[u0,u1,u2,u3,u4,u5,u6,u7,u8,u9,u10]
const reserved=new Set<number>()
let nextId=60
for(const [unit,batch] of batches.entries()){
const size=batch.split('\n').length
for(let i=0;i<(unit<7?3:5);i++)reserved.add(nextId+size-1-i)
nextId+=size
}
const schema = z.tuple([
  z.coerce.number().int().min(0).max(10),
  ...Array.from({ length: 7 }, () => z.string().min(1)),
]);
export const bank = [rows,...batches].join("\n").split("\n").map((line, id) => {
  const [u, ...parts] = line.split("|");
  schema.parse([u, ...parts]);
  if (parts.length !== 7) throw Error(line);
  const unit = +u,
    route = unit < 7 ? 2 : unit < 9 ? 0 : 1;
  const [task, ...a] = parts;
  const options = [0, 1, 2].map((i) => ({
    label: a[2 * i],
    why: a[2 * i + 1],
    ok: i === 0,
  }));
  const level=reserved.has(id)||/promedio|proporción|intervalo|porcentual|antes y después|simultáne|discrepancia|ambigüedad|criterios|dependencia|denominador/i.test(task)?3:/\d|primero|procedimiento|contrasta|antes de|regla|comprobar|verificar/i.test(task)?2:1;
  return {
    id,
    unit,
    route,
    task,
    options,
    level,
    version: 1,
    review: date,
    family: "R" + id,
    transfer: reserved.has(id) || [4, 8, 12, 16, 20, 24, 29, 37, 44, 52, 59].includes(id),
    source: id<=4 ? 0 : -1,
  };
});
export const dossiers5 = new Set<number>()
export const allowed = (id:number,job:number) => !!bank[id] && (bank[id].route===2 || bank[id].route===(job===2?0:job))
export const pool = (job: number) =>
  bank.filter((q) => !dossiers5.has(q.id) && allowed(q.id,job));
export function select(ids: number[], n: number, seen: number[] = []) {
  let out: number[] = [];
  const last = new Map(seen.map((id,i)=>[id,i]))
  const families = new Set(seen.map(id=>bank[id]?.family))
  ids = [...new Set(ids)]
  for(let i=ids.length-1;i>0;--i){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  ids.sort((a,b)=>(last.get(a)??-1)-(last.get(b)??-1))
  while (ids.length && out.length < n) {
    const group = [...new Set(ids.map((i) => bank[i].unit))].sort(
      () => Math.random() - 0.5,
    );
    for (const u of group) {
      const choices = ids.filter((i) => bank[i].unit === u);
      const pick = choices.find(i=>!families.has(bank[i].family)) ?? choices[0];
      families.add(bank[pick].family)
      out.push(pick);
      ids = ids.filter((i) => i !== pick);
      if (out.length === n) break;
    }
  }
  return out;
}
export const grade = (id: number, i: number) => !!bank[id].options[i]?.ok;
export const left = (end: number, now: number) =>
  Math.max(0, Math.ceil((end - now) / 1000));
export const delay = (streak: number) =>
  [1, 3, 7, 14][Math.min(3, Math.max(streak - 1, 0))] * 86400000;
