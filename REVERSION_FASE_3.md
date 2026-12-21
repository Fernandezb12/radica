# Volver a una versión anterior

## Interfaz

Exporta cada perfil, espera confirmación de la cola y cierra las pestañas de la aplicación. Detén el servidor de revisión antes de cambiar de rama. Comprueba git status --short y conserva los cambios propios. Con el árbol limpio, ejecuta git switch fase-2/tutor-local, git rev-parse HEAD y comprueba el punto base 5f9b612b6e7dcbbe430d740a0fa5a130e3beafb3. Para recuperar exactamente esa versión si la rama avanzó usa git switch --detach 5f9b612. Después ejecuta npm ci y npm run build. Usa el servidor de la fase 2. Para volver ejecuta git switch fase-3/academia-sincronizada, npm ci, npm run build y npm run review.

El respaldo .local/fase2.bundle se comprueba con git bundle verify .local/fase2.bundle. Si faltara la rama, inspecciona git bundle list-heads .local/fase2.bundle y recupera la referencia de fase 2 en una rama nueva mediante git fetch .local/fase2.bundle refs/heads/fase-2/tutor-local:refs/heads/rescate-fase-2. El bundle respalda Git. Los datos del navegador se respaldan aparte.

## Migración en el navegador

El registro radica de keyval-store permanece intacto. La primera migración guarda el original en settings, clave phase2, en radica-academia-v3. La versión anterior lee el registro original en el mismo origen, incluido puerto. Para recuperar datos de un origen diferente usa la exportación antigua JSON en el navegador de origen y el selector de importación en el de destino. Selecciona cada perfil por separado. Un JSON v3 se restaura con la interfaz de fase 3. Los avances nuevos no se convierten automáticamente al formato de fase 2.

No borres almacenamiento, cookies o IndexedDB como procedimiento de vuelta atrás. Si se necesita el respaldo interno, abre las herramientas de desarrollo en ese origen, consulta IndexedDB → radica-academia-v3 → settings → phase2 y guarda el valor JSON en privado. Impórtalo individualmente desde Perfiles. La importación crea una copia independiente. tests/labs.mjs comprueba dos migraciones desde el registro anterior en un contexto sintético desechable y coteja el respaldo completo.

## Sincronización

Exporta antes de quitar equipos. Conserva la clave privada fuera del navegador. Para detener la integración remota retira ambas variables de Supabase y recompila en el entorno correspondiente. Cierra las pestañas anteriores para activar la nueva caché. En 4193 detén el proceso de revisión. La cola local se conserva. No reutilices con otro proyecto un origen que contiene sesiones de producción. Desvincular un equipo o eliminar un perfil son operaciones distintas de suspender el servicio.

## Base de datos

Con el proceso local detenido, conserva juntos .local/postgres3 y .local/installation.bin en un respaldo privado. Restaura primero en una copia separada. No abras el mismo directorio desde dos procesos. En una instancia externa autorizada respalda esquema y datos y prueba su restauración aislada antes de intervenir. Para suspender la RPC, el administrador puede ejecutar REVOKE EXECUTE ON FUNCTION public.radica_rpc(text,jsonb) FROM authenticated. Para reanudar tras validar permisos usa GRANT EXECUTE ON FUNCTION public.radica_rpc(text,jsonb) TO authenticated. Corrige con una migración nueva. No elimines tablas, proyectos, historiales o usuarios para revertir la interfaz.
