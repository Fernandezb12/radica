import type { Item5 } from "./item5";

// Archivo editorial ordenado. Catorce expedientes compartidos entre cargos.
// El supuesto de cada ejercicio aporta sus reglas operativas ficticias.
export const operacion5: Item5[] = [];
const levels = ["", "Reconocer", "Relacionar", "Aplicar", "Integrar"];
function decision(
  unit: number,
  title: string,
  note: string,
  row: string,
  ref?: string,
) {
  const [code, skill, steps, task, ...pairs] = row.split("|");
  const level = Number(code);
  if (!levels[level] || pairs.length !== 6 || pairs.some((x) => !x))
    throw new Error(title + " · " + skill);
  const options = [0, 1, 2].map((i) => ({
    label: pairs[i * 2],
    why: pairs[i * 2 + 1] + ".",
    ok: i === 0,
  }));
  const reason =
    levels[level] +
    " los criterios de " +
    skill.toLowerCase() +
    " para " +
    steps +
    ".";
  const tip = steps.charAt(0).toUpperCase() + steps.slice(1) + ".";
  operacion5.push({
    title,
    note,
    task,
    options,
    level,
    unit,
    skill,
    reason,
    family: "Operación · " + title,
    tip,
    ...(ref ? { ref } : {}),
  });
}
function file(
  unit: number,
  title: string,
  note: string,
  rows: string,
  source?: string,
) {
  const lines = rows.trim().split("\n");
  if (lines.length !== 3) throw new Error(title);
  lines.forEach((row, i) =>
    decision(unit, title, note, row, source && source + "-" + (i + 1)),
  );
}
file(
  3,
  "Corte entre bodegas",
  "A las 08:00 la bodega Norte tiene 90 cajas y Sur 35. A las 08:40 Norte despacha 18 a Sur. Sur confirma la recepción a las 09:25, salvo dos que siguen en tránsito. A las 09:10 Sur entrega seis a un usuario. Se cuenta en origen hasta despachar y en destino solo desde el recibido. El consolidado institucional incluye tránsito, una vez.",
  `
4|Ajuste por traslado|filtrar movimientos por hora y separar origen, destino y tránsito|¿Cómo se distribuyen las cajas a las 09:15, en orden Norte, Sur y tránsito?|72, 29 y 18|Norte ya restó 18, Sur despachó seis y aún no ha recibido ninguna de las 18|72, 47 y 0|Anticipa el recibido completo de Sur|72, 45 y 2|Usa el reporte de las 09:25 en un corte anterior
3|Saldo consolidado|distinguir entrega externa de movimiento entre bodegas y conservar lo que viaja|¿Qué total institucional corresponde a las 09:30?|119 cajas|90 + 35 − 6 = 119. El traslado no modifica el total|117 cajas|Descuenta dos en tránsito que siguen siendo institucionales|135 cajas|Añade las 16 recibidas a existencias que ya incluyen el origen
4|Reserva territorial|calcular saldo recibido, descontar compromisos y evitar disponer de material en tránsito|A las 09:30 Sur debe conservar 20 cajas y ya comprometió otras ocho aún sin entregar. ¿Qué máximo adicional puede aceptar para retiro inmediato?|17 cajas|35 − 6 + 16 = 45 en Sur. Se apartan 20 y ocho. Quedan 17|19 cajas|Da por recibidas las dos rezagadas|25 cajas|Respeta el mínimo, pero desconoce el compromiso previo
`,
);
file(
  3,
  "Equipos con número de serie",
  "La lista de activos asignados incluye T01 a T06. En la mesa se leen T01, T02, T02, T05 y T07. Existe préstamo vigente de T03 con acta y remisión a mantenimiento de T04. No hay otro soporte. Se investiga por separado cada ausencia, cada lectura extraña y cada lectura repetida. Un equipo con soporte externo se considera ubicado, aunque no esté en mesa.",
  `
3|Identificación física|contar series diferentes y aislar la lectura que no pertenece al listado|¿Qué cantidad de equipos distintos leídos está en la lista de activos asignados?|Tres|Coinciden T01, T02 y T05. La repetición de T02 no añade equipo|Cuatro|Incluye también T07 entre los asignados|Cinco|Cuenta lecturas sin revisar números de serie
4|Conciliación por activo|cruzar el listado con lecturas, admitir custodias externas y evitar compensar series|¿Qué ausencia asignada queda sin explicar y qué presencia es ajena a la lista?|Falta T06 y aparece T07|T03 y T04 tienen soporte. La presencia de T07 no sustituye la búsqueda de T06|Faltan T03 y T06 y aparece T07|Ignora el préstamo respaldado de T03|No hay faltante y sobra una lectura de T02|Iguala cantidades sin emparejar series individuales
3|Tratamiento de duplicados|mantener la evidencia inicial y verificar una anomalía antes de modificar la relación|¿Cómo aclaras por qué figura T02 dos veces?|Releer etiquetas y cotejar los dos apuntes con los equipos|Permite distinguir una segunda lectura de una etiqueta duplicada|Cambiar el segundo registro al código ausente|La ausencia no prueba que el equipo leído fuera otro|Sumar un activo adicional a la ficha T02|Una lectura repetida no acredita dos bienes distintos
`,
);
file(
  3,
  "Lotes con fecha de uso",
  "El 12 de mayo hay 9 unidades del lote A utilizables hasta el 13 inclusive, 12 de B hasta el 15 y 8 de C hasta el 20. Cuatro unidades de B están bloqueadas por revisión. Se atiende primero la fecha de uso más próxima que sea válida el día de consumo. Hoy se planea entregar material para usar el día 14. El lote C tiene tres unidades previamente reservadas para otra área.",
  `
4|Vigencia al consumo|comparar la fecha de uso con el destino, descontar bloqueos y seleccionar por vencimiento|¿De dónde salen once unidades para el día 14?|Ocho de B y tres de C|A no sirve el 14. B ofrece ocho libres y C admite completar tres sin tocar su reserva|Nueve de A y dos de B|El lote A aún es válido hoy, pero no lo será el día de uso|Once de B|Solo hay ocho fuera de revisión
4|Liberación parcial|recalcular disponibilidad con un cambio de estado y un cambio de fecha previstos|Si antes de entregar se liberan dos de las cuatro bloqueadas y el uso se adelanta al 13, ¿cuál es el máximo libre entre todos los lotes?|24 unidades|El 13 sirven las 9 de A, 10 de B y 5 de C. Persisten dos bloqueos y tres reservas|27 unidades|Incluye las tres de C ya separadas|15 unidades|Mantiene fuera a A pese al adelanto al día 13
3|Caducidad y reservas|contrastar fecha de consumo y compromiso vigente con la ficha del único lote aplicable|Sin ejecutar la entrega prevista, llega una solicitud para el día 16. ¿Cuánto puedes garantizar para ese uso con los lotes actuales?|Cinco unidades|Solo C mantiene fecha válida y quedan cinco sin reservar|Ocho unidades|Usaría también la reserva de C|Trece unidades|Incluye el saldo de B cuya validez termina el 15
`,
);
file(
  3,
  "Vales cruzados",
  "En estante hay 64 carpetas. El vale R reserva 18 y S reserva 12. El vale T solicita 15 pero no ha sido autorizado. Se entregan nueve de R y se liberan cinco de S sin entregar. Una entrega parcial reduce tanto el físico como el compromiso por la cantidad servida. Una liberación solo reduce el compromiso. Los pedidos sin autorización no se apartan.",
  `
4|Liberación de saldos|actualizar físico y compromisos por separado, ignorar el trámite no autorizado y calcular lo libre|¿Cuántas carpetas puedes comprometer adicionalmente al final?|39|Quedan 55 en el estante y siguen reservadas nueve de R y siete de S. La diferencia es 39|30|Descuenta las nueve entregadas también del disponible inicial sin liberar su compromiso|24|Aparta las quince de T antes de recibir autorización
3|Movimiento sin salida|distinguir el efecto de anular una parte de un vale del efecto de despachar|¿Qué anotas por las cinco liberadas de S?|Menos cinco comprometidas, sin cambio físico|Siguen en estante y vuelve a permitirse su asignación|Más cinco físicas y menos cinco comprometidas|No hubo devolución de material|Menos cinco físicas y menos cinco comprometidas|Eso correspondería a una entrega efectiva
3|Seguimiento de pedidos|restar lo servido y lo cancelado en cada vale autorizado|¿Qué cantidades quedan por atender en R y S respectivamente?|Nueve y siete|18 − 9 = 9 y 12 − 5 = 7|Nueve y doce|Conserva la parte liberada del segundo vale|Dieciocho y siete|Mantiene también las nueve ya servidas del primero
`,
);

file(
  3,
  "Resmas y hojas sueltas",
  "Una caja trae cinco resmas y una resma trae 500 hojas. El almacén registra dos cajas cerradas, tres resmas sueltas y 240 hojas. Se retiran 1.260 hojas, usando antes las sueltas y luego resmas sueltas. Al cierre se devuelve una resma completa y se aíslan 80 hojas del paquete abierto por tener manchas. Las aisladas siguen en existencia y no se entregan.",
  `
4|Conversión de presentaciones|convertir todo a hojas, ajustar devoluciones y excluir solo las piezas inutilizables|¿Qué saldo de hojas utilizables queda?|5.900|5.000 + 1.500 + 240 − 1.260 + 500 − 80 = 5.900|5.980|Es el saldo físico, con las hojas manchadas|5.400|Falta la resma completa devuelta
3|Fraccionamiento de insumos|cubrir el retiro con material suelto y abrir solo los paquetes indispensables|¿Cuántas resmas hay que abrir para atender el retiro inicial?|Tres|Tras usar 240 faltan 1.020. Dos resmas aportan mil y aún se necesitan veinte hojas|Dos|El faltante supera por veinte el contenido de dos|Cuatro|Las tres resmas sueltas ya aportan más de lo necesario
4|Reposición en múltiplos|reconstruir saldo apto, proyectar otra salida y redondear a cajas cerradas|Mañana saldrán otras 1.500 hojas aptas y se exige conservar 7.000 aptas después. ¿Qué compra mínima en cajas completas sugieres?|Dos cajas y quedarían 9.400 aptas|Antes de comprar quedarían 4.400. Faltan 2.600 y una caja solo aporta 2.500|Una caja y quedarían 6.900 aptas|Es el saldo de una caja pero falta un centenar para la meta|Dos cajas y quedarían 9.480 aptas|El conteo incluye ochenta hojas aisladas
`,
);
file(
  3,
  "Entrega del proveedor",
  "La orden exige 32 archivadores de tamaño carta y 18 de oficio. El proveedor trae 30 de carta y 20 de oficio. Dos de carta están dañados. Solo se firma recibido conforme por piezas en buen estado hasta lo pedido en cada referencia. Los excesos y daños quedan en zona de novedades para devolución. Las referencias no son intercambiables.",
  `
4|Recepción por referencia|aplicar el tope de cada renglón, descontar el daño y separar cantidades en observación|¿Por cuántas piezas se firma conformidad y cuántas quedan en novedades?|46 conformes y cuatro en novedades|Son aptas 28 de carta y se admiten 18 de oficio. Se apartan dos dañadas y dos excedentes|48 conformes y dos en novedades|Admite los excedentes de oficio porque el total de la orden coincide|50 conformes y ninguna en novedades|Ignora tanto daños como límites por referencia
3|Saldo por recibir|contrastar la demanda de cada referencia con lo admitido sin compensar sobrantes|¿Qué entrega debe completar el proveedor para cerrar la orden original?|Cuatro de carta|Entre las dos faltantes físicas y las dos dañadas quedan cuatro de carta pendientes|Dos de carta|Repone solo el faltante de cantidad y no los daños|Dos de carta y dos de oficio|Las dieciocho de oficio requeridas ya pueden aceptarse
3|Soporte de novedad|identificar las dos razones de devolución y mantener cada una asociada a su referencia|¿Qué descripción permite preparar la devolución sin confundir sus motivos?|Dos de carta por daño y dos de oficio por exceso|Separa defecto de estado y diferencia con lo pedido|Cuatro unidades de oficio por exceso|Solo dos de oficio superan lo pedido|Dos de cada tamaño por daño de transporte|No se reportó daño en las de oficio ni consta la causa del deterioro
`,
);
file(
  3,
  "Consumo durante la espera",
  "Al inicio del lunes quedan 55 unidades libres. El consumo previsto es de nueve por día de apertura, de lunes a viernes. El miércoles no se abre. Se confirma entrega de doce al inicio del jueves. Una oferta adicional de diez no está confirmada. El mínimo al terminar cada día es 25. Se puede pedir refuerzo en múltiplos de ocho para recibir el viernes al iniciar.",
  `
3|Días de operación|identificar jornadas abiertas y contar solo el consumo anterior a una llegada|¿Qué saldo habrá justo antes de recibir el jueves?|37 unidades|Hay dos consumos de nueve, lunes y martes. El miércoles se conserva el saldo|28 unidades|Descuenta consumo pese al cierre del miércoles|49 unidades|Incorpora la entrega antes de que se reciba
4|Compra preventiva|sumar consumos efectivos, distinguir entregas confirmadas y redondear solo el faltante positivo|Con el plan original, ¿qué refuerzo mínimo necesitas para respetar el saldo al terminar el viernes?|Ninguno, quedarían 31|55 + 12 − 4 × 9 = 31. Antes de la entrega el saldo tampoco baja de 25|Ocho, quedarían 30|Cuenta cinco jornadas de consumo a pesar del cierre|Ninguno, quedarían 41|Incorpora la oferta aún no confirmada
4|Contingencia de abastecimiento|simular el aplazamiento, revisar el mínimo antes del refuerzo y hallar el primer múltiplo viable|Si la entrega confirmada se retrasa hasta la semana siguiente, ¿qué refuerzo mínimo del viernes conserva el mínimo diario?|Ocho, cerrarías con 27|Al terminar el jueves hay 28. Sin refuerzo se llegaría a 19. Faltan seis y se piden ocho|Ninguno, cerrarías con 29|Cuenta la oferta sin confirmar para resolver el aplazamiento|Dieciséis, cerrarías con 35|Es viable pero con un solo múltiplo de ocho ya se cumple
`,
);

file(
  4,
  "Ruta con ventanillas",
  "Una persona sale del depósito a las 08:10 para entregar dos sobres y regresar. Del depósito a A hay diez minutos y a B hay quince. Entre A y B hay seis. Los tiempos valen en ambos sentidos. A recibe desde las 08:30 hasta las 08:45. B recibe desde las 08:15 hasta las 08:32. Cada entrega tarda cuatro minutos y debe terminar dentro de la franja.",
  `
4|Orden de recorrido|probar ambos órdenes, incluir esperas y comprobar el fin de las entregas|¿Qué itinerario completa ambas diligencias y a qué hora se vuelve?|B, luego A y regreso a las 08:49|B recibe de 08:25 a 08:29 y A de 08:35 a 08:39. Se vuelve en diez minutos|A, luego B y regreso a las 08:59|A no abre hasta las 08:30. Al llegar a B a las 08:40 ya cerró|B, luego A y regreso a las 08:45|Omite cuatro minutos de atención en el circuito
3|Hora límite de partida|restar la duración del recibo y el viaje directo a la hora de cierre|En una diligencia exclusiva a B desde el depósito, ¿cuál es la última salida viable?|08:13|Se debe llegar a B a más tardar a las 08:28. El trayecto toma quince minutos|08:17|Permite llegar al cierre pero no terminar el trámite|08:10|Es una salida válida aunque aún hay tres minutos de margen
3|Registro de tiempos|separar llegada, espera y atención cuando el destino aún está cerrado|Si se viaja directamente a A a las 08:10, ¿qué espera previa y hora de finalización se registran allí?|Diez minutos y 08:34|Se llega a las 08:20, se espera hasta las 08:30 y se atiende cuatro minutos|Catorce minutos y 08:34|Incluye la atención dentro de la espera previa|Diez minutos y 08:30|La apertura permite empezar, no terminar la diligencia
`,
);
file(
  4,
  "Empalme de mensajería",
  "P entrega al relevo Q tres sobres cerrados numerados 31, 32 y 33 según la hoja de salida. Q comprueba físicamente 31, 33 y 34. El protocolo ficticio pide firmar juntos solo por las coincidencias con sello íntegro, retener las diferencias en el punto de empalme bajo custodia de P y avisar a control. Solo el 33 tiene el sello abierto. El destino del 34 coincide con el del 32.",
  `
4|Cadena de custodia|cruzar números, verificar integridad y asignar custodia de las excepciones|¿Por qué sobres puede firmar Q y cuáles retiene P físicamente?|Q firma por 31 y P guarda 33 y 34|El 33 figura en la hoja pero tiene sello abierto. El 34 no figura y el 32 no está presente|Q firma por 31 y 33 y P guarda 34|La coincidencia de número no reemplaza el sello íntegro|Q firma por 31 y 34 y P guarda 33|La igualdad de destino no autoriza sustituir el 32 por el 34
3|Clasificación de incidencias|comparar números registrados, números observados y estado del cierre|¿Qué aviso conserva las tres diferencias de forma independiente?|32 ausente, 33 abierto y 34 sin relación en hoja|Distingue falta de pieza, daño del cierre y pieza no anunciada|32 sustituido, 33 abierto y 34 autorizado|Se infiere una sustitución sin respaldo del control|32 ausente, 33 sin hoja y 34 abierto|Atribuye dos de las novedades a sobres equivocados
4|Corrección de manifiesto|aplicar una rectificación verificada sin extenderla a daños ajenos y ajustar la constancia|Control rectifica con soporte que donde decía 32 correspondía 34. ¿Qué procede ahora?|Firmar por 31 y 34 con referencia a la rectificación y retener 33|La corrección resuelve la diferencia de número, pero no restaura el cierre del 33|Firmar los tres con la hoja rectificada y anotar la apertura|La novedad de sello aún impide el empalme del 33|Firmar por 31 y 32 con el destino común y retener 33|Se conservaría un número que control ya corrigió
`,
);
file(
  4,
  "Acuse por dos canales",
  "Cada envío conserva sus dos acuses si los hay. La entrega se tiene por acreditada con el primer acuse válido del destinatario registrado. Un aviso automático solo prueba recepción técnica. E1 presenta aviso automático a las 08:02 y firma del destinatario a las 09:10. E2 tiene firma del destinatario a las 08:50 y confirmación del mismo a las 09:05. E3 tiene respuesta de un tercero a las 08:15.",
  `
4|Reconstrucción de la entrega|clasificar acuses, respetar el corte y deduplicar por envío|A las 09:00, ¿qué entrega puedes acreditar y con qué hora?|Solo E2 a las 08:50|E1 aún no cuenta con firma y E3 no trae respuesta del destinatario. La firma de E2 es previa al corte|E1 a las 08:02 y E2 a las 08:50|El aviso técnico de E1 no acredita entrega al destinatario|Solo E3 a las 08:15|El tercero no sustituye al destinatario y ya hay firma válida para E2
3|Evidencia secundaria|separar la marca que establece la entrega de los soportes que quedan en el historial|Al cierre, ¿cómo archivas la confirmación de E2 de las 09:05?|Como segundo soporte de la misma entrega|Se conserva sin sustituir la primera hora válida|Como una entrega independiente de E2|Repetir un acuse no crea otro envío|Como sustitución de la firma anterior|La regla conserva la primera acreditación válida
3|Gestión de pendientes|distinguir respuesta de un tercero de la acreditación exigida para cerrar|Para E3, ¿qué estado y gestión corresponden?|Pendiente de acuse válido, solicitarlo al destinatario registrado|Existe respuesta, pero procede de una persona distinta|Cerrado por respuesta manual, conservar el mensaje|El origen manual no demuestra que sea la persona autorizada|Sin eventos recibidos, repetir toda la ruta|Ya hay una respuesta que debe conservarse
`,
);
file(
  4,
  "Valija de mediodía",
  "La valija ordinaria parte a las 12:00 y exige que el registro de cada envío termine a más tardar a las 11:50. Registrar un sobre toma cuatro minutos. Una sola persona atiende por llegada, salvo que, al iniciar el siguiente registro, haya un urgente pendiente. No interrumpe una tarea iniciada. A llega a las 11:39, B a las 11:41 y C urgente a las 11:42. La mesa estaba libre.",
  `
4|Despacho con prioridad|simular atención sin interrupción, seleccionar por urgencia y aplicar el corte documental|¿Qué sobres alcanzan el corte de la valija?|A y C|A termina a las 11:43, C a las 11:47 y B a las 11:51. El último queda fuera del corte|A y B|Omite la prioridad que ya tiene C al terminar A|A, B y C|Los tres estarían antes de la partida pero uno supera el cierre de registro
3|Demora de atención|identificar tareas en curso y pendientes antes del inicio del sobre ordinario|¿Cuánto espera B hasta que se empieza a registrar?|Seis minutos|Llega a las 11:41 y se atiende al terminar C a las 11:47|Dos minutos|Solo cuenta el final de A y omite la prioridad de C|Diez minutos|Incluye el tiempo que demora el propio registro de B
4|Reprogramación de salida|reubicar la urgencia en la fila sin interrumpir registros y contrastar el nuevo fin con el corte|Si C llegara a las 11:44 en vez de a las 11:42, ¿qué ocurre con su trámite?|Termina a las 11:51 y queda fuera|B ya empezó a las 11:43. C espera hasta las 11:47 y termina un minuto tarde|Termina a las 11:48 y entra|Requeriría suspender un registro en curso|Termina a las 11:51 y entra|Usa la salida de la valija como si fuera el límite de registro
`,
);

file(
  4,
  "Destinos con autorización temporal",
  "El sobre azul requiere firma de la persona titular o de quien figure en la delegación vigente al finalizar la entrega. La persona titular está ausente. La delegación D vale de 14:00 a 14:20 y E de 14:25 a 15:00, incluidos los extremos. Recibir y firmar tarda seis minutos. Solo se puede comenzar cuando la delegación ya esté activa. El mensajero llega a las 14:16 y puede esperar en custodia hasta las 14:35.",
  `
4|Validez durante la entrega|comparar vigencias con el inicio y final del trámite sin exceder la espera autorizada|¿Cuál es la primera entrega válida posible?|Con E, de 14:25 a 14:31|A D le quedan cuatro minutos. E puede recibir desde las 14:25 y completar antes del límite|Con D, de 14:16 a 14:22|La delegación vence dos minutos antes de firmar|Con E, de 14:19 a 14:25|E todavía no puede iniciar la recepción a las 14:19
3|Prueba de delegación|vincular a la persona que firma con su autorización en el intervalo de la entrega|La constancia exige reconstruir la vigencia completa. ¿Qué datos deben acompañar a la referencia del sobre?|Persona firmante, delegación, inicio y fin|Permiten contrastar ambos extremos con la delegación específica|Nombre de la titular, llegada y salida del mensajero|No identifica quién firmó durante la ausencia|Persona firmante, delegación y hora de llegada al edificio|La llegada no ubica el inicio y fin de la recepción
3|Límite de custodia|comparar final posible de la firma con el límite particular del mensajero|Si E solo llega a las 14:30, ¿qué impide terminar con esa persona?|La custodia disponible se queda corta por un minuto|La firma terminaría a las 14:36 y el mensajero solo puede esperar hasta las 14:35|La delegación de E no está activa aún|Comienza a las 14:25, antes de esa llegada|La firma acabaría después de vencer E|E conserva la delegación hasta las 15:00
`,
);
file(
  4,
  "Consolidación por edificio",
  "Los sobres 51 y 52 van a la oficina Norte, 53 va a Sur en el mismo edificio y 54 a Oriente en otra sede. El ejercicio permite una sola visita por edificio, pero exige constancia por oficina y bolsa separada por oficina. Los sobres reservados requieren bolsa y constancia individuales que sustituyen para ellos las ordinarias. Solo el 52 es reservado.",
  `
4|Agrupación de ruta|distinguir edificios de oficinas y separar una pieza reservada sin duplicarla|¿Cuántas visitas mínimas, bolsas y constancias se prevén, en ese orden?|Dos, cuatro y cuatro|Dos edificios. Norte exige dos bolsas y dos soportes por la excepción del 52. Sur y Oriente requieren uno de cada tipo|Tres, tres y tres|Agrupa solo por oficina, sin considerar recorridos compartidos ni reserva|Dos, cinco y cinco|Añade un soporte extra sin que exista una quinta agrupación
3|Asociación documental|separar dos destinos de un mismo edificio y mantener aparte la pieza restringida|¿Qué piezas se incluyen en la constancia ordinaria de Norte?|Solo 51|El 52 tiene constancia individual. El 53 pertenece a otra oficina|51 y 52|La oficina común no elimina la excepción de reserva|51 y 53|La visita compartida no permite consolidar dos oficinas
4|Cambio de destinatario|actualizar un destino, conservar la excepción individual y retirar agrupaciones vacías|Antes de salir se redirige el 54 a Sur por instrucción válida. ¿Cómo cambia el mínimo de visitas y bolsas?|Una visita y tres bolsas|Solo queda un edificio. Sur agrupa 53 y 54. Norte conserva una bolsa ordinaria y una reservada|Una visita y dos bolsas|Combina los sobres ordinario y reservado de Norte|Dos visitas y tres bolsas|Mantiene un desplazamiento a Oriente aunque ya no se lleva nada allí
`,
);
file(
  4,
  "Segundo intento de entrega",
  "La ruta ficticia permite un segundo intento entre 30 y 60 minutos después de constatar ausencia, incluidos los extremos. Si hay rechazo expreso se devuelve sin reintentar. El mensajero anota ausencia en A a las 10:05, rechazo en B a las 10:18 y ausencia en C a las 10:27. Desde las 10:45 está junto a A. Viajar de A a C tarda 12 minutos. Cada nuevo intento dura cinco minutos y debe comenzar dentro de su ventana.",
  `
3|Tratamiento de devoluciones|diferenciar rechazo de ausencia y conservar la causa del retorno|¿Cómo cerrar la visita a B según la ruta?|Documentar el rechazo y devolver sin otra visita|El rechazo expreso activa la excepción al nuevo intento|Marcar ausencia y programar retorno a las 10:48|Hubo una manifestación expresa, no ausencia|Registrar aceptación por existir contacto|Hablar con quien rechaza no acredita que haya recibido
4|Compatibilidad de ventanas|calcular los topes de reintento, sumar parada y viaje y comprobar el inicio en ambos lugares|Si se atiende primero A y después C, ¿cuál es el último inicio válido en A que permite ambos intentos?|11:05|A admite hasta las 11:05. Tras cinco minutos y doce de viaje se llega a C a las 11:22, antes de su límite de 11:27|11:10|Da tiempo de llegar a C en el límite pero ya excede la ventana de A|11:00|Exige terminar el intento de A dentro de su ventana, aunque solo se exige empezar
3|Espera mínima de reintento|calcular la apertura desde la ausencia observada y restar la hora de llegada|Si otro mensajero autorizado llega a C a las 10:51, ¿cuánto debe esperar para iniciar el segundo intento?|Seis minutos|Desde las 10:27 se suman treinta minutos. Se puede intentar a las 10:57|Ningún minuto|Apenas han pasado 24 minutos desde la ausencia|Treinta minutos|La espera se mide desde la constancia anterior y no desde la nueva llegada
`,
);
