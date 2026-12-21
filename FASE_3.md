# Radica · Revisión local de fase 3

Rama fase-3/academia-sincronizada desde fase-2/tutor-local en 5f9b612. Sin publicación, mezcla con main, activación de servicios o gasto. Vista en http://127.0.0.1:4193/radica/.

| Etapa | Resultado comprobado | Evidencia |
|---|---|---|
| 1. Base y migración | 10 pruebas iniciales, bundle verificado, importación de Sol, Luna y Río, ambos cargos, archivo general, copia nueva individual y migración repetida | .local/fase2.bundle, tests/migrate.mjs, tests/labs.mjs |
| 2. Datos | PostgreSQL integrado, RLS, altas, vínculos, QR y código manual, revocación, recuperación, borrado, aislamiento y cola sin conexión. Pendientes Supabase Auth y nube | tests/pg.mjs, tests/link.mjs, tests/guest.mjs |
| 3. Interfaz | Dos rutas, muestra, 10 avatares, meta, Hoy, mapa y lista, perfil, historial, calendario, tema y navegación adaptable | output/fase3 y tests/screens.mjs |
| 4. Actividades | Turnos 6/6 y 7/7, PHVA, oficio, inventario, paquetes, ordenación, dupla 5 y 10, repaso, simulacros e informes históricos | tests/journey.mjs, tests/labs.mjs y tests/tutor.mjs. Recorrido automático de dupla de 5 casos |
| 5. Contenido y calidad | 300 preguntas, 40 microlecciones, 100 tarjetas, 15 escenarios, 11 unidades, 9 por cargo. 12 pruebas de núcleo aprobadas y recorridos de navegador aprobados | MATRIZ.csv, COBERTURA.md, tests/coverage.mjs y offline-test.mjs |

## Qué se guarda

- **Guardado en el navegador** verificado. Puede perderse al borrar datos del sitio. Exporta cada perfil para trasladarlo entre Pages y localhost. El apodo no recupera el acceso.
- **Probado con PostgreSQL integrado** en 4193. Crear y sincronizar en esa dirección confirma una escritura en la base de este PC. Se probaron diez recargas, dos pestañas, dos perfiles homónimos, alta desconectada, dos navegadores con cambios distintos, fallo HTTP 503, tres informes tras reconexión, lectura del QR desde su imagen, sesión temporal sin copia persistente y rotación de recuperación. Las pruebas enviaron dos canjes al motor integrado que procesa transacciones en serie.
- **Probado con Supabase local** pendiente. El equipo carece de CLI y motor de contenedores disponibles. El adaptador usa una identidad de prueba firmada en 4193.
- **Verificado en nube real** pendiente. No hay un entorno de desarrollo remoto autorizado. Un QR con 127.0.0.1 solo funciona en el mismo PC. No se comprobó teléfono físico, cámara, JWT, concurrencia entre servidores ni servicio público. Ver [activación](ACTIVAR_NUBE.md).

## Cobertura académica

150 preguntas comunes y 75 específicas por cargo. Las 60 iniciales conservan orden, tarea, rutas, opciones y claves según la comprobación de firma. Cada estudiante tiene 225 elegibles, 185 ordinarias y 40 reservadas. Hay 52 reservadas distintas entre ambas rutas. Se ampliaron 240 casos con reglas internas de ejercicio. Se revisaron 44 850 pares por similitud léxica. Los tres de mayor coincidencia distinguen acuse y prueba de sonido, datos de planta y modalidad, o estado de trámite y evidencia de envío. No existe certificación de originalidad semántica ni revisión pedagógica externa.

El 407 practica redacción y sistemas. El 470 practica logística y calidad. Los fundamentos se comparten. Se distingue el material normativo de los datos ficticios. Se mantiene la referencia a las fichas del Decreto 0296 de 2025 en [Fuentes](FUENTES.md). Pendiente contraste individual de OPEC 246263 y 246268, ejes y guía vigente. Sin videos nuevos por falta de verificación de autoría y permiso de inserción. Las lecciones funcionan sin servicios externos.

## Reproducción en PowerShell

Desde SIMOO y con Node 24, usa npm ci solo en una instalación nueva o con el servidor detenido.

~~~powershell
npm test
npm run check
npm run lint
npm run coverage
npm run build
npm run review
~~~

En otra terminal del mismo directorio, con Chrome y Edge instalados y WebKit disponible en Playwright, ejecuta lo siguiente. En este equipo se almacenó WebKit en .local/pw.

~~~powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/pw"
npm run integration
node browser.mjs chrome msedge webkit
~~~

El lint verifica TypeScript, variables usadas y formato de los módulos de la academia y servidor. Se probaron recarga profunda, actualización diferida del service worker, reloj absoluto y entrega única sin red. Se revisaron 16 estados a 360, 390, 768, 1366 y 1440 px en Chrome, además de Edge a 1366 y WebKit a 390. Sin desbordamiento horizontal en las mediciones. Se ajustaron el selector estrecho, el estado accesible de sincronización y la presentación de la pregunta en móvil. Axe no detectó infracciones en inicio, creación, Hoy, Ruta y Progreso con las reglas A y AA de WCAG 2 y 2.1 seleccionadas. Queda pendiente una auditoría completa WCAG 2.2 AA con lector de pantalla y zoom nativo al 200 %.

El paquete principal pesa unos 177 kB comprimido. La compilación avisa del tamaño sin comprimir superior a 500 kB y directivas de cliente de iconos. No hubo fallos de ejecución observados. El tutor editorial está disponible durante aprendizaje y después de entregar. Ninguna solicitud de IA de pago en las pruebas. La prueba de simulacro verifica bloqueo del tutor durante la evaluación.

## Capturas locales

Antes en output/fase3/antes.png y antes-tutor.png. Después en output/fase3/hoja1366.png y hoja390.png con imágenes individuales por ancho y pantalla en la misma carpeta. Son datos sintéticos y las imágenes quedan fuera de Git. Consulta [reversión](REVERSION_FASE_3.md) antes de cambiar de rama.
