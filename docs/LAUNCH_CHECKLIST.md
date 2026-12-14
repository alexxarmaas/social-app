# Lanzamiento: controles y pruebas de aceptación

## Automatizado
- /admin/lanzamiento: aislamiento RLS y privilegios de tablas privadas, migraciones no finalizadas, configuración del registro, push, métricas y staging. No revela claves. Las señales de configuración no prueban entrega de correo ni funcionamiento físico.
- Public browser smoke (read only): GitHub Actions manual, también al cambiar el script o workflow. Prueba producción actual, no el commit de una Preview. Chromium escritorio, WebKit móvil, navegación, filtros, noindex/canonical, desbordamiento horizontal, enlace Bonoa, redirecciones de páginas protegidas, manifiesto/iconos y sitemap. Sin credenciales, cookies previas, envíos ni mutaciones. Bloquea peticiones externas y métodos que escriben. No equivale a iOS físico ni a E2E autenticado.
- CI existente: lint, TypeScript, unit tests, build y migraciones PostgreSQL aisladas.

## Bloqueos pendientes de operación
1. Aplicar migración de SponsorMetricDaily con el proceso Prisma autorizado. No registrar manualmente una migración como aplicada sin verificar SQL e historial. Revisar historial de migraciones previas.
2. Provisionar staging independiente solo con autorización de recursos. No reutilizar la base o secretos productivos.
3. Probar con dos miembros ficticios y administrador: registro/verificación/reset, ownership de coches, historial privado, moderación, inscripciones y QR, revocación de acceso. Pruebas de correo con buzones controlados.
4. Push: configurar VAPID de forma segura, comprobar iOS/Android, baja, cambio de cuenta, duplicados y entrega. No activar envío automático sin prueba de aceptación.
5. Métricas: verificar captura, privacidad/retención y protección anti-bots antes de habilitar. Sin atribución de ventas ni cifras retroactivas.
6. Confirmar backup restaurable y privacidad/condiciones del responsable. Revisar Google Search Console y Core Web Vitals.
7. No duplicar promociones, recompensas ni canjes de Bonoa.

La comprobación de aislamiento de staging en producción indica si ESTE entorno es staging; no demuestra que otro proyecto externo no exista. Las pruebas autenticadas y restauración no se consideran completadas por pasar CI.

## Conciliación de Prisma (diagnóstico 14/12/2026)
En producción, EditorialEntry y CarProjectEntry existen, tienen RLS activo y no tienen privilegios directos anon/authenticated; sin embargo sus migraciones 20261213195000_editorial_entries y 20261213202500_car_project_history no aparecen como finalizadas en _prisma_migrations. SponsorMetricDaily y CarFavorite están pendientes; CarWeeklyVote pertenece a la rama de votaciones.
Antes de cualquier despliegue de migraciones: confirmar backup restaurable, revisar el SQL exacto de las migraciones y comparar columnas, índices, claves, restricciones y permisos con la base productiva. Con un entorno CLI autorizado y credenciales protegidas, ejecutar `npx prisma migrate status`; solo si cada migración existente coincide plenamente, conciliar mediante `npx prisma migrate resolve --applied <nombre-exacto>`. Después revisar las pendientes del commit aprobado, ejecutar `npx prisma migrate deploy`, verificar esquema y permisos, y repetir el status. No editar _prisma_migrations a mano ni habilitar módulos automáticamente. No usar migrate reset/dev en producción.
