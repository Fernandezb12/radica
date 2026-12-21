# Tutor contextual · Entrega local del 20 de diciembre de 2026

Rama fase-2/tutor-local desde 846c07e. Sin publicación. Consulta [activación](ACTIVACION.md), [reversión](REVERSION.md) y [propuesta de dupla](DUPLA_PROPUESTA.md).

## Qué revisar

- En práctica, contesta una pregunta y abre Entender mi respuesta. En evaluación, entrega antes de abrir el análisis. Las omisiones reciben una orientación sin atribuir una elección. El turno y la dupla conservan el tratamiento anterior.
- El panel muestra la consecuencia, el detalle decisivo, una pregunta de comprobación y otro ejercicio sin puntuación. Excluye la sesión actual y los casos reservados de la selección adicional. La revisión del propio caso de transferencia ya respondido permanece local. La ruta general conserva las ayudas anteriores.
- Los ejercicios de demostración están en Cursos. Inventario permite escoger 26 y observar por qué faltaba descontar cuatro. Sistemas compara tres vistas de una tabla. Redacción coteja cuatro campos. Logística y Calidad permiten cambiar de tres a cuatro paquetes.
- Las capturas locales se guardan en output/tutor con anchos de prueba de 390 y 1366. Los ejemplos son recortes del componente. Las capturas de respuesta equivocada muestran la pantalla completa.

## Archivos y evidencia

main.tsx conecta las dos superficies de revisión y bloquea el cambio de estudiante y cargo durante evaluaciones en curso. tutor/Tutor.tsx, Demos.tsx y tutor.css contienen el panel y las figuras. tutor/catalog.ts cruza los códigos reales con los índices de empleo y la elegibilidad del banco. Los índices de respuesta son canónicos tras la permutación. La calificación procede de grade. tutor/remote.ts conserva el respaldo local y cancela consultas. server contiene el servicio opcional. tests contiene los dobles, pruebas del contrato y recorridos de navegador. package.json, tsconfig.json y .gitignore incorporan las pruebas, el control de tipos y exclusiones locales.

El [Acuerdo AGN 001 de 2024, artículo 4.2.3, página 27](https://normativa.archivogeneral.gov.co/wp-content/uploads/2024/04/2024-02_29_AcuerdoAGN-FIRMADO.pdf#page=27) respalda R0 sobre consecutivo y reserva, R1 sobre constancia, R2 sobre reinicio anual, R3 sobre números únicos y R4 sobre los anexos del reporte. La carta y el plano de R4 son datos ficticios. En R5–R59 se utiliza la información del caso. Los recursos de contexto no sustituyen ese soporte. Se mantienen los pendientes de FUENTES.md.

## Pruebas y límites

- Antes de editar, 4 pruebas unitarias, compilación, navegador en Chrome, Edge y WebKit y recorrido sin red correctos. Banco de 60 registros, 45 por cargo y 9 reservados por ruta.
- Después, 10 pruebas unitarias y de integración correctas. Se comprobó versión, opción 0, cargo, límite de palabras, evidencia, variantes, deduplicación, concurrencia, reinicio del contador persistente, falta de configuración, interrupción, tiempo de espera y errores del proveedor. Se probaron 429, 500, respuesta vacía, contenido contradictorio y referencia desconocida con dobles.
- Recorridos de regresión correctos en Chrome, Edge y WebKit. El tutor se comprobó en Chrome a 1366 y 390, sin conexión, con activación por teclado, Escape, retorno de foco y desplazamiento. Se importó una sesión sintética con esquema anterior y orden de alternativas conocido. No se usaron datos de aspirantes. Se validó que el simulacro y el diagnóstico no abren ayudas ni generan solicitudes activas.
- La compilación predeterminada no incorpora el adaptador del servidor, la clave ni los dobles. El service worker solo atiende GET dentro de su alcance. El servidor de prueba respondió 204 al preflight admitido, 405 a GET, 403 sin origen permitido y 503 a POST deshabilitado. Seis solicitudes interceptadas en la prueba de interfaz simulada, cero al proveedor real. No se midió facturación ni se validó la disponibilidad real del modelo. La revisión por teclado no constituye una auditoría completa de accesibilidad con lector de pantalla.
- No se modificaron el banco, el esquema de progreso, la aplicación pública, el flujo de despliegue ni los documentos de origen. Para una activación futura faltan infraestructura, controles del proxy y presupuesto autorizado. La propuesta de rotación de dupla se conserva por separado.
