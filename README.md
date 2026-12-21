# Radica

[Estudiar en Radica](https://fernandezb12.github.io/radica/) · [Matriz de ejercicios](MATRIZ.csv) · [Guía editorial](FUENTES.md)

Academia independiente de práctica para el nivel asistencial en Colombia. Abre una ruta, inicia el turno de oficina y registra los anexos de una petición. La explicación muestra qué cambiaría en el expediente. Después puedes probar una situación distinta.

## Alcance

- 11 unidades en total. Cada ruta recorre 7 comunes y 2 específicas. La general reutiliza las administrativas y permite priorizar un énfasis.
- 60 preguntas originales, con 30 comunes, 15 administrativas y 15 de servicios generales. Cada cargo accede a 45. Nueve ejercicios por ruta se reservan para transferencia, de modo que los bloques disponibles son de 10 y 20.
- Tutor editorial local, diagnóstico sin reloj, ejercicios por turnos en un dispositivo y planes con duración estimada. Las condiciones de práctica no representan las de la prueba oficial.
- Tres perfiles anónimos en IndexedDB. Cada perfil conserva una actividad por cargo, intentos y turnos. Iniciar otra sustituye el último informe detallado del cargo. Exportar descarga los tres perfiles en JSON. Son perfiles de organización local sin contraseña. En equipos compartidos evita introducir datos personales.
- La aplicación guarda su interfaz y ejercicios locales después de la primera carga de producción. El navegador puede borrar datos locales. Las fuentes externas requieren internet. Para activar una versión nueva, cierra todas las pestañas de la aplicación y vuelve a entrar con conexión.

## Desarrollo y pruebas

Usa Node 24 y npm. Ejecuta `npm ci`, `npm test` y `npm run build`. Para desarrollo usa `npm run dev -- --port 5187`. La dirección local termina en /radica/. Las rutas con # permiten recargar sin reglas especiales en el servidor.

Con Chrome y Edge instalados, ejecuta `node browser.mjs chrome msedge` con el servidor de desarrollo activo. Para WebKit instala su motor con `npx playwright install webkit` y ejecuta `node browser.mjs webkit`. La variable URL_RADICA permite probar otro despliegue. Las capturas se guardan en output/playwright. Para probar la caché ejecuta `npm run preview` después de compilar y luego `node offline-test.mjs` en otra terminal.

## Arquitectura y publicación

React y TypeScript con Vite. bank.ts contiene el catálogo, reglas de selección y calificación. state.ts define esquemas Zod. turn.tsx y lab.tsx reúnen las actividades. main.tsx coordina rutas, persistencia, informes y tutor. offline.mjs calcula una versión de caché a partir de los archivos compilados. La biblioteca externa queda fuera de la caché.

En escritorio se presentan material y pregunta lado a lado. En móvil se alternan sin perder la respuesta. La barra inferior lleva a las cinco secciones y la biblioteca permanece en el encabezado. Las actividades usan controles táctiles y de teclado.

El flujo de GitHub Actions compila y publica únicamente dist desde main en GitHub Pages. Selecciona GitHub Actions como origen de Pages al configurar un alojamiento nuevo. La base está en vite.config.ts.

## Incorporar otra oferta

1. Contrasta entidad, nivel, código, grado, oferta y actos aplicables. Registra las páginas y funciones en FUENTES.md.
2. Añade el perfil a jobs y define su elegibilidad en pool. Conserva los identificadores publicados. Reutiliza las unidades comunes y añade las específicas con sus casos de transferencia.
3. Amplía los límites del esquema de cargos y migra runs y el selector de la portada. Mantén separado el índice de estudiantes. Define la secuencia del turno y sus fuentes.
4. Regenera la matriz, actualiza las pruebas de exclusión entre cargos y valida las importaciones antiguas antes de desplegar.

La licencia de Plus Jakarta Sans se distribuye con el paquete de Fontsource. Los iconos provienen de Lucide. La escena de oficina es un SVG propio.
