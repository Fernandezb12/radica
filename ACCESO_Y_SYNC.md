# Acceso y conservación del avance

## En este PC

Abre http://127.0.0.1:4193/radica/. Para empezar sin registro elige Empezar y Usar solo en este dispositivo. Para guardar además en PostgreSQL del PC, escribe un usuario de 3 a 24 caracteres ASCII alfanuméricos o guion bajo y pulsa Crear y sincronizar. El cargo y el apodo son editables. El usuario registrado identifica el perfil. La sesión del dispositivo concede acceso.

Entrar abre los perfiles de ese navegador. En un navegador nuevo usa el QR o el código temporal desde un equipo ya autorizado. Compara los identificadores y confirma en el equipo original. El enlace dura cinco minutos. En equipos ajenos marca Sesión temporal y ciérrala desde Mi perfil. En un navegador compartido los perfiles persistentes son accesibles a quien use esa sesión del sistema.

Para recuperar acceso sin otro dispositivo, usa Entrar y Recuperar perfil con el código privado previo. Al recuperarlo se rota. Guarda el nuevo de inmediato. El apodo y la exportación de progreso no restituyen permisos. Sin dispositivos ni clave, una exportación permite recuperar una copia independiente.

## Perfiles reservados

La preparación local leyó solo los alias y cargos necesarios del archivo privado. Se ejecutó una vista previa y dos altas repetidas. El recuento pasó de cero a dos y permaneció en dos. Ambos tienen rol estudiante, sin administración. La migración conserva los demás perfiles. No se abrieron ni consumieron las activaciones reales. Consulta el instructivo privado .local/activaciones/LEEME.md. Los enlaces individuales vencen a las 48 horas y solo sirven una vez.

Cada titular debe usar un perfil de navegador separado si necesita privacidad. Los registros de Sol, Luna y Río se conservan independientes. En un perfil sincronizado sin historial heredado, la opción Traer mi historial anterior permite añadir una copia de un perfil local heredado mediante selección explícita y confirmación. El original permanece allí. Exporta primero y no importes de nuevo los mismos datos bajo otra identidad.

## Almacenamiento y acceso técnico

Se sigue usando IndexedDB, el diario de escrituras y la cola de fase 3. El servidor solo escucha en loopback y usa PGlite con sesión firmada. Se conservan las tablas de [fase 3](BASE_DE_DATOS.md). La migración 202612210001_aula.sql añade accounts, un índice único normalizado, RLS, verificadores de activación y la ampliación de entidades track. La RPC comprueba la pertenencia en el servidor. Se revocó la ejecución directa del núcleo anterior. La carpeta privada no forma parte del paquete. Las URL de GitHub preexistentes en package.json identifican al propietario público del repositorio, sin vincularlo a roles en la aplicación.

Las actividades usan ID de estación, de ficha y de capítulo, con posición de reproducción por video. Cambiar el orden del índice no cambia las claves. El estado se guarda por perfil. Las dos rutas comparten fundamentos y separan los temas específicos. Los intentos finalizados son inmutables. La primera entrega admitida gana un conflicto del mismo intento. Dos intentos diferentes conservan sus informes. En ediciones divergentes del mismo campo con idéntica revisión prevalece la primera confirmación. Si un usuario creado sin conexión ya estaba reservado, edítalo en Mi perfil y sincroniza de nuevo. Se conserva el historial local.

La vista de Mi perfil diferencia guardado en navegador, servidor del PC y nube. Ante un error, exporta antes de quitar equipos. La revocación impide accesos futuros al servidor. No borra una copia desconectada a distancia.

## Traslado futuro

Desde Mi perfil exporta un JSON v3 por persona. Con el archivo privado, ejecuta node server/prepare-migration.mjs "ruta-del-json" --preview. Para crear una copia y un plan local repetible usa --prepare. La herramienta escribe en .local/traslado, conserva una clave de operación por copia y deja el destino sin asignar. No se conecta a ningún servidor. Se probó con datos sintéticos.

Para una futura nube, sigue [ACTIVAR_NUBE.md](ACTIVAR_NUBE.md) en un proyecto de desarrollo independiente y aplica las dos migraciones en orden. Verifica Auth anónima, RLS, límites, aislamiento de origen y autorización del titular antes de asignar una identidad de destino. Importa cada respaldo una sola vez y vincula el perfil adecuado. Contrasta el recuento de informes y capítulos antes de retirar la copia local. No se han trasladado perfiles a Supabase. El teléfono físico requiere un entorno HTTPS aprobado. No expongas el servidor de revisión.
