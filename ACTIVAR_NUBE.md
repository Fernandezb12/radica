# Activar la nube más adelante

Para revisar la entrega en el PC no hace falta iniciar sesión. npm run review utiliza únicamente el servidor de revisión. No publiques esta rama antes de aprobar la interfaz y validar acceso real.

## Prueba local de Supabase

Con un motor de contenedores compatible y la [CLI oficial](https://supabase.com/docs/guides/local-development/cli/getting-started), comprueba supabase --version y ejecuta supabase start desde SIMOO. El archivo supabase/config.toml define API en 54321, PostgreSQL 17 en 54322 y acceso anónimo. En una instancia nueva se debe aplicar la migración de supabase/migrations. Inspecciona supabase status en privado. Usa la URL http://127.0.0.1:54321 y la clave publicable local sb_publishable_ en .env.local. Inicia npm run dev -- --host 127.0.0.1 --port 5187. La excepción para HTTP local solo se admite en desarrollo. Si la CLI solo ofrece claves heredadas, actualízala y verifica las claves antes de seguir.

## Prueba remota posterior

1. La persona responsable inicia sesión personalmente en [Supabase](https://supabase.com/dashboard). Los estudiantes no necesitan cuenta. Selecciona un proyecto de desarrollo aislado y autorizado. Si hay que crear uno, confirma disponibilidad gratuita sin habilitar facturación. Detente si requiere un pago.
2. Comprueba la referencia del proyecto, versión de PostgreSQL y esquema extensions para pgcrypto. Aplica supabase/migrations/202612200001_academia.sql una vez en el editor SQL de la base de desarrollo vacía. Verifica las siete tablas privadas, RLS y permisos de la RPC según BASE_DE_DATOS.md. No expongas radica_private a PostgREST.
3. En Authentication habilita [inicios de sesión anónimos](https://supabase.com/docs/guides/auth/auth-anonymous). Configura el origen de desarrollo y revisa los límites de Auth. Antes del acceso público integra y prueba [protección CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) con el flujo anónimo. La interfaz actual no recoge un token CAPTCHA. No habilites el requisito sin adaptar el cliente.
4. Copia .env.example a .env.local en SIMOO y completa VITE_SUPABASE_URL con la URL HTTPS del proyecto y VITE_SUPABASE_PUBLISHABLE_KEY con la [clave publicable](https://supabase.com/docs/guides/getting-started/api-keys). Conserva VITE_TUTOR_ENABLED=false. Reinicia Vite en el puerto 5187. El puerto 4193 siempre apunta a la base de revisión del PC.
5. Las operaciones sensibles usan una función PostgreSQL transaccional. No se necesita clave administrativa de servidor para la aplicación. Conserva las contraseñas de base y tokens de administración en el gestor del responsable. Si en el futuro hay funciones de servidor configura sus secretos exclusivamente en el proveedor. Nunca en VITE_*, chat, capturas, artefactos ni repositorio.
6. Ejecuta el procedimiento de BASE_DE_DATOS.md con datos sintéticos. Para probar cámara y teléfono se requiere un origen HTTPS accesible desde ambos equipos. Comprueba además renovación de sesión, caducidad, denegación de acceso directo, reconexión y revocación. Las pruebas automáticas de 4193 no validan esa instancia.
7. Usa un proyecto diferente para producción. Si más adelante se autoriza publicar, prepara variables de entorno de GitHub Actions por ambiente para los dos valores públicos. Pásalas con env al paso npm run build, comprueba el contenido de dist y protege el despliegue con aprobación. Evita ejecutar el flujo actual de Pages durante la revisión. No se cambió el dominio ni el flujo.

## Riesgos y costes

Las rutas de un mismo subdominio comparten origen. El prefijo radica3 y el alcance /radica/ del service worker organizan datos, pero otro script de ese origen podría acceder al almacenamiento. Revisa el resto del subdominio o usa un origen dedicado antes de almacenar sesiones públicas. Consulta [aislamiento por origen](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy) y [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

Revisa cuotas reales del proyecto para usuarios activos anónimos, altas por IP, tamaño de base, almacenamiento, transferencias, copias, inactividad, dominio y minutos de automatización. Define limpieza de sesiones sin vínculos y retención del historial antes de crecer. La IA remota sigue desactivada. No se ha contratado ningún recurso.
