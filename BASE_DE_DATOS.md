# Datos de Radica

## Qué funciona en cada entorno

- IndexedDB conserva un perfil aunque no se acepte sincronización. El selector de este equipo permite abrir sus perfiles a cualquiera con acceso a ese navegador. La sesión temporal usa memoria. Si se cierra antes de la confirmación se pueden perder cambios.
- En http://127.0.0.1:4193/radica/ el servidor de revisión usa PostgreSQL integrado mediante PGlite 0.6.3 y pgcrypto. Los datos quedan en .local/postgres3. El servidor valida origen, host y cookie firmada HttpOnly e inyecta la identidad de prueba dentro de cada transacción. Usa el rol authenticated y una implementación local de auth.uid(). No expongas ese servidor en la red.
- Fuera de ese origen, el adaptador de nube usa @supabase/supabase-js 2.120.1 y una sesión anónima solo tras elegir sincronización, vinculación o recuperación. La identidad se reutiliza por navegador, con Web Locks cuando está disponible. La sesión temporal tiene un cliente aparte sin persistencia. Sin configuración, el guardado es local.
- No se ejecutaron Supabase Auth, PostgREST ni la CLI. La prueba integrada demuestra las operaciones SQL, sin validar la emisión o renovación de JWT, límites de plataforma, privilegios del proyecto remoto ni concurrencia de varias conexiones PostgreSQL.

## Esquema y permisos

La migración supabase/migrations/202612200001_academia.sql se aplica una vez en una base nueva. El servidor local la instala al crear el esquema. Los cambios posteriores requieren una migración adicional. No se reinicia ninguna base existente.

| Tabla privada | Función |
|---|---|
| profiles | UUID de perfil, creador y operación de alta única por creador |
| devices | Membresía por perfil y actor, identificador público de equipo y revocación |
| pairing | Verificador temporal, solicitante, emisor, cotejo y vencimiento a cinco minutos |
| recovery | Un verificador por perfil que se sustituye al recuperar o regenerar |
| changes | Eventos por entidad, revisión, emisor y cursor del servidor |
| throttles | Diez operaciones sensibles por actor y tipo en cada ventana de cinco minutos |
| tombstones | UUID eliminados que no se pueden volver a dar de alta |

RLS está activada en las siete tablas y se revoca acceso directo. Solo authenticated puede ejecutar public.radica_rpc(text,jsonb). La función privilegiada usa una ruta de búsqueda fija y obtiene el actor de auth.uid(). El vínculo activo se verifica para las operaciones sobre el perfil. El alta exige la misma identidad y operación para repetirla. Conocer el UUID no concede acceso. La vinculación exige aprobación del emisor. El QR incluye el código temporal en el fragmento que la interfaz retira. La recuperación rota el secreto y permite revocar los demás equipos. La eliminación definitiva requiere el código privado. Una copia desconectada permanece en el navegador hasta que se quite allí.

## Sincronización y conflictos

academy/model.ts define perfiles, datos, intentos y eventos. academy/sync.ts valida la respuesta RPC. IndexedDB guarda el estado y la cola en la misma transacción por perfil. Un diario breve en localStorage permite repetir una escritura interrumpida. Las operaciones se agrupan en lotes de 80 y se leen hasta 200 cambios por página. Se deduplican por perfil y UUID de operación. El cursor se guarda junto con el resultado. El banco se distribuye con la aplicación.

Preferencias, favoritos incluidos los desmarcados, tarjetas, lecciones e intentos tienen claves separadas. Cada intento agrupa respuestas, reloj, marcas e informe. El servidor conserva la primera revisión aceptada en caso de empate. Las revisiones inferiores se descartan. Para dos ediciones del mismo dato desconectado puede prevalecer una sola. Los intentos independientes se acumulan. Los entregados quedan cerrados. Usa el dispositivo de origen para terminar un examen abierto y evita responder el mismo intento en dos pestañas. En otro equipo puedes iniciar uno distinto. El reloj se basa en la hora del dispositivo.

XP, racha, dominio e insignias se calculan desde el historial y las respuestas únicas. Se usa la jornada de Bogotá, UTC−5. El historial general heredado queda separado. Los intervalos iniciales de tarjetas son 1, 3, 7 y 14 días. Se puede elegir el siguiente intervalo al acertar.

## Validación con dos sesiones

1. Con npm run review activo, abre dos navegadores independientes en la misma URL. En A crea un perfil sincronizado, completa una misión y marca un favorito.
2. En Mi perfil elige Continuar en otro dispositivo. En B pulsa Ya tengo un perfil y escribe el código. Comprueba el cotejo en ambos y confirma en A. Comprueba que solo llegue el perfil autorizado.
3. Desconecta ambas sesiones, entrega intentos distintos y restablece la conexión. Pulsa Sincronizar ahora y verifica el número de informes. Crea un segundo perfil con el mismo apodo y comprueba que empiece vacío.
4. En una cuenta sintética genera un código privado, recupéralo en C y revoca A y B. Una nueva sincronización debe fallar en ambos. No guardes capturas de códigos.
5. Repite en una instancia de desarrollo aislada con navegador de PC y teléfono, HTTPS y QR de cámara. Verifica caducidad, abuso, registros sin secretos y dos canjes realmente simultáneos desde conexiones distintas.

Las pruebas reproducibles están en tests/pg.mjs, tests/link.mjs, tests/labs.mjs y tests/migrate.mjs. Los actores son sintéticos. El motor integrado serializa las transacciones concurrentes. Antes de abrir una nube pública revisa validación de eventos en servidor, retención de cambios y sesiones anónimas, límites por IP y protección contra altas automatizadas.
