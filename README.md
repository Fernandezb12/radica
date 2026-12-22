# Radica · Academia de práctica

Radica 5.0 · Preparación independiente. Inicia sesión para sincronizar o estudia en este dispositivo. En Hoy elige tu plan, practica en Simulacros y consulta el cuaderno en Progreso. La opción de prueba usa almacenamiento separado. Los nuevos módulos se incluyen en la caché sin conexión una vez instalada la aplicación.

### Alcance editorial · 21/12/2026

[Manual de Neiva](https://alcaldianeiva.gov.co/NuestraAlcaldia/Dependencias/Paginas/ManualFunciones.aspx) Decreto 0296, páginas impresas 513–514 (407 grado 04) y 522–523 (470 grado 02). En la página 514 comienza también el 407 grado 02, excluido. Son fichas de planta. Decreto 0360 pp. 7–8 y 19 y Decreto 0423 pp. 25–27 tratan otros grados. Cada estudiante debe cotejar la oferta, vacantes y ejes individuales en [SIMO](https://simo.cnsc.gov.co/). No se han verificado las fichas OPEC individuales.

[Acuerdo 1 de Neiva](https://www.cnsc.gov.co/sites/default/files/2026-02/acuerdo-no-1-alcaldia-de-neiva.pdf) pp. 15–16, [anexo](https://www.cnsc.gov.co/sites/default/files/2026-02/anexo-tecnico-territorial-12.pdf) §4 y [Acuerdo 3](https://www.cnsc.gov.co/sites/default/files/2026-02/acuerdo-no-3-modifica-numeral-4.2-del-anexo-territorial-12.pdf) pp. 2–3 sobre ciudades. Ver [avisos](https://www.cnsc.gov.co/convocatorias/territorial-12). Solo como ejemplos de otros procesos se revisaron [Aerocivil](https://www.cnsc.gov.co/sites/default/files/2024-08/goa-para-la-aplicacion-de-pruebas-escritas.pdf) pp. 9–13 y [Territorial 10](https://www.cnsc.gov.co/sites/default/files/2025-05/goa-pruebas-escritas_territorial10_1.pdf) pp. 4–7. Los tiempos, reglas y niveles de práctica son didácticos. Las situaciones de colaboración evalúan el procedimiento expreso del ejercicio. No hay interpretación psicométrica.

Con Node 24 ejecuta `node tests/audit5.mjs` para revisar los lotes, familias, alternativas, enlaces y cobertura. El informe queda fuera del repositorio. Con el servidor activo ejecuta `node tests/learn5.mjs` para reproducir el informe con omisiones.

## Revisión rápida

Con Node 24, ejecuta npm ci para una instalación nueva. Luego npm run build y npm run review. Abre http://127.0.0.1:4193/radica/. La prueba de sincronización utiliza una base PostgreSQL integrada en ese PC. En una segunda ventana privada puedes vincular un perfil sin publicar nada.

Elige Auxiliar Administrativo 407 grado 04 o Auxiliar de Servicios Generales 470 grado 02. Desde Hoy abre Teoría y práctica. En Archivo puedes comenzar el curso de TRD o estudiar con una ficha breve. La primera misión toma unos cinco minutos. Hoy reúne acciones y repasos. Ruta contiene las lecciones. Oficina ofrece turnos y laboratorios. Simulacros incluye diagnóstico y dupla. Progreso conserva informes y comparación por cargo.

## Guías

- [Estado, capturas y pruebas](FASE_3.md)
- [Base de datos y permisos](BASE_DE_DATOS.md)
- [Activación posterior de la nube](ACTIVAR_NUBE.md)
- [Respaldo y reversión](REVERSION_FASE_3.md)
- [Matriz de ejercicios](MATRIZ.csv), [cobertura](COBERTURA.md) y [guía editorial](FUENTES.md)
- [Antecedentes del tutor local](FASE_2.md)

React, TypeScript, Zod e IndexedDB. main.tsx coordina la navegación. academy contiene vistas, contenido, modelo y sincronización. bank.ts conserva la selección y la calificación. El paquete de Vite usa /radica/ y el service worker solo guarda recursos públicos. La IA remota está apagada. El proyecto es independiente de la CNSC.
