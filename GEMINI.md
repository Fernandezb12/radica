# Radi y Gemini

El tutor editorial y las ayudas visuales funcionan desde el navegador. Gemini es opcional y está disponible para los perfiles autorizados en la nube y en el servidor local. No se necesitan credenciales para estudiar. Se usó @google/genai 3.12.0 solo en servidor. La clave compartida en el chat no se utilizó ni se guardó en Radica.

## Activación voluntaria local

1. Inicia sesión personalmente en [Google AI Studio](https://aistudio.google.com/api-keys). Revoca la clave expuesta. Antes de crear otra comprueba que el proyecto tenga acceso al nivel gratuito y facturación desactivada. Si se exige una tarjeta o facturación, deja la función apagada.
2. Revisa las [condiciones](https://ai.google.dev/gemini-api/terms), el [modelo](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite) y el [precio de entrada y salida](https://ai.google.dev/gemini-api/docs/pricing). Se seleccionó gemini-3.1-flash-lite por su modalidad estándar gratuita documentada y por su capacidad de salida estructurada. No se asume que una cuenta concreta tenga cuota. El servicio gratuito puede utilizar contenido para mejorar productos. Limita el acceso a adultos autorizados que acepten esas condiciones.
3. Abre PowerShell y ejecuta lo siguiente en tu cuenta de Windows.

```powershell
notepad.exe "$env:LOCALAPPDATA\Radica\server.env"
```

La ruta en este equipo es `%LOCALAPPDATA%\Radica\server.env`. La plantilla está fuera de SIMOO y protegida por los permisos de tu usuario. El antiguo archivo de la fase 4 en `.local` dejó de leerse. No pongas credenciales en el chat, en un comando, en archivos de la web, en variables VITE_ o en el repositorio.

4. Pega la clave nueva solo a la derecha de `GEMINI_API_KEY=` y guarda con Ctrl+S, conservando la extensión .env. Deja los otros campos sin cambios si únicamente quieres almacenarla. No se requiere API para usar el tutor editorial.

```dotenv
GEMINI_API_KEY=
RADICA_ADULTS=
RADICA_FREE_ONLY=
RADICA_GEMINI=off
```

5. Solo para la activación voluntaria, tras comprobar personalmente que no hay facturación y que dispones de cuota gratuita, pon los identificadores de adultos autorizados separados por comas en `RADICA_ADULTS`. Para cada perfil reservado copia únicamente el campo `profile` de su archivo de activación privado en `.local/activaciones`. Para otros perfiles puedes consultar el identificador en `archive41.current.id` del respaldo privado obtenido desde el indicador. Usa `RADICA_FREE_ONLY=confirmed` y cambia a `RADICA_GEMINI=on`. La confirmación es una declaración del titular, no consulta la facturación de Google.

6. Reinicia únicamente el servidor local desde PowerShell. Deja abierta esa ventana mientras uses Radica.

```powershell
Set-Location -LiteralPath "$HOME\Downloads\SIMOO"
npm.cmd run restart:backend
```

El comando solicita un cierre ordenado del proceso Radica local, espera a que libere la base y vuelve a abrir el mismo servidor en 127.0.0.1:4193. No recompila, publica ni borra datos. Si otra aplicación está usando el puerto, el comando se detiene. Se puede iniciar normalmente con `npm.cmd run review` si el servidor ya estaba detenido.

7. Prueba opcional tras confirmar la autorización y la cuota. Desde el perfil adulto sincronizado, sin examen, abre Radi y selecciona Usar Gemini. Pregunta una vez «¿Cómo compruebo el saldo de un inventario ficticio?». Revisa la etiqueta de origen y el consumo en AI Studio. No introduzcas datos personales.
8. Para desactivar vuelve a `RADICA_GEMINI=off`, vacía la clave y reinicia. Revoca cualquier clave expuesta en Google. El backend también admite las cuatro variables en el entorno del proceso. Si un valor difiere del archivo, se duplica una línea o GOOGLE_API_KEY contradice la clave, se desactiva el conector sin imprimir valores. Una configuración exclusivamente por entorno requiere que el archivo no contenga valores contradictorios.

## Límites y alcance

- El servidor comprueba la sesión local y la pertenencia activa, la lista de perfiles y los intentos de evaluación abiertos. No envía la clave al cliente. La autorización de mayoría de edad corresponde al responsable. No se recogen documentos de identidad.
- Hasta dos solicitudes por minuto y ocho al día por perfil, 32 diarias por proyecto local, 700 tokens máximos de salida por llamada y un intento de red. Las ayudas predefinidas repetidas se pueden servir de memoria durante la vida del proceso. Los topes son internos. No sustituyen la verificación del plan y la facturación de Google. El cálculo de tokens es una aproximación por caracteres. Una solicitud fallida puede consumir presupuesto interno.
- Con Gemini activo, el servidor envía la pregunta escrita y, si corresponde, la respuesta anterior de Gemini, junto con el cargo, el tema y el contexto académico. Evita incluir información privada. Los filtros locales no detectan todos los datos personales. Las preguntas libres no se guardan en la caché de respuestas. Limpiar chat elimina la conversación de la interfaz y recupera las sugerencias. No borra el progreso ni retira solicitudes ya enviadas.
- El servidor vuelve a leer la configuración al consultar Radi. Tras editar el archivo, cierra y abre el panel para volver a consultar la disponibilidad.
- Las consultas normativas se resuelven mediante referencias editoriales en academy/knowledge.ts. La búsqueda local recupera por tema y cargo. Los enlaces vienen del catálogo de Radica. Se rechazan enlaces, HTML y referencias normativas libres en respuestas del proveedor. Se valida con Zod y se renderiza texto, viñetas, énfasis y componentes de una lista cerrada. Los ejercicios generados permanecen en la conversación temporal y no entran al banco ni al puntaje.
- Ante credenciales ausentes, error, demora o cuota agotada continúa el material editorial. La web pública consulta una función de Supabase que comprueba la sesión, los permisos y la cuota. Solo el servidor lee la clave desde Vault. El archivo local es independiente. Si rotas la clave, actualiza también el secreto radica_gemini en Vault.
- Para actualizarlo, revisa el [SDK](https://ai.google.dev/gemini-api/docs/libraries) y las [salidas estructuradas](https://ai.google.dev/gemini-api/docs/structured-output), fija la versión en el archivo de bloqueo y ejecuta node --test tests/access4.mjs. Los ensayos de proveedor se hicieron con respuestas simuladas. Falta evaluar la calidad de respuestas reales y confirmar la cuota de la cuenta.

## Progreso en la nube

- En la web, usa **Iniciar sesión** para entrar con tu cuenta. Si tienes una copia antigua, entra desde el mismo navegador y abre **Mi perfil → Traer mi historial anterior**. Selecciona solo tu copia. Se conserva el original y se incorporan prácticas, marcadores, clases y repasos del mismo cargo. Si tu copia se encuentra en otro origen, expórtala y usa **Entrar → Importar una copia local** en la web antes de vincular el historial.
- Espera a ver **Sincronizado en la nube**. En un navegador de confianza el progreso queda en IndexedDB y se reintenta al reconectar o volver a abrir la página. Un dispositivo desconectado conserva su copia. Si hay un conflicto, exporta el respaldo desde el indicador antes de cualquier cambio.
- Para cambiar la contraseña, ve a **Cambiar perfil → Cambiar contraseña** e indica la actual y una nueva. Esto desconecta los otros equipos del servidor. Para retirar la copia de un navegador conectado, sincroniza y usa **Cerrar sesión en este equipo**.
- La sesión web se identifica con un token aleatorio por navegador. La función comprueba la identidad del dispositivo y sus permisos en cada operación. La base restringe el acceso directo a las tablas y funciones. No habilites acceso anónimo a las tablas. El servicio en la nube y el de desarrollo tienen sesiones, credenciales y contadores independientes.
- El artefacto de la función se genera con `node server/build-edge.mjs` en `.local/radica-edge.mjs`. El despliegue de Pages actualiza solo la interfaz. La función se despliega aparte y autentica sus propios dispositivos. Nunca incluyas secretos en la compilación.
