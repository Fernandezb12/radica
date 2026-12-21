import { bank } from "../bank.ts";
const raw = `0|Asignar el consecutivo|Reconoce el siguiente número disponible sin hacer reservas.|Tras recibir la entrada 411, la solicitud siguiente del mismo año recibe el 412.|¿Qué ocurre si apartas un número?|Se rompe el orden consecutivo de recepción.
0|Dejar constancia|Distingue la hora de recepción de la fecha escrita por el remitente.|El oficio del lunes llega el miércoles a las 10. Esa es la hora de entrada que debe quedar registrada.|¿Cuáles son los datos básicos de la constancia?|Fecha, hora y número único de entrada o salida.
0|Abrir una vigencia|Reconoce el inicio de la serie anual.|La última entrada de diciembre fue 581. El registro inicial del año siguiente es 1.|¿En qué fecha comienza la numeración anual?|El primero de enero.
0|Relacionar anexos|Distingue un documento adjunto del número de hojas.|Un informe de cuatro hojas y una fotografía suman dos anexos.|¿Qué dato permite detectar un adjunto faltante?|La relación de anexos cotejada contra los documentos recibidos.
1|Productor y serie|Identifica quién generó el expediente y qué proceso documenta.|Talento Humano forma una historia laboral que luego consulta Jurídica. La consulta no cambia al productor.|¿Qué distingue al productor del usuario?|El productor genera o reúne documentos en ejercicio de sus funciones.
1|Leer la TRD|Interpreta la fila de una tabla de retención documental de práctica.|Una fila fija gestión 3 y central 4. El paso al central se programa al cumplir el primer periodo según la tabla.|¿Qué debes identificar antes de leer los plazos?|La oficina productora y la serie o subserie aplicable.
1|Transferir al central|Diferencia traslado de custodia y préstamo.|Una caja pasa de la oficina al archivo central según el inventario aprobado. Es una transferencia primaria.|¿Qué conecta la transferencia primaria?|El archivo de gestión y el central.
1|Decidir el destino|Distingue conservación total y selección.|La tabla pide conservar una muestra definida por año. Trasladar el cien por ciento ignoraría esa instrucción.|¿Qué se necesita para seleccionar una muestra?|El criterio aplicable de la tabla y sus anexos.
2|Escuchar la petición|Aclara el motivo de la visita antes de consultar datos.|Ante «vengo por el certificado» comprueba si se quiere pedir uno o retirar uno ya emitido.|¿Cómo evitas presumir el trámite?|Formula una pregunta breve que distinga las necesidades posibles.
2|Explicar el estado|Traduce un término interno sin cambiar su alcance.|Pendiente de firma significa que falta esa actuación. Todavía no indica que el envío se realizó.|¿Remitir implica aprobar?|No. Solo indica el paso de un asunto a otra instancia.
2|Acordar el canal|Elige un medio habilitado que la persona pueda usar.|Si la oficina ofrece teléfono o atención presencial y el usuario no puede desplazarse, acuerda una llamada.|¿Cómo confirmas que el canal funciona?|Comprueba disponibilidad y comprensión con la persona.
2|Cerrar la conversación|Resume la orientación con una acción verificable.|Después de entregar el radicado, explica dónde consultarlo y qué referencia presentar.|¿Qué información evita que alguien empiece de nuevo?|La referencia y el paso siguiente del trámite en curso.
3|Calcular el saldo|Aplica los signos de entradas y salidas en un kárdex.|Había 30 lápices. Entran 5 y salen 9. Quedan 26 según el libro.|¿Qué movimiento disminuye el saldo físico?|Una salida efectiva.
3|Reconciliar el conteo|Reconoce una diferencia antes de proponer ajustes.|El saldo es 26 y hay 28. Sobran dos respecto del libro. Revisa si quedó pendiente registrar una entrada.|¿Cómo identificas un faltante?|El conteo físico resulta menor que el saldo esperado.
3|Reponer a tiempo|Aplica umbral y objetivo como cantidades distintas.|Umbral 5, objetivo 18 y disponibles 4. Se cumple el umbral y se solicitan 14.|¿Cómo se calcula cuánto pedir para alcanzar una meta?|Resta las existencias válidas al objetivo.
3|Separar reservas|Distingue lo comprometido de lo disponible para prometer.|De 30 carpetas, 9 ya están asignadas. Aunque sigan físicamente allí, solo puedes ofrecer 21.|¿Una reserva equivale a una salida?|No. La existencia cambia cuando se entrega el material.
4|Custodiar un sobre|Respeta las condiciones expresas de entrega personal.|Si solo recibe el titular y no está, conserva el sobre cerrado y documenta la novedad según el protocolo.|¿Qué prueba una firma sin autorización?|Puede acreditar una recepción, pero no acredita la facultad para recibir.
4|Priorizar destinos|Ordena visitas con ventanas de atención diferentes.|Si A cierra en diez minutos y B en una hora, comprueba primero si alcanzas A y luego B.|¿Qué debes sumar al planear una visita?|Tiempos de traslado, espera y atención.
4|Cerrar la entrega|Asocia cada envío con su comprobante.|Un recibo incluye los dos códigos de los sobres, la hora y el receptor. Ambos envíos quedan relacionados.|¿Cómo distingues sobres para un mismo destino?|Por su identificador individual.
5|Compartir con criterio|Delimita los datos útiles para el relevo.|El relevo necesita conocer pendientes. Comparte una vista autorizada de la cola y confirma el acceso.|¿Por qué ocultar una columna puede ser insuficiente?|Los datos pueden seguir disponibles en el archivo.
5|Coordinar tareas|Asigna responsabilidades sin duplicar respuestas.|Dos equipos preparan borradores. Designan una persona para consolidar y otra para verificar.|¿Cómo confirmas que una tarea fue asumida?|Deja una asignación visible y solicita confirmación.
5|Resolver diferencias|Contrasta evidencia antes de señalar responsabilidades.|El recibo tiene hora distinta de la bitácora. Revisen los dos soportes y aclaren qué momento describe cada uno.|¿Cómo iniciar una conversación sobre una discrepancia?|Describe hechos observables y pide contrastar los registros.
6|Leer la planta|Distingue cargos existentes y vacantes ofertadas.|Un manual indica siete cargos. La oferta del ejemplo abre dos. La cifra útil para postular es dos.|¿Dónde contrastar una vacante específica?|En la oferta de SIMO y los actos aplicables.
6|Cotejar la ficha|Delimita los requisitos del empleo exacto.|Dos fichas contiguas comparten denominación. Revisa código, grado y sección VII antes del próximo encabezado.|¿Qué evita mezclar requisitos contiguos?|Identificar el comienzo y el final de cada ficha.
6|Seguir modificaciones|Verifica etapa, ámbito y vigencia de un aviso.|Un acto cambia la sede de una prueba. Por sí solo no modifica el periodo de inscripciones.|¿Una función equivale a un eje confirmado?|No. Para afirmarlo hace falta la publicación aplicable.
7|Seleccionar el documento|Escoge el formato por destinatario y finalidad.|En este ejercicio una instrucción para todas las sedes se distribuye mediante circular.|¿Qué formato documenta decisiones de una reunión?|El acta.
7|Transcribir con fidelidad|Mantén el valor literal de los identificadores.|El consecutivo D-007 se conserva con guion y dos ceros. Convertirlo en D7 cambia la referencia.|¿Qué revisas al copiar un código?|Cada carácter, separador y cero inicial.
7|Revisar destinatarios|Alinea encabezado, saludo y dirección de entrega.|Un traslado a Compras obliga a cotejar también el texto de la plantilla y la etiqueta exterior.|¿Qué riesgo tiene corregir solo el sobre?|El oficio interior puede quedar dirigido a otra dependencia.
7|Cotejar soportes|Compara asunto, dato y anexos antes del despacho.|Si una lista anuncia dos planos y llegó uno, identifica la diferencia antes de imprimir el oficio.|¿Qué confirma la relación de anexos?|Qué documentos deben acompañar el texto principal.
8|Ordenar registros|Mantén unida cada fila al organizar una tabla.|Al ordenar por fecha, el código 009 sigue junto a su fecha y dependencia cuando se selecciona toda la tabla.|¿Qué se rompe al ordenar una columna aislada?|La relación entre el campo ordenado y los demás de su fila.
8|Filtrar pendientes|Combina criterios sin eliminar el histórico.|Estado abierto Y área Archivo reduce la vista a registros que cumplen las dos condiciones.|¿Qué hace la condición O?|Incluye registros que satisfacen al menos una condición.
8|Controlar acceso|Asigna el permiso mínimo para la tarea.|A quien consulta el informe se le da lectura. La edición queda para quienes actualizan el registro.|¿Cómo compartir resultados agregados?|Exporta los totales necesarios y excluye los datos individuales.
8|Conservar identificadores|Detecta registros duplicados o mal importados.|Importar códigos como texto conserva 001. Verifica duplicados antes de unir hojas.|¿Cómo resolverías dos estados para un mismo código?|Coteja el historial antes de consolidar.
9|Estimar materiales|Calcula demanda y redondea paquetes completos hacia arriba.|Nueve personas necesitan tres hojas cada una. Si vienen en decenas, tres paquetes cubren las 27.|¿Qué pasa si la división es exacta?|Se compra el cociente sin añadir otro paquete.
9|Confirmar aforo|Evalúa capacidad y condiciones de acceso juntas.|Una sede para 40 con entrada accesible sirve para 38 asistentes cuando ambos requisitos son obligatorios.|¿Qué debe comprobarse además de las sillas?|El aforo permitido y las necesidades de acceso.
9|Preparar la jornada|Planifica tareas consecutivas desde la hora de apertura.|Un montaje de 15 minutos y una revisión de 10 requieren empezar 25 minutos antes.|¿Qué pasa si omites la prueba del equipo?|El tiempo estimado queda incompleto.
9|Gestionar incidencias|Coordina un cambio y comunica la nueva ubicación.|Tras mover una jornada, actualiza las invitaciones y deja orientación en la entrada original.|¿Cómo cubres a quienes no recibieron el aviso?|Señaliza el punto anterior y ofrece orientación.
10|Planear y hacer|Distingue formular una meta de ejecutar una acción.|Definir la espera máxima es planear. Probar otra fila en una sede es hacer.|¿Qué evidencia muestra ejecución?|Un registro de la actividad que se realizó.
10|Verificar resultados|Compara un indicador con su meta en la misma unidad.|Se completaron 8 de 10 entregas, es decir 80 %. Frente a 90 % faltan diez puntos porcentuales.|¿Qué debe incluir el denominador?|La población definida en la ficha del indicador.
10|Actuar sobre la causa|Relaciona el ajuste con una falla documentada.|Las filas crecen por doble registro. Unificar la captura después de comprobar la causa es actuar.|¿Cómo compruebas una mejora?|Vuelve a medir el mismo indicador después del ajuste.`;
export const lessons = raw.split("\n").map((line, id) => {
  const [u, title, goal, example, prompt, answer] = line.split("|");
  return { id, unit: +u, title, goal, example, prompt, answer };
});
export const cards = [
  ...lessons.map((l) => ({ unit: l.unit, front: l.prompt, back: l.answer })),
  ...bank
    .filter((q) => !q.transfer && q.id < 60)
    .concat(
      Array.from({ length: 11 }, (_, i) =>
        bank.find((q) => q.unit === i && q.id >= 60 && !q.transfer)!,
      ),
    )
    .map((q) => ({
      unit: q.unit,
      front: q.task,
      back: q.options[0].label + " · " + q.options[0].why,
    })),
].map((c, id) => ({ ...c, id }));
