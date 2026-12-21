export const dossiers = [
  {
    title: "Recepción por dos canales",
    unit: 0,
    note: "El libro cierra en 0418. A las 09:02 llega una petición con plano. A las 09:04 llega correo con igual asunto y referencia, pero sin plano. El protocolo local exige contrastar el contenido antes de unificar y dejar rastro de ambos canales.",
  },
  {
    title: "Transferencia de actas",
    unit: 1,
    note: "Corte del ejercicio a 30 de junio de 2026. La TRD ficticia indica dos años en gestión desde el cierre y cinco en central. Lote A cerrado el 20 de junio de 2024, lote B abierto desde enero de 2023. El traslado exige inventario firmado y cotejo de folios.",
  },
  {
    title: "Suministros de dos sedes",
    unit: 3,
    note: "Saldo inicial de 48 sobres útiles. Ingreso de 3 cajas de 12. Salen 29 a la sede norte y 16 a la sur. Se cuentan 37 utilizables y dos húmedos sin baja autorizada. El puesto debe separar lo dañado, conciliar y solicitar por cajas enteras hasta disponer de 54 útiles.",
  },
  {
    title: "Mensajería con control de custodia",
    unit: 4,
    note: "La valija sale a las 14:00. La ruta tarda 18 minutos hasta A y otros 12 hasta B. A cierra 14:25 y B a las 14:45. La entrega en A dura 6 minutos. B exige receptor titular. Si está ausente, se vuelve a origen con constancia. El libro exige firma y hora real.",
  },
  {
    title: "Relevo de servicio",
    unit: 5,
    note: "Son las 11:30. Una persona espera orientación presencial. Una respuesta ya revisada vence a las 11:45 y requiere firma del supervisor, disponible hasta 11:35. Hay otra persona habilitada para orientar. El registro de relevo debe indicar responsable, plazo y evidencia.",
  },
];
const lines = [
  "¿Qué registro corresponde a la recepción física?|0419 a las 09:02|Sigue la última entrada y la hora efectiva.|0420 para dejar lugar al correo|Introduce una reserva.|0419 a las 09:04|Confunde dos momentos de ingreso.",
  "¿Qué indicio impide asumir que los soportes son idénticos?|El plano solo figura en la recepción física|Hay que verificar contenido y anexos.|La diferencia de dos minutos|No demuestra diferencias de contenido.|El medio de llegada|Dos canales pueden traer documentos idénticos.",
  "Una vez verificada la relación, ¿cómo facilitar la búsqueda?|Vincular referencias y conservar la evidencia de cada recepción|Se reconstruye el recorrido.|Eliminar la segunda constancia|Se pierde un canal.|Renombrar el correo como plano|El mensaje no contiene ese anexo.",
  "¿Qué lote cumple el plazo en gestión?|A únicamente|Su cierre supera dos años.|B únicamente|Su apertura no inicia el cómputo.|Ambos|B permanece abierto.",
  "¿Qué destino procede al superar el primer plazo?|Central, mediante transferencia primaria|Es la fase que sigue a gestión.|Histórico, por antigüedad|Aún no corresponde al histórico.|Eliminación tras dos años|La tabla exige otra fase.",
  "El cotejo arroja un folio menos que el inventario. ¿Qué haces?|Documentar y aclarar la diferencia antes de firmar|La firma debe respaldar una relación exacta.|Firmar y corregir después|Se avalaría una cifra incierta.|Agregar una hoja en blanco|Una hoja nueva no recupera el soporte.",
  "¿Cuál es el saldo antes de tramitar bajas?|39|48 + 36 − 29 − 16 = 39.|37|Es el conteo utilizable.|55|Falta descontar la entrega al sur.",
  "¿Cómo explicas la diferencia frente al material disponible?|Hay dos unidades en custodia sin uso inmediato|Separarlas permite conciliar las 39.|Se extraviaron dos sobres|Los dos húmedos están presentes.|Sobran dos sobres en el libro|El conteo físico total coincide.",
  "¿Qué pedido mínimo cubre el objetivo con lo utilizable?|Dos cajas, con siete útiles adicionales|37 + 24 = 61.|Una caja, con cinco adicionales|37 + 12 = 49.|Dos cajas, con nueve adicionales|Cuenta como útiles los dos dañados.",
  "¿Cuándo se llega a B si se completa la atención en A?|14:36|18 + 6 + 12 son 36 minutos.|14:30|Omite los seis minutos.|14:42|Duplica la atención.",
  "Si la salida se retrasa ocho minutos, ¿qué riesgo se identifica primero?|A ya estaría cerrado al llegar|La llegada sería 14:26.|B cerraría antes que A|B cierra veinte minutos después.|Ambas entregas quedan garantizadas|El margen de A es menor que el retraso.",
  "Un compañero del titular ofrece firmar en B. ¿Qué corresponde?|Registrar ausencia y devolver a origen|El protocolo limita quién recibe.|Entregar con firma de testigo|El testigo no sustituye al titular.|Anotar la hora prevista como entrega|No hubo entrega real.",
  "¿Cómo atender la prioridad sin dejar sola a la persona?|Coordinar orientación y gestionar la firma ya|Hay dos personas y una ventana de cinco minutos.|Esperar al vencimiento para pedir firma|El supervisor ya no estaría.|Enviar la respuesta sin firma|Falta un requisito.",
  "¿Qué plazo limita la obtención de la autorización?|11:35|Es el fin de disponibilidad del supervisor.|11:45|Es el vencimiento de la respuesta.|11:30|Es el instante de partida.",
  "¿Qué nota permite comprobar el relevo?|Apoyo confirma orientación antes de 11:45 en la planilla|Identifica responsable, momento y soporte.|El equipo resolverá pronto|No hay plazo ni evidencia.|Se deja la planilla en recepción|Faltan tarea y responsable.",
];
export const deep = lines.map((line, n) => {
  const [task, ...v] = line.split("|"),
    doc = dossiers[Math.floor(n / 3)];
  return {
    id: 300 + n,
    task,
    unit: doc.unit,
    doc,
    transfer: false,
    options: [0, 1, 2].map((i) => ({
      label: v[2 * i],
      why: v[2 * i + 1],
      ok: i === 0,
    })),
  };
});
