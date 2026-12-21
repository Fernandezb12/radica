# Radica 4.2 · Simulacros

## Cómo comprobarlo

En Simulacros, abre «Probar sin afectar mi progreso». Crea un perfil de práctica en la pestaña nueva. El modo de prueba usa otra base de IndexedDB, otra cola de recuperación y otro canal de pestañas. Conserva el historial sintético al recargar. Está deshabilitada la conexión de ese modo a cuentas y al tutor remoto. Las pruebas de nube requieren cuentas sintéticas independientes.

## Entrega y sincronización

La cola puede crecer entre el envío de un lote y la confirmación. Antes se trataba una cola no vacía como rechazo de todo el lote. Ahora se comparan los identificadores enviados con los confirmados, se conservan los nuevos y se reintenta su envío. Una revisión rechazada sin avance conserva la copia y genera un aviso. Si hay un conflicto real, guarda el respaldo del indicador antes de cambiar de navegador.

La evaluación usa un bloqueo por intento en navegadores con Web Locks. En otro equipo sigue vigente la verificación del equipo de origen. Un intento cerrado conserva su primera entrega. El registro de confianza baja solo existe si fue elegido expresamente. El tiempo por pregunta corresponde a la primera selección medida en pantalla. El tiempo total incluye pausas. Los intentos anteriores sin muestras no se completan con ceros.

## Revisión de contenidos

Ejecutar `node tests/audit42.mjs` para generar `output/audit42/banco42.csv`. Se revisan 300 casos y 15 decisiones de cinco expedientes. De los 300, 150 son compartidos, 75 específicos de cada cargo y 225 accesibles a cada ruta contando transferencias. Hay una clave interna por pregunta y tres explicaciones. La posición correcta en pantalla se rota por intento. El equilibrio entre A, B y C se aproxima por bloques de tres, sin cambiar las claves históricas.

La comparación usa raíces de palabras, equivalencias de conceptos, cifras normalizadas y similitud coseno ponderada en el enunciado y la clave. La comparación señala coincidencias que requieren lectura. Puede pasar por alto paráfrasis. Las señales de longitud y vocabulario orientan la revisión de distractores. Se cambiaron las alternativas incorrectas y justificaciones de 16 casos en la edición 4.2. Los casos 240 y 290 conservan alternativas breves porque se comparan cantidades o categorías concretas. En 240, seis mesas de cuatro cubren 24 puestos y se necesita una más. En 290, 12 registros incompletos superan a 7 tardíos y 4 duplicados.

Los niveles son editoriales. El banco general parte de la clasificación previa, según las operaciones, las condiciones del caso y la transferencia. Los cinco expedientes comienzan con una decisión avanzada y continúan con dos expertas. No hay calibración psicométrica. El diagnóstico toma casos básicos e intermedios. El resultado por competencia en un intento es un conteo. Para un porcentaje histórico se mantienen cinco casos distintos como mínimo.

### Referencias y alcance

- [Acuerdo AGN 001 de 2024, art. 4.2.3](https://normativa.archivogeneral.gov.co/wp-content/uploads/2024/04/2024-02_29_AcuerdoAGN-FIRMADO.pdf#page=27) para la secuencia de radicación y sus controles.
- [Ley 594 de 2000, arts. 23 y 24](https://normativa.archivogeneral.gov.co/ley-594-de-2000/) para las fases y las tablas de retención. Los plazos concretos del expediente son ficticios.
- [Ley 1755 de 2015, art. 15](https://www1.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=65334) para presentación y radicación de peticiones.

Este control combina comprobaciones automáticas y revisión dirigida. No certifica la exactitud jurídica individual ni sustituye el manual de cada entidad. Los horarios, inventarios, responsables y procedimientos indicados en los casos son supuestos de aprendizaje. Los resultados describen el desempeño en la práctica.

### Pruebas reproducibles

- `npm test`, `npm run lint`, `npm run build` y `node tests/privacy4.mjs`.
- Con el servidor de revisión activo, `node tests/exams42.mjs` recorre ocho modalidades en tres tamaños. `node tests/modes4.mjs` comprueba reanudación, restricciones y omisiones.
- `node tests/exams42.mjs --public --smoke` comprueba el diagnóstico publicado en una sesión de prueba.
