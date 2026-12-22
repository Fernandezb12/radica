import { equipo5 } from "./equipo5.ts";
import { archivo5 } from "./archivo5.ts";
import { operacion5 } from "./operacion5.ts";
import type { Item5 } from "./item5";
// Reglas de ejercicios ficticios. Cada alternativa conserva el error que la origina.
export const common5: Item5[] = [];
function entry(unit: number, family: string, title: string, note: string) {
  return (
    skill: string,
    level: number,
    reason: string,
    tip: string,
    task: string,
    answers: string[],
    ref?: string,
  ) => {
    if (
      answers.length !== 6 ||
      new Set([answers[0], answers[2], answers[4]]).size !== 3
    )
      throw Error(title + " " + task + " " + answers.join(" / "));
    common5.push({
      title,
      note,
      unit,
      skill,
      task,
      family,
      level,
      reason,
      tip,
      ...(ref ? { ref } : {}),
      options: [0, 2, 4].map((i) => ({
        ok: i === 0,
        label: answers[i],
        why: answers[i + 1],
      })),
    });
  };
}

{
  const q = entry(
    0,
    "R5-01",
    "Correspondencia multicanal",
    "La guía ficticia exige radicar cada ingreso, vincular los relacionados y confirmar por el canal verificado cualquier cambio de destino. El último ingreso es 0068. A las 08:10 llega un oficio físico con plano y dirección Norte. A las 08:11 llega un expediente distinto. A las 08:13 un correo cita el primer oficio, indica dirección Sur y dice que reemplaza el plano, pero solo adjunta una carta. El sistema registra el nombre real de cada adjunto.",
  );
  q(
    "Secuencia intercalada",
    3,
    "Ordena tres ingresos y enlaza por asunto pese a la intercalación.",
    "Separa la secuencia del libro de la relación temática.",
    "¿Qué par de registros se debe vincular?",
    [
      "0069 y 0071",
      "La entrada intermedia ocupa 0070 sin pertenecer al mismo asunto.",
      "0069 y 0070",
      "El segundo ingreso corresponde al expediente ajeno.",
      "0068 y 0071",
      "0068 ya existía antes del oficio.",
    ],
    "R5-01-1",
  );
  q(
    "Verificación de anexos",
    2,
    "Contrasta lo anunciado y el archivo real.",
    "Lee el listado del canal actual antes de comparar soportes.",
    "¿Qué debe reflejar el inventario del correo?",
    [
      "Carta recibida y plano anunciado pendiente de verificación",
      "Distingue la evidencia del anuncio y mantiene la trazabilidad.",
      "Plano reemplazado, con acceso al original físico",
      "Confunde una declaración con un archivo recibido.",
      "Correo sin anexos, con novedad en el plano",
      "Omite la carta efectivamente adjunta.",
    ],
    "R5-01-2",
  );
  q(
    "Control de cambios",
    3,
    "Distingue dato reciente de canal fiable y decide cuándo despachar.",
    "Una petición de cambio necesita verificación.",
    "Un compañero propone despachar la respuesta a Sur. ¿Qué procede?",
    [
      "Registrar la solicitud de cambio y validar antes del envío",
      "Conserva las dos referencias y aplica el control de destino.",
      "Despachar a Norte y verificar después el correo",
      "El envío se haría antes de resolver el cambio.",
      "Confirmar con la misma dirección nueva y sustituir la previa",
      "El nuevo dato aún no es un canal verificado.",
    ],
    "R5-01-3",
  );
}
{
  const q = entry(
    3,
    "R5-02",
    "Inventario y conciliación",
    "Hay 72 carpetas al abrir. Entran cuatro paquetes de doce. El registro descuenta 37 y suma cinco devueltas. El conteo físico da 82, incluidas seis deterioradas. Un vale sin contabilizar solicita seis carpetas. La regla exige prueba de entrega antes de registrar una salida. El mínimo operativo es 80 unidades utilizables. Solo se compran paquetes completos de doce.",
  );
  q(
    "Conciliación de existencias",
    4,
    "Reconstruye movimientos, conserva deteriorados y descarta una salida sin soporte.",
    "Lleva dos columnas, físico y utilizable.",
    "¿Cuál es el saldo registrado y la diferencia física antes de investigar el vale?",
    [
      "88 registradas y faltante de 6",
      "72 + 48 − 37 + 5 = 88. Se cuentan 82 en total.",
      "82 registradas y diferencia cero",
      "Descuenta un vale sin prueba de entrega.",
      "88 registradas y faltante de 12",
      "Excluye del conteo físico las deterioradas, que aún existen.",
    ],
    "R5-02-1",
  );
  q(
    "Calidad de evidencia",
    3,
    "Investiga dos explicaciones sin anticipar una baja.",
    "La coincidencia de cantidades no es prueba de una entrega.",
    "¿Qué harías primero para explicar la diferencia?",
    [
      "Recontar y contrastar el vale con la constancia de entrega",
      "La coincidencia de seis unidades es una hipótesis que requiere soporte.",
      "Registrar el vale y después buscar al receptor",
      "La solicitud no acredita la salida.",
      "Trasladar las seis deterioradas a bajas para cuadrar el saldo",
      "Una baja necesita sustento y no explica el faltante físico.",
    ],
    "R5-02-2",
  );
  q(
    "Reposición por lotes",
    4,
    "Separa deterioro, compromiso y reserva, y redondea a lotes completos.",
    "Parte del conteo confirmado y resta lo que no podrás usar.",
    "Se confirma el conteo. Mañana se entregarán 15 útiles de estas existencias. ¿Qué pedido mínimo deja al menos 80 utilizables después de esa entrega?",
    [
      "Dos paquetes, con 85 utilizables",
      "82 − 6 − 15 = 61. Se requieren 19 más. Dos paquetes aportan 24.",
      "Un paquete, con 79 utilizables",
      "Cuenta como útiles las seis deterioradas y aun así queda bajo la meta.",
      "Dos paquetes, con 91 utilizables",
      "El pedido coincide, pero el saldo incluye seis deterioradas.",
    ],
    "R5-02-3",
  );
}

common5.push(...archivo5, ...operacion5, ...equipo5);
// Microcasos independientes. Cada línea ofrece el soporte y tres cursos de acción.
function series(
  unit: number,
  title: string,
  skill: string,
  tip: string,
  body: string,
) {
  const family = "practica-" + unit + "-" + title;
  for (const line of body.trim().split("\n")) {
    const [head, task, ...pairs] = line.split("|");
    const answers = pairs.flatMap((a) => a.split("~"));
    const level = +head[0];
    const reason = [
      "",
      "Reconocer una señal",
      "Interpretar el criterio del caso",
      "Contrastar condiciones",
      "Resolver restricciones simultáneas",
    ][level];
    entry(unit, family, title, head.slice(1))(
      skill,
      level,
      reason + ". " + answers[1],
      tip,
      task,
      answers,
    );
  }
}
series(
  0,
  "Huellas de ingreso",
  "Identificación documental",
  "Separa remitente, transportador y persona destinataria.",
  `
1El oficio lo firma una asociación y lo trae un mensajero independiente.|¿Qué entidad figura como remitente?|Asociación~Emite el oficio.|Mensajería~Solo lo transporta.|Oficina receptora~Es destino.
1El sobre dice original y duplicado de la misma carta.|¿Cuántos textos distintos contiene?|Uno~El segundo ejemplar reproduce el primero.|Dos~Cuenta ejemplares.|Tres~Incluye el empaque.
2El portal genera un número provisional al iniciar y otro definitivo al enviar. Se ve solo el primero.|¿Qué puedes asegurar?|Inicio del formulario~Hay rastro de la apertura.|Envío completo~Falta el segundo número.|Rechazo del envío~No se indica motivo.
2La hoja de ruta imprime fecha local y el servidor muestra otra zona. Se pide ordenar ingresos por instante real.|¿Qué haces antes de ordenar?|Unificar zonas horarias~Los relojes deben ser comparables.|Usar la hora menor~Puede pertenecer a otra zona.|Preferir la impresión~Puede ser posterior al ingreso.
2El asunto dice becas y el texto pide corregir la factura de acueducto. Se clasifica por solicitud expresa.|¿Qué categoría prevalece?|Facturación~Describe la corrección solicitada.|Becas~Solo aparece en el título.|Actualización de datos~No se pide cambiar al titular.
2El paquete trae tres carpetas y la planilla pide folios. No hay conteo interno.|¿Qué se consigna antes del cotejo?|Folios por verificar~La cantidad de carpetas no prueba folios.|Tres folios~Equipara carpeta y hoja.|Cero folios~Confunde desconocido con vacío.
2Un portal marca entregado y la dependencia indica que no recibió el archivo. Hay acuse solo del mensaje.|¿Qué falta probar?|Recepción del adjunto~El acuse cubre el mensaje.|Existencia del envío~Ya consta en el portal.|Destino declarado~Es conocido aunque falte el archivo.
2Una petición fue recibida el día 8 y repartida el 10. La estadística pide día del primer contacto con la entidad.|¿Qué fecha corresponde?|Día 8~Es la recepción inicial.|Día 10~Es el reparto interno.|Días 8 y 10~Se pide un solo hito.
`,
);
series(
  0,
  "Libro y contingencia",
  "Reconstrucción de registros",
  "Diferencia un evento de la representación que se conserva de él.",
  `
2Un operador descubre el mismo número asignado a dos asuntos distintos. La regla es preservar la traza de toda corrección.|¿Cuál es el primer control?|Documentar la colisión~Permite reconstruir ambos originales.|Borrar el más nuevo~Elimina evidencia previa.|Fusionar los asuntos~No comparten objeto.
2Un acta autoriza anular el 0126 sin reutilizarlo. El último asignado fue 0128.|¿Qué número toma el siguiente ingreso?|0129~Continúa tras el último.|0126~No se puede recuperar.|0130~Deja un salto sin motivo.
2La planilla manual lleva código M y el sistema código S. Una entrada aparece como M8 y S23 tras la migración.|¿Cómo cuentas solicitudes distintas?|Una con dos referencias~La migración conserva el origen.|Dos por numeración~Cuenta ambos sistemas.|Una sin referencia manual~Se pierde el enlace anterior.
2Una caja se registra con cinco sobres. Al abrir aparecen cinco sobres pero cuatro referencias distintas.|¿Qué dato justifica verificar duplicados?|Referencias repetidas~Alguna se usa más de una vez.|Número de sobres~Coincide con el anunciado.|Tipo de caja~No identifica el contenido.
2Una cámara conserva un escaneo de la primera página. El oficio tiene dos y piden demostrar la firma de la última.|¿Qué indica la evidencia?|Firma sin comprobar~La imagen no cubre la segunda página.|Oficio sin firma~No se ha examinado el final.|Firma comprobada~No aparece en el soporte.
2El protocolo marca como reenvío técnico dos transmisiones con igual identificador de transporte. Cambió el texto, pero el código coincide.|¿Qué control evita perder información?|Conservar ambas y señalar diferencia~El contenido difiere pese al código.|Reemplazar con el primer texto~Omite la modificación posterior.|Unificar solo por hora~La hora no es el criterio.
2El calendario del ejercicio cambia prefijo en enero. Reingresa en enero un escrito que cita un asunto de diciembre.|¿Qué dato lleva el prefijo nuevo?|Registro de reingreso~Pertenece a enero.|Número de diciembre~Se mantiene fijo.|Ambos registros~Cambiar el inicial borra su vigencia.
2Hay una carta devuelta sin abrir y la entidad mide respuestas efectivamente recibidas por el usuario.|¿Qué hecho falta para sumarla?|Entrega acreditada~La devolución no prueba recepción.|Fecha de salida~Puede probar envío solamente.|Sello institucional~Prueba expedición interna.
`,
);
series(
  1,
  "Lectura de instrumentos",
  "Función de archivo",
  "Identifica si necesitas plazos, ubicación o descripción del contenido.",
  `
1El índice enumera documentos y el plano ubica estanterías.|¿Dónde buscas el número de estante?|Plano~Describe ubicación física.|Índice~Describe piezas internas.|Acta~Documenta decisiones.
1Un registro describe la apertura de una carpeta. Otro indica su cierre.|¿Cuál marca el final de la actividad?|Cierre~Termina la actuación.|Apertura~La inicia.|Creación del formato~Es previa al uso.
2La tabla indica conservación total. Los duplicados de consulta están claramente separados de los originales.|¿Qué afirmación admite la tabla sobre los originales?|Se preserva la totalidad~Ese es el destino indicado.|Se guarda una muestra~Aplicaría selección.|Se descarta tras escanear~No es el destino indicado.
2Una serie se produce en Contabilidad y está en una sala administrada por Sistemas.|¿Qué área registra el inventario como productora?|Contabilidad~Genera los documentos.|Sistemas~Administra el lugar.|Ambas por igual~Custodia y producción difieren.
2Un cuadro de clasificación tiene la serie Contratos y las subseries Obra y Suministro.|¿Qué nivel permite separar la compra de papel de una construcción?|Subserie~Distingue objeto contractual.|Serie~Agrupa ambos contratos.|Fondo~Es un nivel más amplio.
2Una tarjeta de préstamo indica salida el lunes y vencimiento el viernes. La carpeta vuelve el jueves.|¿Qué día registra el retorno real?|Jueves~Es el hecho ocurrido.|Viernes~Era la previsión máxima.|Lunes~Marca el préstamo.
2Una carpeta cerrada se reabre por decisión registrada. El ejercicio cuenta retención desde el cierre definitivo.|¿Qué reloj aplica mientras sigue abierta?|Aún no corre el definitivo~Falta el nuevo cierre.|Corre desde el primer cierre~Ya no es definitivo.|Corre desde la reapertura~No es un cierre.
2La oficina transfiere custodia pero conserva responsabilidad de responder consultas técnicas.|¿Quién explica una decisión de fondo?|Oficina productora~Conserva la función técnica.|Depósito receptor~Custodia los soportes.|Transportista~Realizó el traslado.
`,
);
series(
  1,
  "Integridad del expediente",
  "Cotejo documental",
  "Enlaza cada pieza con su función sin confundir soporte y contenido.",
  `
2Una carpeta lista folios 21 a 30. La revisión salta de 24 a 26 sin anotación.|¿Qué registras primero?|Discontinuidad en 25~Aún falta investigar la causa.|Pérdida confirmada~Puede ser error de número.|Faltante de dos hojas~Solo hay un número ausente.
2El código de caja se conserva y cambia el estante de C3 a B2.|¿Qué campo actualizar en el localizador?|Ubicación vigente~Cambió el lugar.|Serie documental~El contenido no varía.|Fecha de apertura~No depende del estante.
2Una grabación cubre toda la reunión y el acta resume acuerdos aprobados. Se necesita la intervención textual del inicio.|¿Qué se consulta primero?|Grabación~Conserva lo dicho literalmente.|Resumen del acta~Puede omitir palabras.|Listado de asistencia~Identifica participantes.
2El orden del trámite es petición, concepto, decisión. El concepto se escanea después de la decisión.|¿Qué pieza ocupa el segundo lugar según el trámite?|Concepto~Interviene antes de decidir.|Decisión~Se digitalizó antes pero fue posterior.|Petición~Da inicio.
2Un informe menciona un mapa guardado en planoteca con referencia P7. La carpeta solo admite tamaño carta.|¿Qué mantiene el vínculo?|Referencia cruzada a P7~Permite recuperar el mapa separado.|Nueva serie por tamaño~El formato no cambia el asunto.|Índice sin el mapa~Oculta su relación.
2Se hallan dos expedientes con el mismo apellido en la carátula. El catálogo los distingue por número de trámite.|¿Qué dato evita mezclar anexos?|Número de trámite~Es la clave del catálogo.|Apellido~Está repetido.|Color de carátula~No se define como clave.
2Una imagen permite leer el texto pero deja fuera todos los sellos laterales.|¿Qué falla en la reproducción?|Cobertura de la hoja~Quedan zonas fuera.|Legibilidad del cuerpo~El texto sí se lee.|Orden de las hojas~No hay datos sobre la secuencia.
2Un enlace del índice apunta a una versión borrador. Hay una final firmada con otro identificador.|¿Dónde debe apuntar la referencia de la pieza aprobada?|A la final firmada~Es la versión aprobada.|Al borrador~No documenta aprobación.|A cualquier versión~Se necesita una específica.
`,
);
series(
  2,
  "Claridad en el contacto",
  "Escucha y reformulación",
  "Busca la intención y comprueba que el canal sirva para la persona.",
  `
1Una usuaria pide saber si ya se decidió su solicitud.|¿Qué está consultando?|Estado del trámite~Pregunta por el avance.|Nueva solicitud de fondo~No busca otra decisión.|Cambio de canal~No lo menciona.
1La pantalla indica pendiente de revisión.|¿Qué frase transmite lo mismo en lenguaje cotidiano?|Falta revisar su caso~Mantiene el estado.|Ya aprobaron su caso~Inventa el resultado.|Debe volver a enviarlo~Añade una obligación.
2La persona quiere una copia pero no recuerda si la entregó aquí o en otra sede.|¿Qué pregunta ubica mejor el trámite?|¿Conserva el comprobante de ingreso?~Puede identificar la sede.|¿Cuántas copias necesita?~No ubica el origen.|¿La prefiere impresa?~Solo precisa el formato.
2La persona acepta mensajes de texto y no tiene acceso a internet. El aviso no contiene datos reservados.|¿Qué medio cumple su preferencia sin requerir conexión de datos?|SMS de texto~Es el canal aceptado.|Enlace a un portal~Requiere internet.|Correo electrónico~Requiere acceso a red de datos.
2Una instrucción usa tres siglas sin explicarlas. Se pide una versión para quien consulta por primera vez.|¿Qué ajuste elimina la barrera principal?|Desarrollar cada sigla~Explica el significado.|Ordenarlas alfabéticamente~No aclara el contenido.|Repetirlas al final~No ofrece definición.
2Una respuesta da un lugar y una hora de cita. El visitante repite correctamente la hora pero menciona otra sede.|¿Qué precisas?|Ubicación y cómo llegar~Es la información mal entendida.|Hora sin indicar sede~Ya la comprende.|Motivo de la cita~No se advierte confusión en eso.
2La consulta incluye costo y duración. La guía confirma gratuidad pero no trae fechas.|¿Qué respuesta conserva el alcance de la guía?|Es gratuito, hay que consultar duración~Distingue certeza de pendiente.|Es gratuito y se resuelve hoy~Agrega un plazo.|Falta saber costo y duración~Ignora la gratuidad.
2Una fila es para recoger documentos y otra para presentar solicitudes. Una persona viene a retirar un certificado ya emitido.|¿A dónde se orienta?|Recogida de documentos~El producto ya existe.|Presentación de solicitudes~El trámite ya se inició.|Ambas filas en orden~No hay segundo trámite.
`,
);
series(
  2,
  "Alcance de la respuesta",
  "Reserva y pertinencia",
  "Verifica qué se pide, qué se autoriza y qué parte se puede separar.",
  `
2Un resumen público admite cifras por barrio pero excluye domicilios individuales.|¿Qué dato encaja?|Total por barrio~Es agregado.|Dirección sin nombres~Conserva el domicilio.|Listado por vivienda~Reduce el nivel de agrupación.
2El titular autoriza a un tercero para recoger una copia, sin facultad de cambiar los datos de contacto.|¿Qué solicitud excede el permiso?|Actualizar el teléfono~Modifica datos.|Recoger la copia indicada~Es la autorización.|Confirmar lugar de retiro~Solo busca orientación.
2Una sala de espera muestra códigos de turno para evitar exponer asuntos personales.|¿Qué se anuncia al llamar a la siguiente persona?|Código y módulo~Orienta sin describir el caso.|Nombre y diagnóstico~Divulga información personal.|Código y deuda~Revela el asunto.
2El portal indica consulta pública del estado general y autenticación para el detalle. La persona no se ha autenticado.|¿Qué puede ver ahora?|Etapa general~Se define como pública.|Documentos adjuntos~Son detalle.|Historial de contactos~Requiere autenticación.
2Se solicitó una decisión motivada y la respuesta solo informa que se recibió la solicitud.|¿Qué recibió la persona?|Un acuse~Confirma la entrada.|Una decisión motivada~No hay razones ni decisión.|Una negativa de fondo~No resuelve sobre lo pedido.
2El permiso para usar un número se limita a avisos de una cita. Se planea una encuesta ajena a ella.|¿Qué falta antes de usarlo en la encuesta?|Habilitación para el nuevo fin~El permiso actual es limitado.|Confirmar la hora de cita~No amplía la finalidad.|Cambiar el nombre de la encuesta~El propósito sigue igual.
2Se remite una respuesta a un buzón equivocado. El procedimiento exige avisar al responsable de incidentes y conservar constancias.|¿Qué registro es pertinente?|Hora y destino efectivo~Describe lo sucedido.|Solo destino previsto~Oculta el error real.|Únicamente la nueva respuesta~Falta la traza del incidente.
2Una copia para consulta reemplaza los números privados por bloques negros que pueden retirarse al editar.|¿Qué riesgo persiste?|Recuperación del texto~La capa oculta sigue presente.|Pérdida del original~Se trabajó sobre copia.|Falta de código de turno~No afecta el ocultamiento.
`,
);
series(
  3,
  "Lectura del kardex",
  "Naturaleza del movimiento",
  "Separa entradas, salidas, ubicación y compromisos.",
  `
1Se despachan diez rollos de la bodega hacia consumo definitivo.|¿Qué movimiento registra la bodega?|Salida~Disminuye la existencia.|Ingreso~Sería recepción.|Reserva~El despacho ya ocurrió.
1Los útiles continúan en el estante pero están comprometidos para mañana.|¿Qué saldo disminuye de inmediato?|Libre para asignar~Existe un compromiso.|Físico contado~Siguen allí.|Total recibido del mes~La historia no cambia.
2La ficha expresa resmas y el conteo está en hojas. Cada resma tiene 500 hojas.|¿Con qué operación conviertes hojas en resmas equivalentes?|Dividir entre 500~Agrupa hojas por resma.|Multiplicar por 500~Convierte en sentido inverso.|Restar 500~Retira solo una resma.
2Un vale autoriza 20 lápices y el receptor acredita 18. La salida se registra según entrega efectiva.|¿Qué queda por entregar de ese vale?|2 lápices~Veinte menos dieciocho.|18 lápices~Son los entregados.|20 lápices~Ignora el recibo.
2Un artículo está en tránsito entre dos sedes propias. El informe consolida también lo que va en camino.|¿Qué cambia por el solo viaje?|Ubicación declarada~Se identifica en tránsito.|Total consolidado~Sigue dentro de la entidad.|Costo de adquisición original~El traslado no lo modifica.
2La tarjeta prevé 40 unidades y el conteo físico arroja 43.|¿Qué diferencia se investiga?|Sobrante de 3~El conteo supera el registro.|Faltante de 3~Invierte los valores.|Ingreso confirmado de 3~La causa sigue sin determinar.
2El lector identifica el mismo código al escanear dos paquetes diferentes. El código corresponde a la referencia comercial.|¿Qué permite concluir?|Comparten referencia~El código describe tipo de producto.|Son el mismo paquete~No es identificador individual.|Tienen igual fecha de compra~No consta en el código.
2La regla ordena usar primero el lote con vencimiento más próximo. A llegó antes, B vence primero.|¿Cuál se entrega primero?|B~Prima el vencimiento.|A~Aplica orden de llegada.|Mitad de cada uno~No agota el primero en vencer.
`,
);
series(
  3,
  "Soportes y unidades",
  "Conciliación de cantidades",
  "Expresa todos los datos en la unidad que pide el informe.",
  `
2La compra indica dos docenas y la recepción detalla 23 unidades.|¿Qué queda pendiente?|Una unidad~Dos docenas son veinticuatro.|Dos unidades~Confunde docenas con faltantes.|Una docena~Solo falta una pieza.
2Un paquete abierto conserva siete sobres y los cerrados contienen diez. Hay tres cerrados y uno abierto.|¿Qué número verificar contra kardex por unidad?|37~Treinta más siete.|40~Trata el abierto como lleno.|27~Descuenta un paquete cerrado.
2La caja pesa 12 kg llena y 2 kg vacía. Se reporta peso neto del contenido.|¿Qué peso se registra?|10 kg~Descuenta el envase.|12 kg~Incluye el envase.|14 kg~Suma dos veces el envase.
2Un registro duplica una salida de cinco unidades. El error se revierte una sola vez.|¿Cómo cambia el saldo?|Aumenta en cinco~Se neutraliza la resta duplicada.|Baja en cinco~Se agrega una tercera salida.|Aumenta en diez~Se anula también la salida válida.
2La ficha mide disponibilidad por pares completos. Hay cinco guantes izquierdos y tres derechos.|¿Cuántos pares se pueden entregar?|3~Limita el lado derecho.|4~Agrupa sin mirar el lado.|5~Faltan dos derechos.
2Una orden cubre 16 unidades. Se reciben ocho el lunes y seis el martes.|¿Qué fracción está pendiente?|2 de 16~Se han recibido catorce.|6 de 16~Es la segunda recepción.|8 de 16~Omite el martes.
2El acta de baja identifica el equipo B con placa 001. En la mesa hay otro del mismo modelo con placa 010.|¿Qué permite ejecutar la baja correcta?|Localizar la placa 001~Es el bien autorizado.|Usar la placa 010~El modelo coincide, el bien no.|Elegir por antigüedad~No es el criterio del acta.
2El informe pide referencias distintas. Hay dos colores con el mismo código y uno con otro código. El catálogo cuenta por código.|¿Cuántas referencias hay?|Dos~Son dos códigos distintos.|Tres~Cuenta colores.|Una~Omite otro código.
`,
);
series(
  4,
  "Trayecto y receptor",
  "Cadena de custodia",
  "Ubica quién conserva el envío en cada tramo.",
  `
1La guía identifica a quien recibe y a quien transporta el sobre.|¿Qué campo acredita la recepción final?|Firma del receptor~Acredita el último paso.|Firma del conductor~Prueba transporte.|Sello de origen~Indica expedición.
1La dirección cambió y el ocupante anterior se trasladó. No se entregó el paquete.|¿Qué describe la visita?|Destinatario trasladado~Es la causa observada.|Recibido a satisfacción~El paquete no se entregó.|Rechazo del destinatario~La persona ya no reside allí.
2La portería admite cartas ordinarias pero exige autorización escrita para las reservadas. Solo hay una llamada de aprobación.|¿Qué se necesita para dejar una reservada?|Constancia escrita~La llamada no la sustituye.|Segunda llamada~Repite el mismo medio.|Firma del conductor~No autoriza a portería.
2Un aviso indica entregar en el anexo norte y la guía antigua señala el edificio central. El protocolo obliga confirmar cambios con origen.|¿Con quién se valida el cambio?|Oficina remitente~Es el origen.|Vigilante del anexo~Solo controla acceso.|Cualquier visitante~No confirma instrucciones.
2En tránsito se encuentra roto el precinto. La guía pide detener la entrega y reportar al supervisor sin abrir.|¿Qué acción respeta la custodia?|Aislar y reportar~Evita nueva manipulación.|Contar el contenido~Requiere abrir.|Cambiar el sello y continuar~Borra evidencia de la novedad.
2Una ruta exige marcar llegada y confirmar recepción por separado. El GPS prueba llegada a las 08:30.|¿Qué falta para confirmar entrega?|Constancia del destinatario~El GPS no identifica al receptor.|Coordenadas del destino~Ya se registró la llegada.|Hora de salida~No prueba recepción.
2El recibo tiene nombre y fecha pero omite hora. Se reclama atención dentro de una franja de 30 minutos.|¿Qué aspecto queda sin probar?|Entrega dentro de la franja~No consta la hora.|Fecha del recibo~Está escrita.|Nombre declarado~Ya figura.
2Un oficio incluye una respuesta y un anexo con otro destino. El protocolo separa envíos por sede.|¿Cuántas guías se preparan?|Dos~Cada sede necesita su guía.|Una~Mezcla destinos.|Tres~No hay tercera sede.
`,
);
series(
  4,
  "Rutas de entrega",
  "Secuencia y margen",
  "Considera el trayecto de regreso solo cuando el servicio lo requiere.",
  `
2El recorrido es origen, plaza, biblioteca y origen. Cada tramo tarda diez minutos.|¿Cuándo regresa quien sale a las 08:40?|09:10~Recorre tres tramos.|09:00~Solo llega a biblioteca.|09:20~Cuenta cuatro lugares como tramos.
2La sede A cierra a las 12:00 y B a las 13:00. A las 11:40 se tarda 15 min hasta cualquiera y otros 15 entre ambas. Descarga inmediata.|¿Qué orden permite ambas entregas?|A y B~Llega 11:55 y 12:10.|B y A~Llega tarde a A.|Cualquiera~El orden sí condiciona A.
2Una ruta sin peaje tarda 36 min. La directa toma 25 min más espera fija de 14.|¿Cuál ahorra tiempo?|Sin peaje por 3 min~Directa suma 39.|Directa por 11 min~Olvida la espera.|Sin peaje por 14 min~Toma la espera como ahorro.
2Las salidas son cada 20 minutos desde las 07:10. El paquete queda listo a las 07:34.|¿Qué salida alcanza primero?|07:50~La de 07:30 ya salió.|07:40~No pertenece a la serie.|08:10~Hay una anterior viable.
2La distancia total de ida es 12 km y se han recorrido tres cuartas partes.|¿Cuánto falta para llegar?|3 km~Falta un cuarto.|9 km~Es el tramo recorrido.|6 km~Es la mitad.
2Una lista de paradas exige ir a Caja antes que a Archivo. Almacén debe ser la última.|¿Qué recorrido sirve?|Caja, Archivo, Almacén~Respeta ambos requisitos.|Archivo, Caja, Almacén~Invierte las dos primeras.|Caja, Almacén, Archivo~No termina en Almacén.
2El plan concede cinco minutos por sobre para conseguir la firma. Hay siete sobres con receptores diferentes.|¿Qué tiempo reservar solo para firmas?|35 min~Siete por cinco.|12 min~Suma dos magnitudes distintas.|30 min~Deja una firma fuera.
2Entregar en recepción toma 3 min. Subir al despacho toma 4 más y es obligatorio para el sobre cerrado.|¿Qué tiempo asignar al sobre cerrado?|7 min~Suma el desplazamiento adicional.|4 min~Omite la recepción.|3 min~Omite subir.
`,
);
series(
  5,
  "Acuerdos del equipo",
  "Relevo verificable",
  "Relaciona compromiso, responsable y evidencia de cierre.",
  `
1El acta señala que Archivo entregará el listado el martes.|¿A quién corresponde producirlo?|Archivo~Es el área asignada.|Secretaría de la reunión~Registra acuerdos.|Quien recibe~Es destinatario.
1Se confirmó la lectura del mensaje pero nadie asumió la tarea.|¿Qué falta para formalizar el relevo?|Aceptación del encargo~Leer no equivale a asumir.|Constancia de lectura~Ya existe.|Segundo envío idéntico~No asigna la tarea.
2Dos áreas reportan resultados incompatibles con cortes de fechas distintas. Se requiere una comparación del mismo período.|¿Qué se acuerda primero?|Corte único~Iguala el intervalo.|Promedio de cifras~Mezcla períodos.|Mayor de ambos datos~No asegura comparabilidad.
2El relevo debe incluir responsable, estado y próximo paso. La nota dice Archivo revisa el caso pendiente.|¿Qué dato conviene hacer explícito para continuar después de la revisión?|Acción posterior~No se indica qué sigue.|Área revisora~Ya figura Archivo.|Estado pendiente~Ya se conoce.
2Un acuerdo exige control de una persona distinta de quien prepara la hoja. La misma persona firma dos veces.|¿Qué falta?|Revisión independiente~Debe intervenir otra persona.|Más copias firmadas~No cambia al firmante.|Otro formato~No resuelve la independencia.
2La vocería externa corresponde solo a Comunicaciones. El equipo técnico detecta un error divulgado.|¿Por qué vía se corrige públicamente?|Enviar sustento a Comunicaciones~Es la vocería designada.|Publicar desde cuenta personal~Carece de autorización.|Modificar el archivo interno~No corrige lo divulgado.
2La coordinación pide registrar hechos constatables sobre una demora.|¿Qué anotación sirve?|El archivo llegó a las 09:18~Registra un hecho verificable.|Se demoró por descuido~Infiere una causa.|Parecía desinterés~Es una impresión.
2Se pide soporte verificable del cumplimiento, no solo intención de cumplir.|¿Qué documento aporta ese soporte?|Recibo firmado de entrega~Confirma el hecho.|Cronograma aprobado~Expresa un plan.|Solicitud de recursos~Es una gestión previa.
`,
);
series(
  5,
  "Prioridad compartida",
  "Coordinación operativa",
  "Distingue una regla explícita de una preferencia personal.",
  `
2Se asigna primero la tarea con vencimiento más cercano. A vence mañana y B hoy. A se recibió ayer.|¿Cuál inicia primero?|B~Rige el vencimiento.|A~Aplica antigüedad.|Cualquiera~No hay empate.
2La instrucción pide resolver primero bloqueos de otras tareas. Un informe espera un dato y hay una lectura sin dependencias.|¿Qué se atiende primero?|Suministrar el dato~Desbloquea el informe.|La lectura~No libera otros pasos.|Archivar el informe~Aún está incompleto.
2Un tablero marca en azul el trabajo en curso y en naranja lo que espera información. El trámite se detiene porque falta una cifra externa.|¿Qué color corresponde?|Naranja~Depende de un dato.|Azul~No puede avanzar.|Ambos~Solo hay un estado vigente.
2El canal de urgencias es llamada seguida de registro por escrito. Se realizó la llamada.|¿Qué cierra el protocolo?|Dejar constancia escrita~Completa el segundo paso.|Repetir la llamada~Duplica el primer paso.|Esperar al siguiente comité~No es el canal indicado.
2La única impresora tiene turno de quince minutos por persona. Tres personas esperan y empieza ahora la primera.|¿Cuánto espera la tercera para empezar si usan todo el turno?|30 min~Dos turnos previos.|45 min~Es el final de la tercera.|15 min~Es la espera de la segunda.
2El grupo adopta decisiones por más de la mitad de seis votos válidos.|¿Cuántos votos favorables bastan como mínimo?|Cuatro~Supera tres.|Tres~Solo iguala la mitad.|Cinco~También bastan cuatro.
2Un acuerdo deja dos tareas simultáneas de 9 y 13 min. El cierre exige ambas.|¿Qué ahorro supone frente a hacerlas en serie?|9 min~En serie son 22 y en paralelo 13.|13 min~Es la duración paralela.|4 min~Es la diferencia entre tareas.
2Se admite sugerir mejoras, pero para cambiar el formato se exige aprobación del líder.|¿Qué puede hacer el equipo antes del aval?|Presentar una propuesta~No cambia el formato activo.|Distribuir la nueva versión vigente~La aprobación sigue pendiente.|Retirar el formato anterior~Anticipa el cambio.
`,
);
series(
  6,
  "Ficha ficticia de oferta",
  "Alcance de la evidencia",
  "Busca la ficha exacta y distingue información del cargo de condiciones de una convocatoria.",
  `
2Una tabla ficticia registra 18 empleos de planta y una oferta separada anuncia 4 vacantes.|¿Qué cifra se usa para estudiar cupos anunciados?|4~Corresponde a la oferta.|18~Corresponde a planta.|22~Suma categorías distintas.
2Una convocatoria simulada tiene un proceso abierto y uno de ascenso. El aviso solo modifica ascenso.|¿A qué grupo aplica expresamente?|Ascenso~Está nombrado.|Abierto~No aparece.|Ambos~Comparten convocatoria pero difieren en modalidad.
2Dos cargos comparten denominación y código pero tienen grados diferentes.|¿Qué dato los distingue en este ejemplo?|Grado~Es el atributo diferente.|Denominación~Coincide.|Código~Coincide.
2El aviso dice publicación de guía pendiente. Una academia anuncia su propio simulacro el viernes.|¿Qué fecha oficial puede inferirse?|Ninguna de aplicación~Se desconoce la fecha de la prueba.|Viernes~Es fecha privada.|Día anterior al simulacro~No hay tal relación.
2Una ficha incluye propósito y funciones. Se quiere saber para qué existe el empleo en términos generales.|¿Qué parte se consulta primero?|Propósito~Resume la razón del empleo.|Código~Es un identificador.|Grado~No explica la finalidad.
2Una página muestra número de inscritos al cierre preliminar. Se pregunta cuántos superaron requisitos.|¿Qué dato hace falta?|Resultado de verificación~Inscribirse no implica cumplir.|Número de visitas~Mide consultas.|Vacantes ofertadas~No mide admitidos.
2Una tabla dice mínimo de seis meses de experiencia en el supuesto. La persona acredita exactamente seis.|¿Qué concluyes sobre ese componente temporal?|Alcanza el mínimo~La igualdad es suficiente.|Debe superarlo~Confunde mínimo con más de.|Tiene seis meses adicionales~Seis es el total.
2El encabezado de una página repite el cargo anterior y una segunda ficha comienza a mitad de página con nuevo código.|¿Dónde delimitas el inicio de la segunda ficha?|En el nuevo código~Marca el cambio de empleo.|Al inicio de página~Aún sigue la ficha anterior.|En la página siguiente~Perdería parte de la segunda.
`,
);
series(
  6,
  "Comparar documentos de estudio",
  "Lectura crítica",
  "Anota proceso, modalidad, fecha y sección antes de usar una fuente.",
  `
2El anexo simulado enumera cinco etapas pero solo se publicaron fechas para las dos primeras.|¿Cuántas etapas siguen sin fecha publicada?|Tres~Cinco menos dos.|Dos~Son las que tienen fecha.|Cinco~Ignora el calendario parcial.
2Una pregunta ilustrativa de otro concurso usa tres alternativas. La guía del proceso estudiado no especifica el número.|¿Qué se puede trasladar con prudencia?|La práctica de comparar opciones~Es una estrategia de lectura.|El número obligatorio de opciones~No está confirmado.|El peso de cada opción~No surge del ejemplo.
2La edición inicial de un aviso indica sala 4 y una corrección posterior cambia solo la sala a 2.|¿Qué sede interna rige dentro del supuesto?|Sala 2~Es la corrección expresa.|Sala 4~Fue corregida.|Ambas salas~No se agrega una sede.
2Una vacante es para jornada completa y otra para jornada parcial. El informe las cuenta por puestos, sin ponderar horas.|¿Cuántos puestos reporta?|Dos~Cuenta vacantes individuales.|Uno y medio~Pondera jornadas.|Uno~Excluye la parcial.
2Se ofrecen 9 cupos entre tres sedes. Solo se conocen cuatro en la sede sur.|¿Qué puede afirmarse del resto?|Cinco suman las otras sedes~Es la diferencia total.|Cada sede tiene tres~El sur ya tiene cuatro.|Cinco son de la sede norte~Falta conocer el reparto.
2El resumen de estudio no indica fuentes. La ficha oficial del supuesto trae requisitos precisos.|¿Cuál permite comprobar la exigencia académica literal?|La ficha correspondiente~Contiene el texto de la exigencia.|El resumen sin referencias~No permite rastrear el origen.|Otro empleo con igual nombre~Podría tener requisitos diferentes.
2Un gráfico de práctica dice 75 % de aciertos en 20 preguntas de entrenamiento.|¿Qué se deduce del ejercicio?|15 aciertos~Tres cuartas partes de veinte.|75 puntos oficiales~No hay equivalencia oficial.|15 vacantes~Se confunde entrenamiento y oferta.
2Una lista de funciones contiene apoyar la preparación de informes. No menciona su aprobación.|¿Qué actividad cuenta con respaldo textual?|Colaborar en el informe~Es apoyo en preparación.|Aprobar por sí solo~No se desprende del verbo apoyar.|Autorizar su difusión~Es otra atribución.
`,
);

series(
  0,
  "Control de ventanilla",
  "Secuencias de recepción",
  "Separa las horas de entrada, tramitación y salida antes de contar.",
  `
3El libro marca 0198. Se reciben dos cartas, se anula la segunda sin reutilizar su código y entra una tercera.|¿Qué identificador conserva la anulada?|0200~Después de 0199 se asignó 0200.|0199~Es la primera carta.|0201~Es la tercera.
3El prefijo identifica el canal y ambos comparten contador. Tras P009 entra correo E, luego papel P y de nuevo E.|¿Qué código lleva el papel nuevo?|P011~El correo ocupa 010.|P010~Separa contadores.|E011~Usa canal ajeno.
3La bandeja muestra nueve mensajes. Dos son reintentos técnicos del mismo original ya incluido. Otros dos, de igual título, son asuntos distintos.|¿Cuántos ingresos de negocio hay?|7~Solo excluye dos reintentos.|5~Descarta también títulos iguales.|8~Retira un solo reintento.
3El servidor está dos minutos adelantado. Marca 08:31 al recibir un mensaje. Una carta ingresa a las 08:30 del reloj correcto.|¿Cómo se ordenan por tiempo real?|Correo un minuto antes~Su ingreso real fue a las 08:29.|Carta un minuto antes~Usa la marca sin corregir.|Carta tres minutos antes~Suma el adelanto.
3Un escrito pide copia del plano y reparación de una vía. El protocolo exige un expediente por escrito y una asignación por materia.|¿Qué se crea?|Un expediente y dos asignaciones~Hay dos materias y un escrito.|Dos expedientes y dos asignaciones~Divide el original.|Un expediente y una asignación~Omite una materia.
3El contador de salida va en 0147 y el de entrada en 0200. Sale una respuesta a la entrada 0198 y llega una solicitud.|¿Qué queda en los dos contadores?|0148 y 0201~Cada libro avanza una vez.|0199 y 0201~Usa la referencia como salida.|0148 y 0200~Omite la entrada.
3Un formulario valida año de cuatro cifras, guion y consecutivo de cinco. La fuente indica año 2026, número 48.|¿Qué valor conserva ambos campos?|2026-00048~Tres ceros completan cinco posiciones.|26-00048~Acorta el año.|2026-0048~El consecutivo tiene cuatro posiciones.
3Hay dos copias idénticas y un alcance que agrega una firma. Se informa cantidad de versiones diferentes y de ejemplares recibidos.|¿Qué par se reporta?|2 versiones y 3 ejemplares~La firma distingue el alcance.|1 versión y 3 ejemplares~Omite la firma.|3 versiones y 3 ejemplares~Duplica la versión común.
3Un oficio anuncia 2 anexos de tres páginas y otro de una. Faltan las dos últimas páginas de un anexo largo.|¿Cuántas páginas llegaron y cuántos anexos completos?|5 páginas y 2 completos~Llegaron 3 + 1 + 1.|5 páginas y 3 completos~Hay un anexo parcial.|4 páginas y 2 completos~Omite la página del parcial.
3Se etiquetan por canal efectivo. Hay seis impresos en mostrador, dos originados en web, y cuatro ingresos digitales, uno escaneado de papel.|¿Qué proporción ingresó en mostrador?|60 %~Seis sobre diez sin cambiar por origen.|40 %~Quita los creados en web.|70 %~Suma el escaneo.
3Una bitácora asigna prioridad solo cuando coincide solicitud urgente y aval válido. Hay siete urgentes de las que dos carecen de aval. Hay otras tres ordinarias avaladas.|¿Cuántas son prioritarias?|5~Siete urgentes menos dos sin aval.|8~También suma ordinarias avaladas.|7~Incluye urgentes sin aval.
3La bandeja admite archivos de hasta 5 MB cada uno y 9 MB por envío. No se fraccionan archivos.|¿Qué envío se admite?|5 y 4 MB~Ambos límites se cumplen.|6 y 2 MB~Se excede el máximo individual.|5 y 5 MB~Suma diez.
3Al cierre figuran 32 recibos emitidos. Tres son reimpresiones y falta emitir el recibo de dos entradas. A cada ingreso le corresponde un original.|¿Cuántos ingresos hubo?|31~Treinta y dos menos tres más dos.|29~Solo cuenta los documentados.|34~No descuenta reimpresiones.
3La secuencia de revisión es cotejo, asignación y acuse. Verificar la dirección debe anteceder al acuse pero seguir a la asignación.|¿Qué precede inmediatamente al acuse?|Verificar la dirección~Solo cabe entre asignación y acuse.|Asignación~Queda un paso intermedio.|Cotejo~Es el inicio.
3Se registran por separado correos y archivos adjuntos. Dos correos incluyen cada uno una copia del mismo plano y dos fotos. Las cuatro fotos son distintas.|¿Cuántos archivos adjuntos distintos hay por contenido?|5~Un plano común y cuatro fotos.|6~Repite el plano.|7~Agrega los dos mensajes.
3Una carta se dirige a Crédito y en copia a Cobro. El directorio asigna la gestión a quien recibe como principal, y el seguimiento a las copias.|¿Qué distribución respeta los roles?|Crédito gestiona y Cobro sigue~Mantiene principal y copia.|Cobro gestiona y Crédito sigue~Invierte destinos.|Ambas gestionan en paralelo~Duplica gestión.
3La cola se organiza por hora y en empate por menor código. A entra a las 08:11 con 40, B 08:10 con 42 y C 08:11 con 39.|¿Cuál es la secuencia?|B, C, A~B es anterior y C desempata.|C, A, B~Ordena solo códigos.|B, A, C~Desempata al revés.
4Se numeran entradas desde 0001 cada enero según hora local. El 31 a las 23:58 el libro va en 0876. El correo X marcado 1 de enero 00:02 viene de un reloj adelantado 5 min. Y llega a las 00:01 locales. El libro de 0876 ya incluye X.|¿Cómo tratar la numeración al procesar Y?|Y recibe 0001 y X conserva registro de diciembre~X llegó 23:57 y ya está incluido.|X recibe 0001 e Y 0002~Usa la hora sin ajustar y repite X.|Y recibe 0877 y X conserva diciembre~No reinicia el libro.
4La regla ficticia permite dos jornadas completas de gestión desde el día abierto siguiente. Hay cierre miércoles y fin de semana. Una entrada se recibe el martes tras el corte y se considera recibida la próxima jornada abierta.|¿Qué día termina la segunda jornada de gestión?|Lunes siguiente~Se recibe jueves, cuentan viernes y lunes.|Viernes~Cuenta el jueves o ignora el corte.|Martes siguiente~Omite una jornada adicional.
4Cada asunto usa código raíz y cada ampliación una letra. Un reenvío idéntico solo deja huella. Tras raíz 88 llegan una ampliación de 87 que ya tenía A, un reenvío de 88 y un asunto nuevo.|¿Qué marcas nuevas corresponden aparte de la huella?|87-B y 89~Continúa la serie de 87 y avanza una raíz.|87-A y 89~Repite la letra.|87-B y 90~Convierte el reenvío en raíz.
4Se registra un archivo por contenido distinto y una evidencia por transmisión completa. A llega con X,Y. B con Y,Z. C falla antes de llegar. El reintento de C sí trae Z y X.|¿Qué balance queda confirmado?|3 archivos y 3 evidencias~La unión es X,Y,Z y hay tres llegadas completas.|6 archivos y 3 evidencias~Duplica archivos.|3 archivos y 4 evidencias~Cuenta también la fallida.
4Se deben cubrir 3 materias. Norte resuelve agua y luz, Sur luz y aseo, Centro solo agua. Agua debe ir a Centro por excepción territorial y cada materia se asigna una vez con mínimo de oficinas.|¿Qué reparto procede?|Centro agua, Sur luz y aseo~Cumple excepción usando dos oficinas.|Norte agua y luz, Sur aseo~Ignora territorio.|Centro agua, Norte luz, Sur aseo~Usa una oficina adicional.
4En un turno se reciben 28 originales. Un cuarto llega incompleto. Dos de estos se completan antes del corte. De los restantes incompletos, tres admiten trámite provisional. Todo completo se tramita.|¿Cuántos pueden tramitarse al corte?|26~Veintiún completos iniciales más dos y tres.|24~Omite dos subsanados.|23~No usa las tres excepciones.
4El visor muestra mensajes en orden descendente. Antes del corte de 12:00 inclusive hay que contar primeras llegadas por referencia, incluidas las luego corregidas. Filas del día 12:02 A, 12:00 B, 11:58 A, 11:57 B, 11:54 C retirada, 11:50 C inicial. Se excluyen retiradas al corte.|¿Qué primeras horas se reportan?|11:57 y 11:58~Sobreviven B y A con sus primeras llegadas.|11:58 y 12:00~Toma la última B.|11:50, 11:57 y 11:58~Incluye la retirada.
4Un archivo comprimido pesa 4 MB y contiene tres documentos de 2 MB. Hay otro documento de 3 MB fuera del archivo. El límite tras extraer es 8 MB. Un documento interior duplica exactamente otro interior y la regla elimina duplicados antes del control.|¿Qué tamaño se compara con el límite?|7 MB~Quedan dos de 2 y uno de 3.|9 MB~Incluye el duplicado.|11 MB~Suma el contenedor además del contenido único.
4Se aceptan cambios de sede por portal autenticado hasta las 15:00. Inicial Norte. A las 14:40 portal indica Sur. A las 14:55 correo pide Centro. A las 15:01 portal pide Oriente. Se preservan todos los mensajes.|¿Qué destino está vigente y cuántas solicitudes de cambio se conservan?|Sur y tres~Solo Sur cumple canal y corte. Se conservan todas.|Centro y tres~El correo no es canal autorizado.|Sur y una~Confunde vigencia con conservación.
4Se usan tickets de tres cifras. Un lote reserva 098 a 104 inclusive. El 100 es prueba y los dos últimos quedan anulados. Ya se usaron 098 y 101. Se asigna el menor libre sin reutilizar anulaciones.|¿Qué dos tickets siguen en orden?|099 y 102~Descarta 100, 101, 103 y 104.|099 y 100~Incluye la prueba.|102 y 105~Omite el hueco 099.
4Una mesa resuelve 6 entradas por hora durante 3 horas. En la segunda hora dedica un tercio del tiempo a una falla. Hay 20 entradas iniciales y llegan 5 nuevas, dos de ellas reintentos de la cola inicial sin trabajo adicional.|¿Cuántas quedan por resolver?|7~Son 23 distintas menos las 16 atendidas en tres horas (6 + 4 + 6).|9~Cuenta dos reintentos como nuevos.|5~Ignora la falla.
4Una carta pide anexos P, Q y R. La copia digital solo incluye P y Q. La física trae Q y R. Q digital tiene firma válida y Q físico es borrador. Se requiere una sola versión válida por anexo y registrar todos los orígenes.|¿Qué integra el paquete de consulta?|P y Q digitales, R físico, con ambas procedencias de Q~Completa el conjunto manteniendo la firma y el rastro.|P digital, Q y R físicos con procedencia~Escoge el borrador.|P, Q y R válidos sin mencionar el Q físico~Suprime un origen.
`,
);
series(
  1,
  "Decisiones de archivo",
  "Valoración y traslado",
  "Ubica el disparador de cada plazo y comprueba las condiciones de traslado por separado.",
  `
3Una tabla ficticia fija un año desde cierre y tres desde traslado. Se cerró en mayo de 2022 y se trasladó en octubre de 2023.|¿Cuándo cumple los tres años en central?|Octubre de 2026~El disparador es el traslado.|Mayo de 2026~Suma plazos sin ver el traslado.|Octubre de 2025~Cuenta dos años.
3Un índice enumera ocho documentos. Tres tienen anexo, dos de esos anexos son mapas. Se registran documentos y anexos por separado.|¿Cuántas entradas de índice se requieren?|11~Ocho documentos y tres anexos.|13~Suma de nuevo los dos mapas.|8~Omite anexos.
3La carpeta A ocupa folios 1 a 65 y B continúa hasta 103 sin huecos.|¿Cuántos folios integran B?|38~Desde 66 hasta 103 inclusive.|37~Resta los extremos sin incluir el inicial.|39~Repite el 65.
3Un expediente de 430 folios se organiza en tomos de hasta 200 sin repartir una pieza final de 60. Los primeros 370 sí pueden repartirse.|¿Qué distribución mantiene la pieza íntegra y llena primero el tomo inicial?|200, 170 y 60~Reserva la pieza al final.|200, 200 y 30~Parte la pieza.|185, 185 y 60~No llena primero el inicial.
3El inventario incluye cajas 01 a 12. Llegan todas menos 04 y aparece una segunda marcada 07.|¿Qué informa un conteo con identificación?|12 cajas y una referencia ausente~La repetida compensa el número físico.|11 cajas sin repetición~Hay otra 07.|12 referencias distintas~Falta 04.
3Se toman las posiciones 3, 7, 11 y así sucesivamente hasta 30.|¿Cuántos registros entran en la muestra?|7~El último seleccionado es 27.|8~El siguiente sería 31.|10~Usa intervalos de tres.
3Una unidad consulta 18 cajas del archivo central y retorna 12. Cuatro del saldo están autorizadas a continuar prestadas.|¿Cuántas faltan por devolver sin prórroga?|2~Quedan seis y cuatro se prorrogan.|6~Incluye prorrogadas.|4~Solo cuenta prórrogas.
3Un cierre se registra el 31 de marzo. El supuesto cuenta tres meses calendario completos a partir del mes siguiente.|¿Qué meses se computan?|Abril, mayo y junio~Son los tres meses siguientes.|Marzo, abril y mayo~Incluye el mes de cierre.|Mayo, junio y julio~Omite abril.
3La tabla de selección ficticia ordena conservar una de cada cuatro carpetas completas y todas las incompletas. Hay 24 completas y 3 incompletas.|¿Cuántas se conservan?|9~Seis de la muestra más tres obligatorias.|6~No suma las obligatorias.|7~Aplica el factor a todo.
3En un depósito hay tres módulos con cuatro estantes cada uno. Dos estantes están bloqueados. Cada estante apto recibe seis cajas.|¿Cuál es la capacidad útil?|60 cajas~Diez estantes por seis.|72 cajas~Incluye bloqueados.|66 cajas~Solo descuenta uno.
3Hay un lote de diez imágenes. Dos están borrosas, una de ellas además recortada. Se exige repetir una sola vez cada imagen defectuosa.|¿Cuántas capturas nuevas se hacen?|2~La recortada ya está entre las dos.|3~Duplica una imagen.|1~Solo cuenta la doble falla.
3Un inventario se ordena por serie y luego por año ascendente. Entradas B-2020, A-2022, A-2019.|¿Qué registro ocupa el centro?|A-2022~A-2019 abre y después sigue la misma serie.|B-2020~Ordena solo por año.|A-2019~Es el primero.
3Las carpetas se nombran área, serie y secuencia de tres posiciones. Área 02, serie 17 y secuencia siguiente a 099.|¿Qué etiqueta se genera?|02-17-100~Mantiene claves y avanza secuencia.|02-18-000~Cambia la serie.|2-17-100~Reduce el área.
3Dos documentos se cotejan por fecha y número de acta. El primero indica sesión 8 del día 12 y el segundo, firmado el 14, también documenta sesión 8 del día 12.|¿Qué comparación permite agruparlos por sesión?|Acta 8 y día 12~Ambos describen la misma sesión.|Acta 8 y día 14~Confunde firma con sesión.|Solo día 12~Omite el número de acta.
3Un archivo histórico recibe las series permanentes que terminaron su fase central. X permanente sigue en gestión, Y permanente acaba central, Z temporal termina central.|¿Cuál es candidata al traslado descrito?|Y~Reúne disposición y etapa.|X~Permanece en gestión.|Z~No es permanente.
3Un expediente electrónico tiene diez enlaces. Tres se rompen y se recuperan dos. Se pide porcentaje de enlaces funcionales final.|¿Qué proporción se informa?|90 %~Nueve de diez funcionan.|70 %~Estado previo a recuperar.|80 %~Toma dos rotos como permanentes.
3El plan exige cotejo y firma. De 14 cajas, 10 cotejadas, ocho de estas firmadas y otras dos firmadas sin cotejo.|¿Cuántas siguen pendientes de alguna condición?|6~Solo ocho cumplen ambas.|4~Cuenta únicamente falta de cotejo.|2~Solo cuenta cotejadas sin firma.
4La tabla del ejercicio exige dos años completos desde último cierre y traslado en diciembre si hay inventario. Cierre inicial marzo de 2022, reapertura en 2023 y nuevo cierre enero de 2024. El inventario se firma en febrero de 2027.|¿Primera ventana viable?|Diciembre de 2027~Los dos años vencen en 2026, pero en diciembre falta la firma.|Diciembre de 2026~No hay inventario firmado.|Febrero de 2027~No es ventana de traslado.
4Hay 24 carpetas numeradas. Se seleccionan múltiplos de 4 y además 03, 08, 20 y 21 por criterio especial. La 12 está retenida y no sale hoy.|¿Cuántas salen sin duplicar?|7~Seis regulares, dos adicionales y una retenida.|9~Suma las cuatro especiales y descuenta una.|8~No retira la retenida.
4Tres tomos continuos cubren 1 a 150, 151 a 300 y 301 a 377. Un anexo no foliado no cuenta. En el segundo faltan físicamente 204 y 205 y en el último hay una hoja extra numerada 330 bis.|¿Cuántas hojas foliadas están presentes?|376~De 377 resta dos y suma la bis.|375~No suma la bis.|377~Cuenta además el anexo sin foliar.
4Se reciben 11 cajas de 16 carpetas, excepto una con 9. Antes de cotejar se apartan dos cajas llenas por humedad. Cuatro carpetas del resto están prestadas y solo llevan testigo.|¿Cuántas carpetas físicas se cotejan ahora?|133~Ocho cajas completas y nueve menos cuatro.|137~Cuenta los testigos como carpetas.|140~Trata como llena la caja parcial.
4Un código cambia de serie S1 a S2 para aperturas desde julio. Los anteriores solo migran si se reabren y existe acta. A se abrió en junio y reabrió en agosto sin acta. B abre en julio. C abrió en abril, reabrió en julio con acta.|¿Qué integra S2?|B y C~B entra directamente y C por excepción completa.|A, B y C~A no tiene acta.|Solo B~Olvida la migración de C.
4El depósito conserva una copia de consulta por referencia y todas las versiones firmadas distintas. R tiene borradores A y B, dos copias idénticas de la firma C y otra firma D. Además hay una copia de consulta diferenciada. Se excluyen borradores.|¿Cuántas piezas integra la colección descrita?|3~Una de consulta más C y D.|4~Duplica C.|2~Omite la de consulta.
4Se transfieren carpetas sin mezclar series en una misma caja, máximo siete por caja. Hay 15 de A con una en préstamo y 11 de B con tres inmovilizadas. Solo viajan disponibles.|¿Cuántas cajas se necesitan?|4~Catorce de A exigen dos y ocho de B otras dos.|3~Veintidós exceden veintiún cupos.|5~No excluye el préstamo de A.
4En el ejercicio las cajas permanecen dos años en gestión y cinco en central. El traslado real ocurrió ocho meses después del primer plazo. Un bloqueo posterior añade seis meses solo a central.|¿Cuánto pasa desde cierre hasta cumplir ambas fases?|8 años y 2 meses~Siete años más catorce meses.|7 años y 6 meses~Olvida el traslado tardío.|7 años y 8 meses~Ignora el bloqueo.
4Una muestra exige 20 % por serie redondeando hacia arriba, mínimo dos por serie. A tiene 6, B tiene 13 y C tiene 4. Se excluyen dos carpetas de B antes de calcular.|¿Cuántas se seleccionan?|7~A aporta dos, B tres y C dos.|6~No aplica el mínimo a C.|5~Agrupa antes de calcular.
4Un índice carga lotes indivisibles de ocho documentos. Se esperan 52. Cuatro ya están cargados, dos adicionales no se pueden cargar por daño y las fichas de novedad no ocupan cupo.|¿Cuántos ciclos y cuántos cupos vacíos habrá en el último?|6 ciclos y 2 vacíos~Son 46 pendientes aptos sobre 48 plazas.|6 ciclos y ninguno vacío~Incluye los dañados.|7 ciclos y 4 vacíos~Usa los 52 originales.
4Un préstamo puede renovarse dos veces por siete días cada vez. El inicial vence el día 8. La primera prórroga se concede el 6, pero se suma al vencimiento. La segunda se rechaza. Se devuelve el 19.|¿Qué demora se registra en días corridos?|4 días~Vence el 15 y regresa el 19.|6 días~Cuenta desde la solicitud de prórroga.|0 días~Supone válida la segunda.
4En un fondo hay 48 registros. Una cuarta parte son copia. De los originales, un tercio está en revisión. De las copias, dos se admiten por tener nota única. Se consulta lo original libre más esas dos copias.|¿Cuántos registros se consultan?|26~Treinta y seis originales menos doce y más dos.|24~Omite las dos notas únicas.|34~Descuenta un tercio del fondo completo y añade dos.
`,
);

series(
  2,
  "Atención con condiciones",
  "Comunicación y acceso",
  "Organiza qué información se puede mostrar, a quién y por qué medio.",
  `
3Una persona pide copia y corrección. Se puede copiar hoy, pero corregir exige concepto.|¿Qué respuesta distingue alcances?|Ofrecer copia y explicar el concepto pendiente~Diferencia gestiones.|Prometer ambas hoy~Falta concepto.|Aplazar todo hasta concepto~La copia está disponible.
3El módulo A atiende con cita, B sin cita hasta mediodía y C solo pagos. Son las 11:50 y se necesita orientación sin cita.|¿Qué módulo recibe?|B~Admite orientación y sigue abierto.|A~Exige cita.|C~Solo cobra.
3El asesor ofrece ayuda en pantalla o lectura en voz alta. Hay datos privados y la sala está llena. La persona prefiere audio.|¿Qué alternativa satisface ambas condiciones?|Lectura en espacio privado~Respeta preferencia y privacidad.|Lectura en la fila~Revela datos.|Pantalla pública~No cubre ni privacidad ni audio.
3Una encuesta admite una respuesta por visitante. Llegan 23 respuestas de las cuales dos visitantes respondieron dos veces cada uno.|¿Cuántos visitantes distintos participaron?|21~Se excluye una repetición por persona.|19~Elimina ambas respuestas de cada una.|22~Corrige un solo duplicado.
3Solo se admiten citas completas de 20 min entre 9 y 11, con media hora de mantenimiento al inicio.|¿Cuántas citas consecutivas caben?|4~Hay 90 minutos útiles.|5~Se exceden diez minutos.|6~Omite mantenimiento.
3En una fila alternan dos turnos ordinarios y uno especial. El primer turno es ordinario y abre el ciclo.|¿Qué clase de turno ocupa el lugar 14?|Segundo ordinario del ciclo~Tras doce quedan dos posiciones.|Especial~Se ubica en múltiplos de tres.|Primer ordinario del ciclo~Es el lugar 13.
3El módulo envió 36 avisos, nueve rebotaron y tres de estos se entregaron al reintentar.|¿Qué fracción quedó sin entrega?|6 de 36~Quedan seis rebotes efectivos.|9 de 36~No actualiza los reintentos.|3 de 36~Cuenta recuperados.
3El permiso permite consultar el valor total y la fecha, pero excluye titular y detalle. El informe muestra las cuatro columnas.|¿Qué exportación se autoriza?|Total y fecha~Son los dos campos permitidos.|Fecha y titular~Titular excluido.|Total y desglose~Incluye detalle.
3El ciudadano solicita constancia de envío. El registro muestra creación, firma y despacho. La entrega sigue pendiente.|¿Qué hito satisface exactamente la solicitud?|Despacho~Acredita envío sin afirmar recepción.|Firma~Aún puede faltar salida.|Entrega~Exigiría un hito posterior.
3La regla es responder en el canal elegido y usar respaldo si falla. Se eligió portal y como respaldo llamada. El portal informa error definitivo.|¿Qué secuencia procede?|Documentar fallo y llamar~Se activa el respaldo acordado.|Llamar a un vecino~No es respaldo autorizado.|Marcar respuesta leída~No hubo entrega.
3Para activar apoyo se requiere solicitud expresa o necesidad detectada con aceptación. Hay necesidad detectada, sin confirmación todavía.|¿Qué paso completa el criterio?|Ofrecer y confirmar aceptación~Falta consentimiento en la segunda vía.|Registrar rechazo~No se ha pronunciado.|Activar sin consultar~No hay solicitud expresa.
3La sede ofrece 40 fichas. Tras entregar 32 se reservan seis de las restantes para citas aplazadas.|¿Cuántas quedan de libre asignación?|2~Ocho restantes menos seis.|8~Incluye reserva.|6~Mide la reserva.
3Una guía pública permite explicar el procedimiento pero prohíbe anticipar el fallo. Una persona pregunta si ganará y qué sigue.|¿Qué orientación encaja?|Explicar pasos y aclarar que falta decisión~Responde dentro del alcance.|Pronosticar según casos previos~Anticipa un resultado.|Omitir incluso los pasos~Sí son públicos.
3El mensaje debe indicar acción y plazo sin tecnicismos. Se requiere aportar copia antes del viernes.|¿Qué versión cumple?|Traiga la copia antes del viernes~Incluye acción y límite.|Presente la copia el viernes~Cambia el plazo.|Complete el trámite a tiempo~No precisa la acción.
3Una ficha distingue reclamo por demora, petición de copia y sugerencia de mejora. El usuario pide que le envíen una copia del informe sobre demoras.|¿Qué categoría recoge el objeto solicitado?|Petición de copia~Busca el documento.|Reclamo por demora~La demora es el tema del informe.|Sugerencia de mejora~No propone cambio.
3La llamada se corta tras confirmar el nombre pero antes del segundo factor obligatorio. El guion permite orientación general sin verificación.|¿Qué se puede retomar de inmediato al reconectar?|Orientación general~No necesita identificación completa.|Lectura del saldo personal~Falta el segundo factor.|Cambio de dirección~Es una operación privada.
4Se publican totales salvo grupos menores de cinco. También se oculta otro grupo cuando el total permitiría deducir el pequeño. A tiene 3, B 8 y C 12. Debe mantenerse el total y publicarse el grupo más grande posible.|¿Qué cifras se muestran?|Total 23 y C 12~A y B quedan juntos sin revelar A.|Total 23, B 8 y C 12~Permite despejar A.|Total 23 y B 8~Se puede publicar un grupo mayor.
4Una fila tiene dos casos urgentes de 9 min, tres ordinarios de 6 y un intérprete desde las 10:20 para el tercer ordinario. Se inicia a las 10:00 con urgentes y se respeta el orden. Tras el segundo ordinario hay pausa de 4 min.|¿Cuándo comienza el tercero ordinario?|10:34~Dieciocho más doce y pausa. Ya hay intérprete.|10:30~Omite pausa.|10:24~No cubre los turnos previos.
4Los turnos 1 a 30 tienen cita salvo múltiplos de cinco. Se ausentan 7, 10 y 11. Se cuenta asistencia solo de quienes tenían cita.|¿Cuántos asistentes con cita hay?|22~Veinticuatro citados menos dos ausentes con cita.|21~El 10 no tenía cita.|27~Cuenta también personas sin cita.
4El reporte cuenta respuestas completas antes de 16:00 inclusive. A recibe parte a 15:50 y resto 16:01. B recibe todo 16:00. C recibe todo 15:30 pero el mensaje rebota y solo llega a 16:05.|¿Quién cumple?|Solo B~Cae en el límite y la entrega fue completa.|A y B~A termina tarde.|B y C~C rebota y no llega a tiempo.
4Un extracto tiene cinco páginas. La 2 es privada íntegra, la 4 contiene un dato que sí puede suprimirse y la 5 es copia idéntica de la 1. El ejercicio pide divulgar una sola vez todo contenido permitido.|¿Qué versión se entrega?|1, 3 y 4 depurada~Se conserva lo separable y se excluye duplicado.|1 y 3~Omite parte divulgable de 4.|1, 3, 4 depurada y 5~Duplica la primera.
4Se ofrecen cuatro franjas de 15 min por hora. Desde las 08:00 hasta las 11:00 hay dos franjas cerradas. Dos visitantes consumen dos franjas cada uno y los demás una.|¿Cuántas personas como máximo se atienden incluyendo las dos largas?|8~Diez franjas útiles menos cuatro y más dos personas.|6~Solo cuenta las citas cortas.|10~Trata todas como cortas.
4Se admiten respuestas impresas o accesibles por audio. La oficina abre hasta las 15:30. La persona solo puede llegar 15:25 y necesita 10 min para retirar. Aceptó audio por canal verificado a partir de las 16:00.|¿Qué plan es viable?|Audio verificado a las 16:00~Respeta canal y disponibilidad.|Impreso desde las 15:25~Acabaría tras cierre.|Audio verificado a las 15:30~Es antes de la franja aceptada.
4El ejercicio fija cuatro días de atención contados desde el día siguiente al ingreso. Se ingresa lunes. Martes y miércoles abren, jueves cierra, viernes abre y el fin de semana solo el sábado presta servicio y cuenta.|¿Qué día agota el plazo?|Sábado~Martes, miércoles, viernes y sábado.|Viernes~Cuenta el ingreso o incluye jueves.|Lunes siguiente~Omite sábado.
4Una encuesta de 45 respuestas tiene cinco inválidas. De las válidas, 30 son favorables. La meta es 80 % de válidas sin aumentar el denominador.|¿Cuántas desfavorables deberían convertirse para alcanzar la meta?|2~Se necesitan 32 de 40.|6~Calcula meta sobre 45.|8~Cuenta las desfavorables admisibles.
4Se deben orientar tres gestiones. A y B requieren interpretación. B y C requieren espacio privado. El intérprete solo dispone de dos turnos y la sala privada también de dos. Cada gestión usa un turno.|¿Dónde se hace coincidir ambos recursos?|En B solamente~A usa solo intérprete y C solo sala.|En A y B~No quedará sala para C.|En B y C~Faltará intérprete para A.
`,
);
series(
  3,
  "Existencias en movimiento",
  "Cálculo de disponibilidad",
  "Convierte a una sola unidad y evita descontar dos veces un movimiento.",
  `
3Hay 54 carpetas, doce reservadas. Se consumen nueve de la reserva.|¿Qué cantidad queda libre?|42~Quedan 45 físicas y tres reservadas.|33~Resta dos veces nueve.|45~Incluye reserva pendiente.
3El pedido recibido son cinco cajas de 24 menos una caja rechazada. Se distribuyen 37 piezas.|¿Qué saldo aceptado queda?|59~Noventa y seis menos 37.|83~Incluye la caja rechazada.|61~Resta 35.
3El depósito tiene doce cajas de ocho. Se distribuye un tercio y se apartan diez más para inspección.|¿Cuántas quedan utilizables?|54~Noventa y seis menos 32 y diez.|64~Olvida inspección.|22~Parte del tercio distribuido.
3La demanda diaria es 17. Hay 80 útiles y se mantiene reserva de nueve.|¿Cuántos días completos pueden cubrirse sin tocarla?|4~Setenta y uno cubre cuatro bloques.|5~Requeriría 85.|3~Aún se puede cubrir otro.
3Se requieren 128 etiquetas. El proveedor entrega en tiras de 15. Hay 11 etiquetas sueltas.|¿Cuántas tiras adicionales como mínimo?|8~Faltan 117, ocho tiras dan 120.|9~Ignora las sueltas.|7~Solo añade 105.
3El registro empieza en 50, suma 12, resta 9 y revierte 4 de esa salida.|¿Qué saldo da?|57~La salida neta fue cinco.|49~Resta otra vez las cuatro.|53~No revierte.
3El costo simulado por paquete de 20 es 40 puntos. El de 12 cuesta 27.|¿Cuál tiene menor costo unitario y cuánto ahorra por pieza?|El de 20 por 0,25~Compara 2 frente a 2,25.|El de 12 por 13~Compara costos globales.|El de 20 por 2~Es el costo unitario, no ahorro.
3En un estante caben ocho cajas de diez. Hay seis llenas y una con siete.|¿Cuántas piezas faltan para capacidad total?|13~Ochenta menos 67.|10~Omite espacio en la caja parcial.|23~Descuenta una llena de más.
3De treinta bienes, nueve tienen mantenimiento y tres de esos nueve ya volvieron. No hay otras salidas.|¿Qué disponibilidad porcentual existe?|80 %~Quedan 24 de 30.|70 %~No incorpora retornos.|90 %~Solo descuenta tres.
3Se envían siete unidades a cada una de seis sedes. Dos sedes devuelven tres unidades cada una.|¿Qué consumo neto resulta?|36~Cuarenta y dos menos seis.|39~Solo descuenta una devolución.|48~Suma devoluciones al consumo.
3La política pide un mínimo de diez y pedido cuando el saldo sea estrictamente inferior. Se empieza con 24 y salen dos diarias.|¿En qué día se activa por primera vez?|Octavo~El séptimo deja diez y el octavo ocho.|Séptimo~Igualar no activa.|Noveno~Ya se activó antes.
3Una caja trae seis rollos de 25 m. Se desperdician dos metros al abrir cada rollo.|¿Qué longitud total se aprovecha?|138 m~Seis por veintitrés.|148 m~Descuenta una sola merma.|150 m~No descuenta nada.
3Hay setenta hojas azules y 43 blancas. Cada carpeta necesita tres azules y dos blancas.|¿Qué limita y cuántas carpetas completas resultan?|Blancas, 21~Azules permiten 23 y blancas 21.|Azules, 23~No alcanzan blancas.|Blancas, 22~Falta una blanca.
3Se recibe lote A en enero, vence en noviembre. B llega en marzo y vence en septiembre. Se consumen primero los próximos a vencer, en empate por llegada. C llega en abril y vence en septiembre.|¿Qué secuencia se sigue?|B, C, A~Septiembre antes que noviembre y B llegó antes.|A, B, C~Ordena por llegada.|C, B, A~Invierte el desempate.
3Un local necesita 14 unidades y tiene 6. El otro posee 20 y debe conservar 13.|¿Qué déficit queda tras mover el máximo permitido?|1~Puede ceder siete de las ocho necesarias.|0~Usaría parte de la reserva.|7~Es el traslado posible.
3Se cuentan 33 envases, nueve sellados sin usar y el resto vacíos retornables. Cada bandeja admite seis vacíos.|¿Cuántas bandejas se llenan?|4~Veinticuatro vacíos entre seis.|5~Incluye sellados.|3~Queda capacidad para otra.
4Se abren 120 piezas con 18 ya reservadas. Salen 12 de la reserva y 14 libres. De las restantes, cinco libres se deterioran. Se requieren 90 libres con compras en decenas.|¿Pedido mínimo en piezas?|10~Quedan 83 libres y faltan siete.|20~Descuenta dos veces reserva consumida.|0~Usa saldo físico sin separar reserva y deterioro.
4Un kit usa dos bandas, tres hojas y un sello. Hay 57 bandas, 80 hojas y 32 sellos. Se inmovilizan cuatro hojas y siete sellos. Se apartan tres kits completos de lo útil para otra sede.|¿Cuántos kits adicionales se ofrecen?|22~Los topes útiles son 28, 25 y 25. Resta tres.|25~No aparta kits.|23~Redondea hojas hacia arriba e ignora sellos.
4Dos lotes de 36 y 24 unidades. Del primero se inmoviliza un sexto. Del segundo se devuelve un cuarto al proveedor. Se asigna la mitad del total apto y se guardan cinco de lo restante.|¿Cuánto queda libre?|19~Treinta más dieciocho son 48. La mitad menos cinco.|24~Olvida la reserva.|25~Usa el total bruto.
4Para completar 55 piezas hay 7. Paquete A da 12 por 21 puntos y B da 20 por 34. Se admiten mezclas sin fraccionar. Se busca mínimo costo para las faltantes.|¿Qué combinación conviene?|4 A~Cubre 48 por 84 puntos.|2 B y 1 A~Cubre 52 pero cuesta 89.|1 B y 2 A~Cuesta 76 pero aporta solo 44.
4El conteo muestra 103 útiles y siete dañadas. El registro marca 117. Se prueba una salida omitida de nueve y un retorno de dos sin registrar. Las dañadas siguen en el libro.|¿Qué diferencia física queda tras ajustar?|Cero~Registro 117 − 9 + 2 y físico 103 + 7 coinciden.|Faltan siete~Excluye dañadas.|Sobran dos~Olvida el retorno.
4Cada pedido tarda tres días completos. Durante ellos se usan 8, 11 y 9 unidades. Deben quedar 12 justo antes de recibir. Hay ahora 44 de las que seis ya están prometidas para otra entrega inmediata.|¿Qué cobertura adicional se requiere hoy?|2 unidades~Se necesitan 40 y quedan 38 disponibles.|Ninguna~Usa 44 brutas.|6 unidades~Toma el compromiso como déficit.
4Un traslado por cajas de ocho debe dejar al menos 30 en origen y llevar destino a 25 o más. Origen tiene 61 y destino 9. Solo dos cajas están selladas y se exige sello.|¿Qué movimiento cumple?|Dos cajas~Deja 45 y eleva a 25 con dos sellos.|Tres cajas~Falta sello para la tercera.|Una caja~Destino queda en 17.
4Hay 75 litros en envases de 5. Dos envases quedan en cuarentena y otro se derrama parcialmente, conservando 3 litros útiles. Se sirven raciones de 2 litros sin desechar sobrantes entre envases.|¿Cuántas raciones completas se sirven?|31~Quedan 63 litros para 31 raciones.|32~Ignora parte del derrame.|30~Excluye los tres litros aprovechables.
4Un pedido de 16 unidades cuesta 200 puntos antes de aplicar descuento del 10 % y después sumar un recargo fijo de 12 puntos por traslado. Hay cuatro muestras sin uso. Todo el costo se reparte entre las unidades útiles.|¿Cuántos puntos carga cada unidad útil?|16~El costo es 192 y se reparte en doce.|12~Divide por 16.|15~Omite traslado.
4Se auditan códigos del 101 al 140. Se cuentan los terminados en 0 o 5, salvo equipos fuera de sede 110, 125 y 133. Además se incluye el equipo 102 por reclamo.|¿Cuántos códigos se revisan?|7~Ocho programados menos dos aplicables más uno adicional.|6~Excluye también 133.|9~No resta ausentes.
`,
);

series(
  4,
  "Recorridos con novedades",
  "Razonamiento espacial y temporal",
  "Traza cada parada y comprueba si el límite se refiere a llegada o a cierre.",
  `
3Desde la oficina se avanza tres cuadras al este y cinco al norte. Luego se regresa una al sur.|¿Dónde termina respecto al origen?|Tres al este y cuatro al norte~La última resta una norte.|Tres al este y seis al norte~Suma sentidos opuestos.|Cuatro al este y tres al norte~Intercambia ejes.
3La sede queda a 18 km por vía directa o a 23 por desvío. Se va por desvío y vuelve por vía directa.|¿Qué exceso hay frente a ida y vuelta directas?|5 km~Solo cambia un tramo.|10 km~Aplica desvío dos veces.|41 km~Es el total.
3Se recorre medio circuito en 18 min a velocidad constante. Desde la mitad se detiene 5 min antes de completar el circuito.|¿Duración total?|41 min~Dos mitades más pausa.|46 min~Duplica pausa.|36 min~Ignora pausa.
3Un mensajero lleva 14 paquetes, entrega cinco, recoge tres y entrega otros cuatro.|¿Con cuántos regresa?|8~Se restan nueve y suman tres.|5~Olvida la recogida.|2~Resta recogidas.
3La primera entrega debe preceder a la devolución de su recibo. Hay una recogida obligatoria entre ambas y una visita de cierre posterior.|¿Qué ocupa la tercera posición?|Devolver recibo~Sigue a la recogida intermedia.|Recogida~Es la segunda.|Visita de cierre~Va al final.
3La salida se adelanta 15 min y el viaje se alarga 12. Se esperaba llegar 10:20.|¿Nueva llegada?|10:17~Hay adelanto neto de tres.|10:23~Invierte signos.|09:53~Resta ambos cambios.
3El transporte admite máximo 20 kg y cuatro paquetes. Se cargan tres de 5 kg.|¿Qué adición aprovecha toda la capacidad?|Uno de 5 kg~Queda un cupo y cinco kilos.|Dos de 2,5 kg~Excede cupos.|Uno de 6 kg~Excede peso.
3El receptor puede delegar por escrito solo en su equipo. A es del equipo sin autorización, B es de otra oficina autorizado y C del equipo con escrito.|¿Quién puede recibir?|C~Reúne ambas condiciones.|B~Está fuera del equipo.|A~No tiene autorización.
3Cada una de cinco sedes recibe tres sobres y devuelve un solo comprobante consolidado.|¿Cuántas piezas documentales circulan entre ida y retorno?|20~Quince sobres más cinco comprobantes.|30~Supone un recibo por sobre.|15~No cuenta retornos.
3La guía pesa 35 g y el contenido 215. El límite de la tarifa reducida incluye empaque y admite hasta 250 g inclusive.|¿Qué margen queda sin cambiar tarifa?|0 g~Suma exactamente el máximo.|35 g~Excluye guía.|1 g~Ya no hay holgura.
3El edificio tiene dos accesos. El sur es 6 min más corto pero exige espera de 8. El norte no exige espera.|¿Qué acceso conviene por tiempo?|Norte por 2 min~La espera supera el ahorro.|Sur por 6 min~Omite espera.|Norte por 8 min~Omite ahorro.
3Se transportan dos sobres restringidos y tres ordinarios. El control exige dos firmas por restringido y una por ordinario.|¿Cuántas firmas completar?|7~Cuatro más tres.|5~Usa una por envío.|8~Invierte cantidades.
3El vehículo recorre 15 km en 30 minutos sin paradas. Mantiene el ritmo por otros 18 minutos.|¿Qué distancia total alcanza?|24 km~Suma nueve kilómetros.|33 km~Suma minutos como distancia.|9 km~Solo calcula el tramo nuevo.
3El folleto de ruta exige código de destino y talla de paquete. La sede es 008 y tamaño mediano M. El separador es barra.|¿Qué etiqueta evita pérdida de información?|008/M~Conserva tres posiciones y talla.|8/M~Pierde dos ceros.|008-M~Cambia el separador.
3El recorrido cierra al entregar la última pieza y retornar al origen. La última entrega ocurre 13:48 y el retorno toma un cuarto de hora.|¿Qué hora se registra como cierre?|14:03~El regreso cruza la hora.|13:48~Falta retornar.|14:13~Añade 25 minutos.
3La cobertura se mide por sedes únicas visitadas. La ruta A, B, C, A, D cubre un directorio de cinco sedes.|¿Cobertura?|80 %~Cuatro sedes de cinco.|100 %~Cuenta A dos veces.|60 %~Retira ambas visitas a A.
4El origen conecta con A en 12 min y con B en 16. De A a B son 19 y de B a A 10. Cada entrega demora 4. A debe terminar a las 09:34 y B a las 09:30. Se sale 09:00.|¿Qué orden sirve?|B y A~Termina B a 09:20 y A a 09:34.|A y B~Termina B a las 09:39.|Ninguno~El límite de A admite igualdad.
4Hay tres sobres para X y dos para Y. Solo Y recibe desde las 14:00. Desde origen a X son 9 min, de X a Y 11. Las firmas toman 2 min por sobre. Se sale 13:30.|¿Cuándo termina la entrega en Y tras pasar por X?|14:04~Llega 13:56 y espera cuatro minutos antes de firmar.|14:00~No suma las firmas en Y tras esperar.|13:56~Solo calcula llegada.
4Se debe cruzar un puente a las horas en punto o medias. Se sale 08:12, se viaja 13 min y el control tarda 6 antes de cruzar. El tramo posterior toma 8 y el cruce es instantáneo.|¿Cuándo se llega?|09:08~A las 08:31 ya pasó el cruce de media hora.|08:38~No cabe el control antes de 08:30.|08:39~No espera el cruce programado.
4Un paquete puede permanecer 70 min bajo custodia móvil. El reloj corre desde 09:05. El viaje habitual dura 28 por sentido y la fallida toma 6. El regreso ahora tarda 9 más.|¿Cuándo termina y con qué margen?|10:16, excede 1 min~Suma 28 + 6 + 37 contra 70.|10:07, sobran 8~Omite la novedad de retorno.|10:10, sobran 5~Omite atención fallida.
4Se prestan dos carros de 12 kg. Piezas indivisibles de 9, 8, 4 y 3 kg. La pieza de 9 no puede ir con la de 4.|¿Qué carga permite un único viaje?|9 con 3 y 8 con 4~Ambos llegan a doce.|9 con 4 y 8 con 3~Excede límite y restricción.|9 con 8 y 4 con 3~Primer carro supera doce.
4Se verifica una guía con 20 entregas. Cinco vuelven sin receptor, tres se intentan nuevamente y dos de esos tres resultan exitosos. Se conserva un recibo por entrega final.|¿Cuántos recibos de éxito y visitas totales?|17 y 23~Quince éxitos iniciales más dos. Hubo tres visitas más.|18 y 23~Uno de los reintentos falla.|17 y 22~Omite la visita fallida.
4Dos personas salen juntas desde puntos opuestos de una ruta de 15 km a 4 y 6 km por hora. Tras una hora, la más rápida se detiene y la otra sigue.|¿Cuánto tarda el encuentro desde la salida?|2 h 15 min~Tras una hora faltan cinco kilómetros a cuatro por hora.|1 h 30 min~Supone movimiento continuo de ambas.|1 h 15 min~Solo cuenta la segunda fase.
4La ruta contempla tres visitas de 7 min y cuatro tramos de 9. La segunda se cancela y un solo trayecto de 13 reemplaza los dos cercanos a ella. Se añade un control de 4 min.|¿Qué tiempo se ahorra?|8 min~Ahorra siete de visita y cinco de trayecto, menos cuatro.|12 min~Olvida control.|3 min~Ignora ahorro en ruta.
4Cada parada tiene hora de cierre y exige 5 min para descargar. A espera hasta 12:10, B hasta 12:20. De origen a A hay 10 min y de A a B 8. Se exige A antes de B.|¿Última salida del origen?|11:52~B exige salir 28 min antes. A acaba 12:07.|11:55~Cumple A pero B termina 12:23.|11:57~No alcanza a descargar en ambas.
4Se sellan lotes de hasta cuatro sobres con destino común, sin mezclar reservados con ordinarios. A recibe cinco ordinarios y dos reservados, B tres reservados y uno ordinario.|¿Cuántos sellos de lote como mínimo?|5~A necesita dos más uno y B uno más uno.|3~Agrupa los once sin distinguir.|4~Un grupo de A excedería capacidad.
`,
);
series(
  5,
  "Turnos y acuerdos",
  "Coordinación con restricciones",
  "Separa precedencias, dependencias y decisiones que requieren confirmación.",
  `
3Hay 15 tareas. Una persona resuelve el doble que la otra. Se completan todas con reparto exacto.|¿Qué reparto ocurrió?|10 y 5~Tres partes iguales de cinco.|9 y 6~La razón es uno y medio.|12 y 3~Cuadruplica.
3Un equipo fija dos revisiones por producto. Hay seis productos y cuatro revisiones ya registradas.|¿Cuántas revisiones faltan?|8~Doce menos cuatro.|2~Cuenta una por producto.|12~No resta lo realizado.
3La persona A prepara, B verifica y C autoriza. B está ausente y C puede sustituirla solo si otra persona autoriza.|¿Qué reparto mantiene separación?|A prepara, C verifica y D autoriza~Cada función queda separada.|A prepara y verifica, C autoriza~No existe esa sustitución.|A prepara, C verifica y autoriza~C acumula las dos últimas.
3El equipo envía alertas cada 12 min y actualiza el tablero cada 18. Ambas tareas coinciden a las 09:00.|¿Cuándo vuelven a coincidir por primera vez?|09:36~Treinta y seis es múltiplo común mínimo.|09:30~Suma frecuencias.|09:18~La alerta no coincide.
3De un grupo de ocho personas se ausentan tres. El acuerdo requiere asistencia de dos tercios del grupo total.|¿Qué falta para sesionar?|Una persona~El mínimo entero es seis y hay cinco.|Ninguna~Cinco no alcanza dos tercios.|Dos personas~Seis sí bastan.
3Un tablero muestra tres bloqueadas, siete activas y dos finalizadas. Se liberan dos bloqueadas y se completan tres activas.|¿Cuántas activas quedan?|6~Siete más dos menos tres.|4~Olvida las liberadas.|9~No resta cierres.
3Una actividad necesita autorización y material. La autorización llega el lunes. El material, el miércoles. Se inicia al día siguiente de cumplir ambos.|¿Qué día empieza?|Jueves~El segundo requisito llega miércoles.|Martes~Solo cuenta autorización.|Miércoles~Debe esperar un día.
3Dos equipos reportan 17 y 14 casos atendidos, seis en colaboración reportados por ambos.|¿Cuántos casos distintos se atendieron?|25~Treinta y uno menos seis.|31~Duplica colaboración.|19~Resta dos veces los compartidos.
3La reunión dura 45 min. Se reservan 9 para acuerdos y se reparten los restantes entre cuatro equipos por igual.|¿Cuánto corresponde a cada equipo?|9 min~Treinta y seis entre cuatro.|11 min~No deja nueve para acuerdos.|12 min~Divide entre tres.
3Se debe producir, revisar y aprobar una minuta. Las observaciones se reciben tras revisar y deben incorporarse antes de aprobar.|¿Qué orden conserva la dependencia?|Producir, revisar, ajustar, aprobar~Ajusta tras comentarios.|Producir, ajustar, revisar, aprobar~Ajusta antes de observar.|Producir, revisar, aprobar, ajustar~Aprueba sin ajustes.
3Faltan diez tareas. Se asignan en rondas a A, B y C en ese orden, una por turno.|¿Quién recibe la décima y cuántas acumula?|A con cuatro~Tras tres rondas reinicia A.|C con cuatro~C recibe la novena.|A con tres~Falta sumar la última.
3El objetivo es responder 80 casos entre cuatro personas. Tres completan 19, 22 y 18.|¿Qué carga alcanza exactamente la meta?|21~Ochenta menos 59.|20~Usa reparto teórico.|19~Subestima el faltante en dos.
3Una reunión a las 14:00 se retrasa 25 minutos. El cierre fijo es 15:00 y se mantienen 10 min para conclusiones.|¿Qué queda para debatir?|25 min~Sesenta menos 25 y diez.|35 min~No aparta conclusiones.|45 min~El retraso no es de cinco.
3Una tarea se considera cerrada con entrega y confirmación. Hay ocho entregas, seis confirmadas y otras dos solicitudes aún no atendidas.|¿Cuántas no están cerradas?|4~Dos sin confirmar y dos sin atender.|2~Cuenta solo las pendientes de atención.|6~Son las cerradas.
3El auxiliar puede resolver consultas comunes y debe escalar conflictos de interés. Una consulta corriente afecta un trámite propio.|¿Qué acción sigue la excepción?|Informar el conflicto y escalar~La excepción desplaza la regla común.|Resolver por ser común~Ignora la relación personal.|Cerrar sin informar~No activa el escalamiento.
3Un relevo exige dejar el próximo responsable y la evidencia en una carpeta compartida de acceso limitado. Está el nombre pero el archivo sigue en el equipo personal.|¿Qué falta para que el relevo disponga de la evidencia?|Guardar soporte en carpeta autorizada~Ya hay responsable pero falta acceso.|Publicar el archivo con acceso abierto~Rompe la restricción.|Agregar otro responsable~No entrega evidencia.
4Cuatro tareas A, B, C y D. A tarda 6 min y habilita B de 10 y C de 8 en paralelo. D necesita ambas y dura 4. C se retrasa 5 por una aclaración.|¿Duración mínima?|23 min~Seis más el mayor de diez y trece más cuatro.|20 min~Ignora la aclaración.|33 min~Serializa ramas paralelas.
4Una persona puede trabajar 35 min y otra 25. Tareas indivisibles de 20, 18, 15 y 7 min. La de 20 requiere a la primera.|¿Qué reparto permite terminarlas?|Primera 20 y 15, segunda 18 y 7~Se agotan 35 y 25.|Primera 20 y 7, segunda 18 y 15~La segunda supera 25.|Primera 20 y 18, segunda 15 y 7~La primera supera 35.
4Un comité de once requiere presencia de siete y dos tercios favorables entre votos emitidos, sin abstenciones en el denominador. Asisten ocho y dos se abstienen.|¿Qué mínimo favorable permite aprobar?|4 votos~Hay cuórum y se cuentan seis votos.|6 votos~Usa ocho asistentes para la proporción.|5 votos~Usa el umbral de asistencia.
4En una rotación de A, B, C y D, cada ausencia se salta sin consumir turno. B falta solo en la primera ronda y D solo en la segunda. La tercera ronda es completa.|¿Quién cubre el octavo turno efectivo?|B~Las dos primeras rondas aportan seis y sigue A, B.|D~Supone rondas de cuatro siempre.|A~Es el séptimo.
4El informe inicial tiene 24 tareas y doce completadas. Se agregan seis nuevas y se anulan dos pendientes iniciales. La meta exige al menos 75 % sobre el conjunto vigente.|¿Cuántos cierres adicionales hacen falta?|9~Quedan 28 tareas, objetivo 21 y hay doce.|6~Usa total inicial.|11~No descuenta anulaciones.
4Se envía a cada equipo un resumen y a cada líder una alerta. Hay cinco equipos y cuatro líderes porque uno lidera dos. Un líder recibe una sola alerta, aunque coordine varios equipos. Dos equipos comparten buzón pero mantienen resúmenes separados.|¿Cuántas piezas se preparan?|9~Cinco resúmenes y cuatro alertas.|8~Fusiona resúmenes por buzón.|10~Duplica alerta al líder común.
4Dos ventanillas resuelven 4 y 6 casos por hora. Trabajan dos horas. La más rápida dedica media hora a reunión y dos casos son revisados por ambas, incluidos en sus cifras.|¿Cuántos casos únicos terminan a ritmo uniforme?|15~Ocho más nueve menos dos.|17~Duplica compartidos.|18~Ignora reunión.
4Se escalan demoras superiores a 30 min descontando suspensión formal. A tardó 42 con 12 suspendidos, B 37 con 5 suspendidos, C 33 con 5 de pausa sin aval.|¿Cuáles se escalan?|B y C~Tiempos válidos 30, 32 y 33.|Solo B~Descuenta pausa no avalada.|A, B y C~Incluye igualdad.
4Hay 16 reclamos. Se asigna la mitad a Norte. Sur recibe la mitad del resto y Centro lo demás. Norte devuelve dos por conflicto, que se reparten por igual entre las otras dos áreas.|¿Cómo quedan Norte, Sur y Centro?|6, 5 y 5~El reparto inicial 8, 4, 4 cambia en dos casos.|8, 4 y 4~Es previo al conflicto.|6, 6 y 4~Concentra las dos reasignaciones.
4Para un control deben participar dos personas diferentes del autor. A es autor, B está habilitada solo para revisión, C solo para aval y D para ambas. C se ausenta y nadie puede ejercer dos controles en la misma pieza.|¿Cuál es el reparto válido?|B revisa y D avala~Queda cubierto el aval por D.|D revisa y B avala~B carece de habilitación.|D revisa y A avala~Autor no puede intervenir.
`,
);

series(
  6,
  "Oferta de práctica",
  "Contraste de documentos",
  "Todos los códigos y plazos se refieren exclusivamente al ejemplo. Compara la misma población, etapa y vigencia.",
  `
3En una oferta ficticia aparecen 32 puestos totales. Una cuarta parte es de ascenso y la mitad de lo restante corresponde a otra ciudad.|¿Cuántos son abiertos en la ciudad estudiada si solo hay dos modalidades y dos ciudades?|12~Se excluyen ocho de ascenso y se divide 24 entre dos.|16~Incluye ascenso.|8~Es el número de ascenso.
3El cuadro de planta presenta 40 cargos, cinco sin ocupar. La oferta incluye tres de los cinco.|¿Cuántos sin ocupar no figuran en esa oferta?|2~Cinco menos tres.|35~Corresponde a ocupados.|37~Incluye ocupados.
3Un requisito ficticio dice título T y experiencia E, o certificación C como vía completa. X tiene T solo, Y tiene E solo y Z acredita C.|¿Quién satisface alguna vía?|Z~C basta por sí misma.|X~Falta E en la vía ordinaria.|Y~Falta T en la vía ordinaria.
3Dos fichas 101-02 y 101-04 tienen igual denominación. La corrección señala expresamente grado 04 y mantiene los demás requisitos.|¿Qué lectura es válida?|Revisar solo 101-04 por el cambio~El grado delimita alcance.|Modificar ambas fichas~El código común no basta.|Aplicar solo a 101-02~Confunde el grado.
3El portal de ensayo muestra cuatro vacantes por registro y tres registros con códigos diferentes. Un registro no pertenece al municipio elegido.|¿Cuántas vacantes del municipio se observan?|8~Dos registros por cuatro.|12~Incluye otro municipio.|2~Cuenta registros.
3Una guía de ejemplo muestra capítulos 3 a 7 para revisión y excluye el 5. Cada capítulo tiene dos ejercicios.|¿Cuántos ejercicios corresponden a la revisión?|8~Cuatro capítulos incluidos por dos.|10~Incluye el excluido.|6~Omite un extremo.
3El ejemplo define estudio mínimo de 3 semestres concluidos y admite un certificado separado por semestre. Hay documentos de primero, segundo y segundo corregido.|¿Cuántos semestres distintos faltan para ese mínimo?|1~Solo se prueban dos diferentes.|0~Cuenta un corregido dos veces.|2~Omite el segundo certificado válido.
3Una ficha simulada cubre dos áreas. La misión es común y la función 7 solo aplica a pagos. La vacante revisada es de archivo.|¿Qué parte puede tomarse como común?|Misión~Se define transversal.|Función 7~Se limita a pagos.|Ambas~Ignora restricción de área.
3El informe compara 120 inscritos iniciales y 96 verificados. Solo se conoce el total de verificados, sin su resultado.|¿Qué porcentaje fue objeto de verificación?|80 %~Noventa y seis entre 120.|20 %~Es la proporción aún no verificada.|96 %~Usa el conteo como porcentaje.
3Una reforma rige para las ofertas publicadas desde el día 10 inclusive. A se publicó el 9 y actualizó el 12. B se publicó el 10. La fecha original decide.|¿Cuál queda bajo la reforma?|Solo B~Cumple la fecha inicial mínima.|A y B~Usa la actualización de A.|Ninguna~Excluye el propio día 10.
3En el ejercicio se puede usar formación F o acreditación G, pero en ambos casos se precisa experiencia H.|¿Qué combinación por sí sola es suficiente?|G y H~Cumple alternativa y requisito común.|F y G~Falta H.|H sola~Falta una de las dos vías.
3Un temario interno tiene doce apartados comunes y seis específicos. Se dominan ocho comunes y dos específicos en la autoevaluación.|¿Cuántos apartados faltan por revisar?|8~Cuatro de cada grupo.|10~Son los marcados.|6~Solo cuenta la cantidad específica.
3Una convocatoria ficticia abre 10 días y se amplía tres. Una suspensión de dos días dentro del período no consume días de apertura.|¿Cuántos días transcurren contando abiertos y suspendidos?|15~Trece abiertos más dos suspendidos.|13~Cuenta solo abiertos.|11~Resta suspensión.
3El ejemplo exige postular a una única vacante entre las de código A y permite además una de código B. Se eligen A1, A2 y B1.|¿Qué corrección mínima mantiene ambos códigos?|Retirar una A~Queda una por código.|Retirar B1~Sigue el exceso en A.|Retirar ambas A~Se pierde el código A.
3Una tabla distingue fecha de emisión del aviso, de publicación y de efecto. Se emite día 3, publica día 6 y surte efecto dos días después de publicarse.|¿Cuándo empieza a aplicarse?|Día 8~Cuenta dos desde publicación.|Día 5~Parte de emisión.|Día 6~Omite espera.
3El catálogo tiene 24 fichas distribuidas por igual entre tres áreas. En el área elegida la mitad son de otro grado.|¿Cuántas quedan del área y grado seleccionados?|4~Ocho por área y mitad pertinente.|8~Solo filtra área.|12~Solo aplica mitad al catálogo.
4En el ejercicio hay 30 vacantes abiertas y 12 de ascenso. Un ajuste traslada tres de ascenso a abiertas y cancela dos de las abiertas originales. Una tabla histórica aún incluye ambas canceladas.|¿Qué totales vigentes resultan para abiertas y ascenso?|31 y 9~Treinta más tres menos dos, y doce menos tres.|33 y 9~No aplica las cancelaciones.|28 y 12~No aplica el traslado.
4Se exige experiencia ficticia de 12 meses sin duplicar períodos coincidentes. Un certificado cubre enero a agosto y otro junio a noviembre del mismo año. Los meses indicados son completos.|¿Qué resultado produce la unión?|11 meses, falta uno~El conjunto cubre enero a noviembre sin repetir junio a agosto.|14 meses, supera dos~Duplica los tres meses comunes.|10 meses, faltan dos~Omite uno de los extremos.
4El requisito del ejemplo admite dos años de estudio y seis meses de práctica o tres años de estudio. Una excepción válida reduce solo la práctica a tres meses. A tiene dos años y cuatro meses de práctica con excepción. B tiene dos y cinco sin excepción. C tres sin práctica.|¿Qué aspirantes satisfacen la formación o su alternativa?|A y C~A usa reducción y C la vía de tres años.|Solo C~Ignora excepción aplicable.|A, B y C~B no alcanza seis.
4Se publican 16 fichas de dos vacantes cada una. Cuatro fichas se retiran. Dos de las restantes cambian de dos vacantes a una. Tres vacantes vigentes son de otra localidad.|¿Cuántas quedan para la localidad de interés?|19~Doce fichas aportaban 24, se reducen dos y se excluyen tres.|21~Omite reducciones.|23~Resta fichas retiradas como vacantes individuales.
4La guía simulada exige inscripción antes de 17:00 y confirmación dentro de los diez minutos siguientes a inscribirse, aun tras el cierre. X registra 16:55 y confirma 17:05. Y registra 17:00 y confirma 17:02. Z registra 16:48 y confirma 16:59.|¿Quién satisface ambas condiciones?|Solo X~Está antes del corte y confirma en diez exactos.|X y Y~Y no se inscribe antes del cierre.|X y Z~Z tarda once.
4Hay puestos de dos regiones. Norte tiene ocho vacantes abiertas y cuatro de ascenso. Sur tiene el doble de abiertas y la mitad de ascenso que Norte. Se retiran dos abiertas de Sur.|¿Qué fracción final es de ascenso?|6 de 28~Quedan 22 abiertas y seis de ascenso.|6 de 30~No resta las retiradas.|4 de 28~Solo cuenta ascenso de Norte.
4Una ficha base cubre códigos 51 y 52. La circular posterior cambia el anexo de 51, otra cambia el horario de ambos y una última deja sin efecto únicamente el cambio de horario para 52.|¿Qué combinación rige para 52?|Anexo inicial y horario inicial~No cambió su anexo y se revocó el horario nuevo para 52.|Anexo nuevo y horario inicial~El anexo nuevo es de 51.|Anexo inicial y horario nuevo~Ignora la última circular.
4Una oferta de prueba se divide en tres lotes. El segundo tiene tres plazas más que el primero y el tercero duplica al primero. Hay 35 en total. Del tercero se destinan cuatro a otra modalidad.|¿Cuántas permanecen en la modalidad original del tercer lote?|12~Primero ocho, segundo once y tercero dieciséis menos cuatro.|16~No excluye la otra modalidad.|11~Es el segundo lote.
4El informe muestra 72 expedientes, seis repetidos que se retiran. De los únicos, dos tercios ya tienen revisión. Cuatro revisados vuelven a estado pendiente.|¿Cuántos permanecen revisados?|40~Dos tercios de 66 son 44 y se restan cuatro.|44~Ignora reaperturas.|48~Aplica proporción sobre todos y no descuenta retornos.
4Para comparar intensidad en el supuesto, un curso cuenta horas completas de sesión menos pausas y excluye tutorías. Hay cinco sesiones de 3 horas con 12 min de pausa cada una, más 2 horas de tutoría. El mínimo es 15 horas computables.|¿Qué acredita?|14 horas, falta una~Quince horas brutas menos una de pausas.|16 horas, supera una~Incluye tutoría.|15 horas, cumple justo~Ignora pausas.
`,
);
