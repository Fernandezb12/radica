import { deep as original } from "./deep.ts";
const notes = [
  "El libro va en 0418. A las 09:02 llega un oficio con plano. A las 09:04 entra un correo con la misma referencia, sin plano y con una dirección corregida. La guía del caso exige registrar cada entrada, vincular las relacionadas y validar las correcciones antes de sustituir datos.",
  "Al 30 de junio de 2026, la tabla del ejercicio exige dos años desde el cierre en gestión y después cinco en central desde el traslado. A cerró el 20/06/2024. B se abrió en 2023 y sigue activo. C cerró el 01/07/2024. Solo se trasladan expedientes cotejados con inventario firmado.",
  "Saldo de 48 sobres. Entran 3 cajas de 12. Se registran salidas de 29 y 16. El conteo arroja 37 útiles y 2 húmedos sin baja autorizada. Mañana se necesitarán 54 útiles. Hay una devolución anunciada de 6, aún sin recibir. Se compra por cajas completas y se planifica con existencias verificadas.",
  "Salida a las 14:00. Trayecto a A de 18 minutos y de A a B de 12. En A se necesitan 6 minutos para completar la entrega antes o a las 14:25. En B basta llegar a más tardar a las 14:45. Solo recibe el titular. Si está ausente se documenta la visita y se devuelve el sobre al origen.",
  "A las 11:30 hay una persona esperando orientación y una respuesta lista para firma que debe enviarse antes o a las 11:45. Firmar tarda cuatro minutos y el supervisor se retira a las 11:35. Registrar y enviar toma siete minutos adicionales. Otra persona puede orientar. El relevo exige responsable, plazo y evidencia.",
];
const rows = [
  "¿Qué secuencia permite reconstruir ambos ingresos?|0419 físico y 0420 electrónico, vinculados|Conserva orden, canal y diferencia de contenido.|0419 único con el correo como anexo|Se pierde el registro independiente del segundo ingreso.|0419 electrónico y 0420 físico, vinculados|Invierte el orden real de recepción.",
  "¿Qué datos anotas para que el área pueda validar la corrección?|Canal, hora, referencia y diferencias de dirección y anexos|Permite contrastar las dos versiones y su procedencia.|Hora, referencia común y dirección más reciente|La última dirección está pendiente de validación y falta el plano en ese canal.|Canal, hora y plano común a ambas entradas|Solo uno de los soportes incluye el plano.",
  "El área necesita hoy el plano y una dirección fiable. ¿Qué remites?|Ambos registros vinculados con aviso de verificación pendiente|El plano queda disponible sin presentar la corrección como verificada.|Un consolidado con el plano y la dirección del correo|Oculta que la dirección aún requiere validación.|El primer registro hasta verificar el segundo|El área perdería la alerta de corrección.",
  "¿Qué expedientes cumplen el plazo temporal en el corte?|Solo A|C cumple al día siguiente y B sigue abierto.|A y C|Se necesitan dos años completos desde cada cierre.|A y B|La apertura de B no inicia el plazo.",
  "Si A se transfiere el 15/07/2026, ¿cuándo cumple su plazo en central?|15/07/2031|Se suman cinco años al traslado efectivo.|20/06/2031|Parte del aniversario de cierre y desconoce el traslado real.|30/06/2031|Usa el corte de inventario como fecha de traslado.",
  "El 1 de julio, C está completo y A tiene un folio menos que su inventario. ¿Qué lote firmas?|C tras cotejarlo, dejando A en aclaración|C ya cumple el plazo y A requiere conciliar el folio.|A por antigüedad, con ajuste posterior|El plazo temporal no sustituye el cotejo.|Ninguno hasta el próximo corte anual|La regla no exige esperar otro año para C.",
  "¿Qué saldo concilias antes de tramitar las bajas?|39 en custodia y 37 disponibles|48 + 36 − 29 − 16 = 39. Dos están húmedos.|37 en custodia y 37 disponibles|Da de baja dos sobres sin autorización.|45 en custodia y 43 disponibles|Incluye una devolución aún sin recibir.",
  "¿Qué pedido mínimo puedes justificar hoy?|Dos cajas, con siete útiles de margen|Faltan 17. Dos cajas suman 24 y dejan 61 útiles.|Una caja, con uno de margen|Depende de una devolución que no se ha verificado.|Dos cajas, con nueve de margen|Incluye los húmedos entre los útiles.",
  "Antes de emitir la orden llegan los seis sobres útiles y se verifica la entrada. ¿Qué cambia?|Una caja basta y queda uno de margen|37 + 6 + 12 = 55 disponibles.|Una caja basta y quedan tres de margen|Los dos húmedos siguen sin estar disponibles.|Dos cajas siguen siendo el mínimo|La entrada verificada ya reduce la necesidad a once.",
  "Con salida puntual, ¿qué margen queda en cada sede?|Un minuto en A y nueve en B|La entrega termina a las 14:24 y se llega a B a las 14:36.|Siete en A y nueve en B|En A cuenta terminar la atención, no llegar.|Uno en A y quince en B|No incluye los seis minutos de entrega en A.",
  "Si sales tres minutos tarde y mantienes la ruta, ¿qué debes reportar?|En A terminarías dos minutos tarde. B conserva seis de margen|Se completa A a las 14:27 y se llega a B a las 14:39.|Ambas sedes conservan margen porque llegas a A a las 14:21|La condición de A exige finalizar dentro del plazo.|A pierde tres minutos y B pierde doce frente a sus límites|Confunde el retraso de salida y la duración del tramo con los márgenes.",
  "Llegas a B a las 14:40. El titular vuelve a las 14:50. ¿Cómo cierras la ruta?|Registra la visita sin entrega y devuelve el sobre|La visita puntual y la recepción por el titular son hechos distintos.|Deja el sobre con un delegado y solicita ratificación|La ratificación posterior no autoriza al delegado.|Registra entrega a las 14:40 y recoge la firma a las 14:50|La hora declarada no reflejaría la recepción.",
  "¿Qué distribución conserva los dos servicios?|Delegar orientación e iniciar la firma ahora|La firma termina a las 11:34 y el envío a las 11:41.|Orientar dos minutos y luego iniciar la firma|El supervisor se retiraría un minuto antes de terminar.|Registrar el envío mientras el supervisor revisa y firmar después|El registro requiere la firma previa.",
  "¿Cuál es el último inicio viable de la firma y qué margen queda al enviar?|11:31 y tres minutos|Termina a las 11:35 y el envío concluye a las 11:42.|11:34 y cero minutos|El supervisor no estará hasta las 11:38.|11:30 y cuatro minutos|Es viable, pero todavía se puede iniciar un minuto después.",
  "La firma acabó a las 11:35. El sistema estará caído cuatro minutos. ¿Qué relevo corresponde?|Escalar ahora el riesgo y registrar responsable, plazo y constancia de contingencia|Reanudar a las 11:39 implica terminar a las 11:46. Hay que gestionar el riesgo antes del vencimiento.|Esperar al reinicio y registrar el envío como puntual|La caída consume un minuto más que el margen disponible.|Registrar el trámite como enviado al obtener la firma|La autorización no demuestra el envío.",
];
export const revised = rows.map((line, index) => {
  const base = original[index],
    [task, ...values] = line.split("|");
  return {
    ...base,
    task,
    doc: { ...base.doc, note: notes[Math.floor(index / 3)] },
    options: [0, 1, 2].map((i) => ({
      label: values[i * 2],
      why: values[i * 2 + 1],
      ok: i === 0,
    })),
  };
});
export const editionCases = (edition?: number) =>
  (edition??0)>=42 ? revised : original;
export const difficulty = (id: number, level: number) =>
  id >= 300 && id < 315
    ? id % 3 === 0
      ? "Avanzada"
      : "Experta"
    : ["Básica", "Intermedia", "Avanzada","Experta"][level - 1];
