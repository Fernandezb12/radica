import type { Item5 } from "./item5.ts";

// Simulaciones de flujos internos, sin atribuir estos acuerdos de trabajo a normas.
export const archivo5: Item5[] = [];
function expediente(unit: number, title: string, note: string, block: string) {
  for (const row of block.trim().split("\n")) {
    const [kind, task, a, b, c, tip] = row.split("|"),
      skill = kind.slice(1),
      level = +kind[0];
    const options = [a, b, c].map((s, i) => {
      const [label, why] = s.split("~");
      return { label, why, ok: i === 0 };
    });
    archivo5.push({
      title,
      note,
      unit,
      level,
      skill,
      task,
      options,
      tip,
      reason:
        (level === 4
          ? "Integrar restricciones y resolver una excepción. "
          : "Contrastar evidencias de " + skill.toLowerCase() + ". ") + tip,
      family: "mesa-" + title.toLowerCase(),
    });
  }
}
expediente(
  0,
  "Planilla de la ruta rural",
  "Dos valijas. En V1 constan sobres A, B y C. En V2, D y E. Un acta firmada trasladó B de V1 a V2. Al abrir llegan A y C en V1 y B, D y F en V2. Se acepta el sobre que coincide por letra y valija tras aplicar el acta. Toda diferencia se registra por separado. La etiqueta F indica dos anexos sin cotejar.",
  `
4Conciliación por valija|¿Qué balance de recepción coincide con la planilla ajustada?|Cuatro aceptados, E ausente y F adicional~B está justificado en V2. E sigue faltando aunque llegue F.|Cinco aceptados y ninguna diferencia~El volumen coincide, pero una letra es ajena.|Tres aceptados, B desplazado y E ausente~Ignora el traslado firmado y la llegada de F.|Actualiza la composición de cada valija, compara identidades y separa ausencias de extras.
4Efecto de una rectificación|Si antes del cierre se acredita que F era E mal rotulado, ¿cuántas coincidencias con la planilla inicial sin ajustar y con la ajustada se obtienen por valija y letra, respectivamente?|Cuatro y cinco~Tras corregir F coinciden A, C, D y E de origen. Solo el acta valida la ubicación de B.|Cinco y cinco~La rectificación no devuelve B a su valija inicial.|Tres y cuatro~Mantiene la diferencia de etiqueta ya resuelta.|Sustituye el rótulo, compara contra cada versión y distingue el cambio independiente de ubicación.
3Alcance de la constancia|Sin abrir el sobre F, ¿qué novedad respalda su etiqueta?|Sobre presente, dos anexos declarados sin verificar~La etiqueta acredita el anuncio, no el contenido.|Dos anexos recibidos en lugar de E~El rótulo no demuestra contenido ni sustitución.|Sobre sin anexos por falta de cotejo~Falta de comprobación no prueba ausencia.|Distingue evidencia exterior y documentos revisados.
`,
);
expediente(
  0,
  "Oficios devueltos al despacho",
  "Cada oficio conserva su referencia al reenviarse. Se cuenta entrega solo con acuse y se conserva cada intento. En este ejercicio se permite un segundo intento tras validar el destino. X salió el lunes, rebotó y se reenvió el martes con validación y acuse. Y salió el martes, rebotó y tiene cambio de dirección aún sin validar. Z salió el martes con acuse. El balance semanal excluye una copia de ensayo de Z.",
  `
4Conciliación de salidas|¿Qué balance semanal corresponde a los envíos reales?|4 intentos, 3 referencias, 2 entregadas~X suma dos intentos y un acuse. Y y Z suman un intento cada uno y solo Z tiene acuse entre ellos.|3 intentos, 3 referencias, 2 entregadas~Omite el reenvío de X.|5 intentos, 4 referencias, 3 entregadas~Incorpora la prueba como oficio entregado.|Excluye pruebas, separa intentos de referencias y verifica acuses únicos.
3Validación de destino|¿Qué debe quedar pendiente antes del nuevo despacho de Y?|Verificar la nueva dirección manteniendo la referencia~Aún falta validar y el reenvío conserva el identificador.|Generar otra referencia y aceptar el cambio comunicado~Rompe la trazabilidad y omite validar.|Dar por aceptada la dirección del primer envío~El rebote exige resolver la novedad.|Busca el antecedente que habilita el reenvío.
3Informe diario|¿Qué dos referencias iniciaron su circulación el martes?|Y y Z~Su primera salida fue ese día.|X e Y~X comenzó el lunes y Z también inició el martes.|X, Y y Z~Incluye una segunda salida como inicio.|Localiza el primer evento de cada oficio.
`,
);
expediente(
  0,
  "Cierre de ventanilla compartida",
  "Dos mesas comparten una bitácora en directo con registros anteriores y posteriores al corte. Las horas de la mesa Sur están adelantadas 5 minutos. Norte informa A 15:55 y C 15:59. Sur informa B 16:00, D 16:06 y E 16:04. El corte incluye las 16:00 reales. A igual hora se ordena primero Sur. Se confirma recepción individual en 40 segundos por registro admitido con un solo operador desde las 16:00.",
  `
4Unificación de bitácoras|¿Qué orden se usa en la relación de cierre?|B, A, E, C~B y A quedan a las 15:55. E y C a las 15:59. D pasa del corte.|A, B, C, E~Invierte la prioridad en ambos empates.|B, A, E, C, D~D se recibió a las 16:01 reales.|Corrige el reloj, filtra por corte y desempata por procedencia.
4Capacidad de confirmación|Si hay una pausa obligatoria de 30 segundos después del segundo registro admitido, ¿cuándo termina el operador de confirmar todo el corte?|16:03:10~Cuatro registros a 40 segundos más 30 de pausa suman 190 segundos.|16:02:40~Solo acumula el tiempo de confirmaciones.|16:03:50~Añade la entrada tardía de Sur.|Calcula cuántos registros pasan tras sincronizar horas, suma la pausa y convierte segundos.
3Trazabilidad de hora|¿Qué pareja de horas, anotada y real, conserva el desfase correcto de D?|16:06 y 16:01~El reloj de Sur está cinco minutos por delante.|16:06 y 16:11~Añade el desfase en lugar de retirarlo.|16:01 y 16:06~Invierte la lectura y su corrección.|Anota por separado lectura de origen y hora normalizada.
`,
);
expediente(
  0,
  "Oficio conjunto de tres áreas",
  "En este ejercicio una carta se registra una sola vez y puede originar varias tareas. Se remite una copia de trabajo por área con todos sus puntos. A gestiona puntos 1 y 3, B los puntos 2 y 3 y C el 4. El punto compartido necesita aportes de ambas áreas. Llegaron A1, A3 y B2. Una respuesta global sale únicamente al reunir todos los aportes.",
  `
3Desagregación del encargo|¿Cuántos registros de entrada y cuántas copias de trabajo exige la carta?|Una entrada y tres copias~Hay una carta y tres áreas distintas.|Una entrada y cuatro copias~Usa una copia por punto.|Tres entradas y tres copias~Multiplica la entrada al repartir.|Cuenta documentos de origen y áreas receptoras por separado.
4Cobertura del trámite|¿Qué estado refleja el tablero al corte?|Dos puntos completos, faltan B3 y C4~Los puntos 1 y 2 tienen soporte. El 3 solo tiene un aporte y el 4 ninguno.|Tres puntos completos, falta C4~Da por completo el 3 con una sola área.|Un punto completo, faltan A3, B3 y C4~Pierde el aporte A3 que sí llegó y el punto 2 está completo.|Expande responsabilidades, marca entregas y exige coincidencia completa en el punto compartido.
3Unificación de aportes|Si llega C4 y se reenvía B2 sin cambios, ¿qué impide emitir la respuesta?|Falta la intervención de B en el punto 3~B2 cubre un asunto distinto aunque se reenvíe.|Falta confirmar el punto 4 con A~Solo C tenía asignado el 4.|Ya se podría emitir al recibir dos mensajes~El reenvío no resuelve una tarea nueva.|Relaciona cada evidencia con el punto que resuelve.
`,
);
expediente(
  0,
  "El sello y la bandeja de firmas",
  "Para despachar se exige firma válida y después sello. Desde las 11:00 firma la suplencia en lugar del titular. Las firmas anteriores siguen válidas. L tiene firma del titular a las 10:58 y sello a las 11:04. M tiene sello a las 10:57 y firma de suplencia a las 11:02. N tiene firma del titular a las 11:00 y sello a las 11:03. Se puede volver a sellar después de una firma válida, conservando el historial.",
  `
4Concurrencia de controles|¿Qué oficio está listo para salir tal como se encuentra?|Solo L~La firma se evalúa cuando se produjo y su sello es posterior. M invierte pasos y N falla por competencia.|L y M~La firma de M no convalida un sello anterior.|L y N~El cambio de firmante ya regía a las 11:00.|Fija quién podía firmar en cada instante, comprueba orden y conserva validez anterior.
3Corrección del orden|A las 11:06, ¿qué intervención mínima pone M en secuencia válida?|Aplicar nuevo sello vinculado a la firma de las 11:02~La firma está vigente. Se corrige la fase posterior.|Añadir una segunda firma sin otro sello~Sigue faltando sello posterior.|Cambiar la hora escrita del sello inicial~Altera el historial del paso efectuado.|Ubica el primer paso válido desde el que continuar.
4Preparación del despacho|A las 11:05 N recibe una nueva firma válida. Sellar toma 2 minutos y embalar toma 4 después del sello. Si el transporte cierra a las 11:10, ¿qué margen tiene N?|Falta un minuto~El sello de 11:03 es anterior a la nueva firma. Con sello nuevo termina a las 11:11.|Sobra un minuto~Reutiliza el sello anterior y calcula solo el embalaje.|Faltan dos minutos~Los seis minutos de trabajo exceden en uno la ventana de cinco.|Reevalúa la secuencia tras el cambio, suma tareas restantes y calcula el margen respecto al cierre.
`,
);

expediente(
  1,
  "Consulta simultánea de originales",
  "Hay un único original y una copia de consulta disponible de 9:00 a 10:00. A necesita el original de 9:00 a 9:25. B admite copia y consulta de 9:10 a 9:35. C requiere original durante 20 minutos seguidos antes o hasta las 10:00. Cada cambio de usuario del original requiere cotejo de 8 minutos. Se registran préstamos por soporte.",
  `
3Asignación de soporte|¿Qué entregas permiten mantener las citas de A y B?|Original a A y copia a B~Solo B admite copia y hay un tramo en común.|Original a ambos de manera sucesiva~B empieza antes de que A lo libere.|Copia a A y original a B~A exige original.|Localiza el solapamiento y el soporte indispensable.
4Ventana de consulta|¿Cuál es la primera franja posible de C, manteniendo las otras citas?|9:33 a 9:53~El original se libera a las 9:25 y se coteja hasta las 9:33. B usa otro soporte.|9:25 a 9:45~Omite el cotejo de ocho minutos.|9:43 a 10:03~Espera a que B entregue la copia y además excede el cierre.|Sigue solo el soporte solicitado, añade el control entre usuarios y comprueba la duración.
3Cierre de préstamo|A devuelve el original a las 9:25 y B aún consulta. ¿Qué estado registras en ese instante?|Original en cotejo y copia prestada~El cotejo empieza al devolver y la copia sigue con B.|Ambos soportes disponibles~La devolución no libera la copia y falta el control.|Original prestado a B y copia en cotejo~Intercambia los soportes asignados.|Reconstruye la custodia de cada ejemplar.
`,
);
expediente(
  1,
  "Estante con reserva técnica",
  "Dos baldas admiten 100 cm cada una. Se dejan libres como mínimo 10 cm por balda, salvo la superior que exige 20 cm libres. Ya ocupan 48 cm arriba y 64 abajo. Llegan tres unidades indivisibles de 30, 18 y 8 cm. La de 18 debe ir abajo por la ubicación de su serie.",
  `
4Distribución de unidades|¿Cómo incorporas las tres piezas sin incumplir las reservas?|30 arriba y 18 con 8 abajo~Hay 32 útiles arriba y 26 abajo. La inferior llega a 90.|30 y 8 arriba y 18 abajo~Solo quedarían 14 cm libres en la superior.|18 y 8 arriba y 30 abajo~Excede la capacidad útil inferior e incumple ubicación de serie.|Calcula márgenes netos por balda, respeta la serie y encaja unidades enteras.
3Reserva y ocupación|Antes de incorporar las unidades, ¿qué diferencia hay entre espacio físico libre y espacio permitido para incorporar documentos en total?|30 cm~Las reservas suman 20 arriba y 10 abajo.|20 cm~Aplica la reserva inferior a ambas.|58 cm~Es el espacio incorporable, no la diferencia.|Distingue el espacio de reserva del espacio que admite ingresos.
4Ampliación del depósito|En vez de las tres piezas, llega una única caja de 35 cm sin restricción de serie. Sin cambiar reservas, ¿qué mínimo de ocupación habría que retirar de una balda para que quepa, suponiendo que es posible retirar cualquier medida?|3 cm de la superior~La superior admite 32 más, frente a 26 de la inferior. La caja es indivisible.|Ningún retiro porque hay 58 cm libres utilizables~La caja no se puede repartir.|9 cm de la inferior~Funciona, pero retira más de lo indispensable.|Calcula capacidad neta local, aplica indivisibilidad y minimiza la diferencia.
`,
);
expediente(
  1,
  "Reproducción de planos y reversos",
  "Un cuaderno contiene 8 hojas. Las hojas 2 y 7 tienen texto en ambas caras y las demás solo en el frente. La hoja 5 es un plano y su frente se captura en tres partes que se unen en una imagen de consulta. No se capturan caras vacías. Se registra cada toma original por separado, sin sumar la unión al número de tomas.",
  `
4Control de digitalización|¿Cuántas tomas originales y cuántas imágenes de consulta completas, una por cara útil, deben existir?|12 tomas y 10 imágenes~Diez caras útiles. El plano reemplaza una toma por tres y vuelve a una imagen.|13 tomas y 10 imágenes~Agrega tres tomas sin retirar la prevista para el frente del plano.|12 tomas y 8 imágenes~Pierde los dos reversos con texto.|Identifica caras útiles, sustituye la toma especial y vuelve a reunir el plano.
3Orden de visualización|Si se presenta cada reverso justo después de su frente, ¿qué posición ocupa el frente de la hoja 6 en la copia de consulta?|Séptima~Las primeras cinco hojas aportan seis imágenes por el reverso de la 2.|Sexta~Ignora el reverso anterior.|Novena~Cuenta las tomas del plano en lugar de la imagen unida.|Cuenta imágenes terminadas únicamente hasta la hoja buscada.
3Alcance de verificación|La copia incluye el frente de la hoja 7 pero falta su reverso. ¿Qué discrepancia describes?|Hoja representada con una cara útil omitida~Existe el frente y falta contenido del reverso.|Hoja completa ausente del cuaderno~La evidencia solo muestra una omisión en la copia.|Reverso descartado por estar vacío~Se indicó que contiene texto.|Separa el soporte original de su representación.
`,
);
expediente(
  1,
  "Seguimiento ambiental del depósito",
  "En este ejercicio la señal de revisión se activa con dos lecturas válidas seguidas superiores a 60 unidades. Una muestra de calibración se ignora sin romper la secuencia. Tras activarse, la señal cesa solo con dos lecturas válidas seguidas de 60 o menos. A las 8 marca 61, a las 9 marca 58 de calibración, a las 10 marca 62, a las 11 marca 60, a las 12 marca 63 y a las 13 marca 59. Se inicia sin señal.",
  `
4Secuencia de alertas|¿A qué hora se activa por primera vez y cómo se encuentra a las 13?|A las 10 y sigue activa~61 y 62 son consecutivas válidas. 60 y 59 están separadas por 63.|A las 10 y ya terminó~Acumula dos bajas que no son consecutivas.|Nunca se activa~Usa la calibración para interrumpir una secuencia válida.|Retira calibraciones y recorre en orden tanto la regla de inicio como la de cese.
3Resumen de lecturas|¿Qué proporción de las lecturas válidas supera estrictamente 60?|3 de 5~61, 62 y 63 entre cinco lecturas operativas.|4 de 5~Incluye el 60 exacto como superior.|3 de 6~Incorpora calibración al denominador.|Determina la base de observaciones y aplica la desigualdad.
4Corrección del registro|Si la lectura de las 12 se rectifica a 60 y todo lo demás permanece, ¿cuándo ocurre el primer cese de señal?|A las 12~La señal activada continúa hasta registrar 60 a las 11 y 60 a las 12.|A las 11~Solo existe una lectura de recuperación después de activarse.|A las 13~Espera un valor estrictamente inferior aunque la igualdad ya cumple.|Reconstruye la activación, sustituye el dato y busca el primer par consecutivo que incluye el umbral.
`,
);
expediente(
  1,
  "Índice de tomos relacionados",
  "El expediente P remite a Q y R. El tomo Q remite a S. R remite también a S y a T. El índice debe mostrar cada tomo relacionado una sola vez, conservar cada referencia y señalar por separado los tomos sin localizar. P, Q, R y S están disponibles. T solo aparece citado.",
  `
4Red de referencias|Desde P, ¿cuántos tomos relacionados distintos y cuántas referencias entre tomos quedan en el índice completo, sin contar a P como relacionado?|4 tomos y 5 referencias~Q, R, S y T. Hay dos referencias desde P, una desde Q y dos desde R.|5 tomos y 5 referencias~Cuenta dos veces S o incorpora P como relacionado.|3 tomos y 4 referencias~Suprime la referencia a T al no localizarlo.|Sigue todos los niveles, deduplica tomos y conserva enlaces incluso si falta un soporte.
3Informe de localización|¿Qué afirmación puede sostenerse respecto de T?|Referencia en R pendiente de localización~La cita acredita el enlace y falta ubicar el tomo.|Tomo extraviado después de prestarlo~No consta un préstamo ni causa de ausencia.|Referencia directa en P pendiente de revisión~Se llega a T pasando por R.|Ubica la fuente inmediata de la cita sin inferir su causa.
3Acceso alterno|Si Q queda temporalmente en préstamo, ¿qué recorrido documentado permite llegar de P a S sin pasar por Q?|P, R, S~P remite a R y R remite a S.|P, S~No hay cita directa.|P, R, T, S~T no está localizado ni consta que remita a S.|Sigue únicamente referencias acreditadas y transitables.
`,
);

expediente(
  2,
  "Respuesta con extracto autorizado",
  "Control interno ficticio. Se solicita copia de un informe de 6 páginas. Las páginas 1 y 6 son públicas, la 2 mezcla texto permitido y una franja de contacto que se debe retirar, la 3 es de acceso restringido sin extracto autorizado y las 4 y 5 forman una tabla de la que solo se permite un resumen nuevo de una página. El área competente ya autorizó esas versiones. Se adjunta adicionalmente una hoja explicativa sobre las limitaciones.",
  `
4Acceso diferenciado|¿Cómo se compone el paquete de entrega?|Dos páginas íntegras, una parcial, un resumen y la explicación~Se incluyen 1 y 6, la versión de 2, un resumen conjunto de 4 y 5 y la nota adicional.|Dos páginas íntegras, una parcial, dos resúmenes y la explicación~El resumen es único para toda la tabla.|Tres páginas íntegras, un resumen y la explicación~La página 2 solo puede entregarse parcialmente.|Clasifica permisos, sustituye el conjunto de la tabla y agrega el soporte explicativo.
3Control del extracto|Al seleccionar texto en la copia se recupera el contacto bajo una franja oscura. ¿Qué corrección exige la autorización?|Retirar el dato de la copia y volver a verificar la extracción~La franja solo disimuló información todavía recuperable.|Oscurecer más la franja y revisar la impresión~El contenido subyacente seguiría accesible.|Eliminar toda la página 2 sin preparar extracto~También retiraría el texto autorizado.|Prueba la copia por lectura y extracción de contenido.
4Cambio de autorización|En una revisión posterior se permite entregar íntegramente la página 3 y se retira el permiso de incluir el resumen. La nota sigue siendo obligatoria. ¿Qué hojas completas del original se entregan y cuántas páginas suma todo el envío?|1, 3 y 6 completas, cinco páginas en total~Se conservan tres íntegras, la parcial de 2 y la nota, sin resumen.|1, 3 y 6 completas, seis páginas en total~Mantiene el resumen pese al nuevo límite.|1 y 6 completas, cuatro páginas en total~No aplica la nueva autorización de la 3.|Actualiza permisos en ambos sentidos y suma originales, extractos y explicación.
`,
);
expediente(
  2,
  "Apoyo en una petición presencial",
  "La persona solicita leer el borrador antes de aceptarlo y requiere ampliación de pantalla. Hay dos puestos. A disponible desde las 10:00 sin ampliación, B disponible desde las 10:12 con ampliación. También se permite preparar el texto en A durante 8 minutos desde las 10:00 y pasarlo por el sistema autorizado a B en 2 minutos antes de que B se libere. La lectura acompañada tarda 6 minutos y la confirmación posterior 3. La persona sale a las 10:23.",
  `
4Atención accesible|¿Qué opción permite terminar respetando la lectura solicitada?|Preparar en A, transferir y leer en B desde las 10:12~El texto está listo a las 10:10. Se termina a las 10:21.|Empezar en B todo el trámite a las 10:12~Los 17 minutos llevarían hasta las 10:29.|Preparar y confirmar en A y leer en B después~La lectura debe ser previa a la confirmación.|Separa preparación y lectura, localiza el recurso accesible y verifica el cierre.
3Condición de aceptación|La pantalla ampliada está lista pero la persona señala un error durante la lectura. ¿Qué secuencia conserva su solicitud?|Corregir, permitir revisar el texto corregido y pedir confirmación~La aceptación recae sobre el texto definitivo leído.|Confirmar y corregir lo señalado después~El texto corregido no habría sido aceptado.|Corregir y registrar como aceptado por la primera lectura~La primera lectura fue de otra versión.|Vincula la confirmación a la versión conocida por la persona.
3Margen de servicio|Con el borrador listo antes de las 10:12, ¿cuál es la última hora para iniciar la lectura completa y aún concluir a las 10:23?|10:14~Se necesitan seis minutos de lectura y tres de confirmación.|10:17~No deja tiempo para confirmar.|10:12~Es la primera hora disponible, no la última.|Retrocede desde la salida sumando pasos obligatorios.
`,
);
expediente(
  2,
  "Canales de entrega elegidos",
  "La respuesta se remite por un solo canal validado según la elección vigente. Si el preferido no está habilitado, solo se permite la alternativa autorizada expresamente. De lo contrario se consulta a la persona. K eligió correo y autorizó retiro alterno. Su correo falló y el retiro es viable. L eligió retiro y no autorizó alternativa. Su sede está cerrada. M tenía retiro y cambió a correo con confirmación antes del corte. El correo de M funciona.",
  `
4Decisión por destinatario|¿Cómo se tramitan K, L y M en ese orden?|Retiro, consulta y correo~K admite la alternativa, L necesita nueva elección y M confirmó el cambio.|Retiro, correo y correo~Asigna correo a L sin autorización.|Consulta, consulta y retiro~Pasa por alto la alternativa de K y la novedad de M.|Identifica elección vigente, revisa disponibilidad y exige permiso para sustituir.
4Corte histórico|Si al momento del corte anterior aún no se había confirmado el cambio de M y su retiro estaba habilitado, manteniendo lo demás igual, ¿cuántos retiros y cuántas consultas procedían?|Dos retiros y una consulta~K por autorización alterna y M por elección previa. L sigue sin canal habilitado autorizado.|Un retiro y una consulta~Aplica antes de tiempo el correo de M.|Tres retiros y ninguna consulta~Incluye a L con la sede cerrada.|Retrocede la modificación de M, verifica alternativas caso por caso y agrupa las acciones.
3Información al solicitante|L pregunta por qué aún no se despacha por otro canal. ¿Qué explicación se ajusta al registro?|La sede está cerrada y necesitamos que elija otra vía~Expone impedimento y acción pendiente.|Su cambio de canal está en proceso de confirmación~No existe solicitud de cambio de L.|El retiro fue anulado por su solicitud de correo~Atribuye a L la novedad de M.|Explica el motivo operativo y lo que falta, sin mezclar expedientes.
`,
);
expediente(
  2,
  "Petición en mesa de ayuda",
  "El equipo fija una meta interna de primer contacto dentro de 30 minutos de servicio activo desde el ingreso. Cuenta de 8:00 a 12:00 y de 13:00 a 16:00. Una constancia automática no equivale a contacto. P ingresa a las 11:42 y recibe llamada a las 13:12. Q ingresa a las 11:55, tiene constancia a las 11:56 y recibe atención personal a las 13:28. R ingresa a las 12:20 y recibe llamada a las 13:20.",
  `
4Primer contacto efectivo|¿Quién supera la meta interna de respuesta inicial?|Solo Q~P espera 18 + 12 = 30, Q espera 5 + 28 = 33 y R espera 20 minutos activos.|P y Q~Igualar treinta minutos aún cumple la meta.|Nadie~Confunde la constancia de Q con atención personal.|Elige el evento válido, resta pausas y compara con el límite inclusivo.
3Lectura de constancia|¿Qué demuestra el registro automático de Q por sí solo?|Que se generó una constancia un minuto después del ingreso~Ambos momentos están acreditados.|Que se respondió de fondo a las 11:56~Un acuse no describe el contenido de una solución.|Que el primer contacto personal tardó un minuto~El registro fue automático.|Diferencia acuse, contacto y solución.
3Ingreso durante el receso|Si R conserva su hora de ingreso, ¿hasta qué hora podría recibir el primer contacto sin exceder la meta?|13:30~El reloj comienza a las 13:00 y dispone de 30 minutos.|12:50~Incluye minutos en que no hay servicio.|13:20~Es la hora efectiva, no el límite.|Comienza a contar cuando se reactiva el servicio.
`,
);
expediente(
  2,
  "Seguimiento de una petición colectiva",
  "Seis personas presentan una solicitud común. Dos designan por escrito a una misma vocería para recibir respuesta por ambas. Las otras cuatro piden entrega individual. Se emite una respuesta de fondo, con una constancia por destino y cobertura medida en personas representadas. Hay acuse de la vocería, dos acuses individuales distintos y un duplicado de uno de esos dos. Otro destino individual registra rebote. Sin acuse la entrega sigue pendiente de confirmar.",
  `
4Cobertura de comunicación|¿Cuántos destinos diferentes confirman y cuántas personas quedan cubiertas?|Tres destinos y cuatro personas~Una vocería representa a dos y los dos acuses individuales válidos agregan dos. El duplicado no amplía cobertura.|Cuatro destinos y cinco personas~Vuelve a sumar el acuse repetido.|Tres destinos y tres personas~Cuenta la vocería como una sola persona representada.|Consolida acuses por destino, descarta rebotes y expande la representación.
3Organización del envío|Al preparar la circulación inicial, ¿cuántas respuestas de fondo y cuántos destinos se programan?|Una respuesta y cinco destinos~Hay cuatro entregas individuales y una a la vocería.|Una respuesta y seis destinos~Ignora la representación autorizada.|Cinco respuestas y cinco destinos~Duplica el escrito de fondo por cada remisión.|Separa el documento común de sus entregas.
4Recuperación de pendientes|Si se soluciona el rebote y se obtiene el acuse respectivo, sin otras novedades, ¿qué parte de las personas queda aún sin entrega confirmada?|Una de seis~Quedan cubiertas dos por vocería y tres individuales. Falta el cuarto acuse individual distinto.|Ninguna de seis~Suma de nuevo la constancia duplicada o supone recibido el último destino.|Dos de seis~No incorpora la confirmación posterior o resta peso a la vocería.|Añade el nuevo destino confirmado una vez, pondera la vocería y calcula el complemento.
`,
);
