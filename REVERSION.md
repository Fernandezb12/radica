# Reversión del tutor

## Desactivar la integración remota

En el servidor cambia TUTOR_ENABLED a false y reinicia el proceso. Deshabilita la ruta en el proxy y revoca la credencial del proveedor si corresponde. Conserva el contador persistente para evitar reiniciar el presupuesto. Las páginas en caché pueden seguir intentando conectar, pero el servidor dejará de autorizar consumo.

Para recompilar solo el tutor editorial usa una terminal sin variables de activación externas.

```powershell
$env:VITE_TUTOR_ENABLED='false'
Remove-Item Env:VITE_TUTOR_URL -ErrorAction SilentlyContinue
npm run build
npm run preview
```

Cierra las pestañas de la versión anterior y vuelve a entrar con conexión. Verifica el funcionamiento sin internet después de la primera carga. No borres IndexedDB ni los datos del sitio.

## Volver a la versión anterior del proyecto

El punto inicial de esta fase es 846c07eea6db96f14e281ca085996b1a472212c0. La rama local conserva los cambios. Detén el servidor de revisión antes de cambiar de rama. Con el árbol limpio, usa estos comandos para revisar la versión inicial sin reescribir el historial.

```powershell
git status --short
git switch --detach 846c07eea6db96f14e281ca085996b1a472212c0
npm run build
npm run preview
```

Para volver al tutor detén esa vista previa y ejecuta `git switch fase-2/tutor-local` y `npm run build`. La fase 2 mantiene el esquema de progreso anterior. Ninguno de estos comandos publica cambios.
