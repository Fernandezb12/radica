# Radica · Academia visual

Revisión local en http://127.0.0.1:4193/radica/ sobre fase-4/academia-visual. No se publicó, no se modificó main ni se contrató ningún servicio. La base es el commit 12b6fe5 de fase 3. El respaldo Git está verificado y se probó restaurar la base de PostgreSQL en una copia aislada.

## Recorrido recomendado

Abre Empezar, elige un cargo y crea tu perfil. En Hoy, pulsa Ver temas en Teoría y práctica. En Archivo elige En pocos minutos para estudiar una tabla o Curso por capítulos. Lee el ejemplo, equivócate una vez a propósito, comprueba la razón, reintenta y aplica el concepto en una ficha diferente. Pulsa el colibrí para pedir un ejemplo. Desde Simulacros comprueba que las ayudas desaparecen durante la evaluación. Vuelve a Progreso para comparar los informes. El acceso a la misión original sigue en Hoy.

## Hitos y evidencia

| Entrega | Verificación |
|---|---|
| Base | 12 pruebas de partida, recuentos y capturas de Hoy en 390 y 1366 px. Copia en .local/backup4 y bundle en .local/fase3.bundle |
| Acceso | Migración SQL, dos perfiles reservados por dos ejecuciones, alias únicos sin distinción de mayúsculas, activaciones de un uso y caducidad. Pruebas destructivas sobre datos sintéticos |
| Aula | 11 estaciones, siete comunes y dos propias por cargo. Cada una contiene teoría, ejemplo, práctica, ficha y comprobación. Los nueve capítulos de TRD admiten lectura con controles. Se ensayaron en 407 y 470 |
| Recursos | 24 ilustraciones, 72 variantes estáticas WebP, 24 animaciones, 11 SVG y tres WAV. Los 34 reproductores iniciaron reproducción. Hay lecturas y ejemplos locales para continuar sin internet |
| Evaluación | Se conservan 300 preguntas, 40 microlecciones, 100 tarjetas y 15 escenarios. Cinco expedientes adicionales suman 15 decisiones independientes. Pruebas de recarga, omisiones, bloqueo de ayuda, entrega e historial |
| Tutor | Radi con ocho acciones, recuperación local de fragmentos, ejercicios sin nota y plantillas visuales. Gemini con SDK del servidor, lista de adultos autorizados y cuotas, ensayado con proveedor simulado |
| Presentación | Chrome a 320, 390, 768, 1366 y 1440 px en claro y oscuro. Edge a 1366 y WebKit a 390. Se revisaron capturas y se comprobó la ausencia de desbordes horizontales en las vistas de prueba |

## Aprendizaje y límites

Los 20 controles originales se reparten en once prácticas guiadas y nueve controles de capítulo. Se suman las once fichas de aplicación. Los 225 casos elegibles por cargo incluyen 40 reservas. Las decisiones del modo profundo tienen IDs adicionales separados y se conservan en los informes. En Aula el estado Dominada representa haber superado la práctica, la ficha y la comprobación. Progreso usa otra condición para el dominio de una competencia del banco. Los tiempos medidos se refieren al tramo desde la apertura de la pregunta hasta la primera respuesta. Una recarga reinicia esa medición de respuesta, pero conserva la fecha de vencimiento del simulacro.

Se comprobó la mecánica de aprendizaje con datos sintéticos. Queda por medir la mejora de retención con estudiantes y revisar académicamente los contenidos. Los enlaces se probaron por muestras. La reproducción completa, la validez actual de cada procedimiento histórico y la autorización de publicación de terceros no están acreditadas. El recurso de TikTok es opcional. Se preservan las fuentes de la [fase anterior](FUENTES.md). La consulta del [proceso Territorial 12](https://www.cnsc.gov.co/convocatorias/territorial-12) y [SIMO](https://simo.cnsc.gov.co/#ofertaEmpleo) no permitió acreditar la guía, ponderaciones ni los ejes individuales de las dos OPEC. Los simulacros son de entrenamiento.

Se corrigieron la referencia de calificación del modo profundo, la posición del botón de Radi en pantallas estrechas, controles de perfil, duplicados de recursos y la presentación de las opciones. Axe no informó infracciones con las reglas seleccionadas en las vistas ensayadas. Se probó zoom CSS al 200 % en el Aula y el espacio del botón de Radi en diez anchos. Esto no certifica accesibilidad integral, uso de lector de pantalla ni teclado físico de teléfono. El paquete principal mide unos 211 kB comprimido. Vite avisó del tamaño sin comprimir y de directivas de dependencias sin impedir la compilación.

## Pruebas reproducibles

Desde SIMOO, con Node 24 y npm, usa npm ci únicamente en una instalación nueva o con el servidor detenido. La revisión ya está compilada. En una nueva sesión ejecuta lo siguiente.

~~~powershell
npm test
npm run check
npm run lint
node tests/material4.mjs
npm run build
node tests/privacy4.mjs
npm run review
~~~

Con el servidor en marcha usa otra terminal. Se verificaron 13 pruebas principales e integración de navegador. El ensayo sin conexión también detiene su servidor desechable. Las pruebas de video utilizan internet y el reproductor original.

~~~powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/pw"
npm run integration
npm run fase4
node tests/views4.mjs chrome 320 390 768 1366 1440
node tests/views4.mjs msedge 1366
node tests/views4.mjs webkit 390
node tests/restore4.mjs
node tests/videos.mjs
node tests/player4.mjs
~~~

Las 236 capturas locales están en output/fase4. Los archivos 390 y 1366 con nombres aula, guiada, cajas, resultado y trd son capturas de contenido completo que desactivan la posición fija del encabezado y ocultan la barra inferior móvil para conservar la lectura. Los archivos chrome, msedge y webkit muestran la interfaz de ventana sin esos ajustes. Los dos archivos antes corresponden a la base anterior. Las evidencias visuales permanecen fuera de Git.

## Documentos

- [Cobertura por cargo](COBERTURA_FASE_4.md) y [clasificación de soportes](SOPORTES_FASE_4.csv)
- [Revisión de cada video](RECURSOS_VERIFICADOS.md)
- [Perfiles, servidor del PC y traslado futuro](ACCESO_Y_SYNC.md)
- [Activar y desactivar Gemini](GEMINI.md)
- [Recuperar la fase anterior](REVERSION_FASE_4.md)

La revisión local no requiere iniciar sesión externa. Para usar los perfiles reservados, consulta en privado .local/activaciones/LEEME.md. Para Gemini, revoca la clave compartida y sigue GEMINI.md si decides hacer una prueba real posterior. Quedan pendientes Supabase Auth, nube autorizada, dispositivo físico y calidad de respuestas generadas. El servidor y las cuentas de prueba de este PC no equivalen a una cuenta en nube.
