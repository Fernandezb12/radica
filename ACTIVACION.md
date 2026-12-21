# Activación de Radica · Fase 2

## Revisión local sin coste

Desde SIMOO, en la rama fase-2/tutor-local, usa Node 24.11 o compatible con la ejecución directa de TypeScript. Ejecuta npm ci si faltan dependencias. El puerto de revisión debe estar libre antes de arrancar una nueva instancia.

```powershell
npm test
npm run build
npm run preview
```

Abre [Radica local](http://127.0.0.1:4187/radica/). Selecciona el 407 o el 470. En Inicio elige Probar un caso, selecciona una opción y pulsa Entender mi respuesta. En Cursos abre Inventario, Sistemas o Redacción para el 407, o Inventario, Logística y Calidad para el 470. Despliega Ejemplo interactivo. Las demostraciones tienen datos propios y no puntúan.

En otra terminal, con el servidor activo, ejecuta las pruebas de navegador. Instala WebKit con el comando de Playwright si no está disponible en el directorio indicado.

```powershell
$env:URL_RADICA='http://127.0.0.1:4187/radica/'
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/pw"
node browser.mjs chrome msedge webkit
node offline-test.mjs
npm run tutor
```

## Simulación aislada

En una terminal independiente, con puerto 5188 libre, ejecuta lo siguiente. El dominio .invalid se intercepta en Playwright. No se necesita una clave. Cierra el proceso y esa terminal al terminar.

```powershell
$env:VITE_TUTOR_ENABLED='true'
$env:VITE_TUTOR_URL='https://example.invalid/tutor'
npm run dev -- --host 127.0.0.1 --port 5188 --strictPort
```

En otra terminal ejecuta `node tests/ui.mjs --fake`. El doble de tests/fake.mjs simula Responses en las pruebas unitarias. No se empaqueta en la web.

## Activación remota futura

Pendiente de autorización, presupuesto y una prueba real controlada. Mantén la web en modo local mientras falte algún requisito.

1. Prepara un proceso Node independiente de Pages con el mismo commit, un único escritor y un volumen persistente privado. El adaptador usa node:sqlite, marcado experimental en la versión probada. No uses instancias efímeras ni réplicas con contadores independientes. SQLite conserva únicamente el contador y huellas para el control de uso. No guarda estudiantes ni explicaciones.
2. Mantén el proceso en 127.0.0.1:8787. Expón exclusivamente HTTPS POST /tutor y su preflight mediante un proxy con protección de abuso, autenticación independiente si se restringe acceso, límites por origen de tráfico y tamaño y registros sin cuerpos ni secretos. El servicio cuenta por dirección del socket, por lo que detrás del proxy comparte el límite entre visitantes. CORS no autentica. El cliente actual omite credenciales. Si se requieren sesiones externas, adapta y verifica primero el control de acceso.
3. Configura OPENAI_API_KEY únicamente en el gestor de secretos del alojamiento. No uses archivos del proyecto ni el entorno de compilación del navegador. En el proceso de servidor define ALLOWED_ORIGIN como el origen exacto, por ejemplo https://tu-organizacion.github.io sin ruta, LEDGER_PATH como archivo SQLite persistente fuera del directorio servido, MODEL como gpt-5-mini, MAX_OUTPUT como 500, TIMEOUT_MS como 5000 y PER_MINUTE como 3. MAX_CALLS es el máximo acumulado de solicitudes autorizadas, sin reinicio automático. Determínalo con presupuesto aprobado y margen de seguridad. El límite cuenta solicitudes, no dólares. Activa también controles de gasto del proveedor y supervisión antes de admitir visitantes.
4. Ejecuta `node server/start.mjs` con TUTOR_ENABLED desactivado. Comprueba que el proveedor esté bloqueado. Con autorización para una prueba real, establece TUTOR_ENABLED=true, fija un máximo de prueba y reinicia. Verifica latencia, consumo real, rechazo de entradas antiguas y cancelación. La reserva se descuenta antes del envío, incluso al cancelar o fallar. Ante errores se mantiene la ayuda local.
5. Solo después de validar el servicio, configura en el entorno de compilación del cliente VITE_TUTOR_ENABLED=true y VITE_TUTOR_URL con la dirección pública HTTPS terminada en /tutor. Compila con `npm run build`. La publicación requerirá una fase posterior. Una compilación antigua podría conservar su configuración hasta cerrar las pestañas y renovar la caché.

El navegador envía exclusivamente cargo, ID, versión, opción canónica o null y acción. El servidor compone el soporte desde el catálogo, limita la entrada a 512 bytes y la solicitud del proveedor a 6000 bytes. Los casos de transferencia permanecen locales. El proveedor elige una de dos variantes aprobadas por caso y decisión. El cliente y el servidor rechazan mezclas y referencias nuevas. El adaptador usa [Responses y salidas estructuradas](https://developers.openai.com/api/docs/guides/structured-outputs), sin herramientas y con store desactivado. Revisa el [tratamiento de datos](https://developers.openai.com/api/docs/guides/your-data) antes de habilitarlo. Esa configuración no garantiza retención cero.

### Estimación del 20 de diciembre de 2026

Según la [ficha de GPT-5 mini](https://developers.openai.com/api/docs/models/gpt-5-mini), se estiman USD 0,25 por millón de tokens de entrada y USD 2,00 por millón de salida. Con 900 tokens de entrada sin descuento y 350 de salida incluidos los de razonamiento, una consulta costaría USD 0,000925. Mil consultas equivaldrían a USD 0,925. Es un escenario, sin alojamiento, impuestos ni medición de una llamada real. Confirma tarifas y disponibilidad antes de contratar. El modo editorial local no utiliza tokens de pago.
