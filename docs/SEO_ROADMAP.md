# SEO e identidad Tramassso

Primera entrega: dominio canónico www, eliminación de canonical global, metadatos de secciones prioritarias, sitemap y robots, Aeroblade en titulares, revista estática con tres guías originales y datos estructurados.

## Siguiente fase
1. Validar Preview y comprobar a 320/375/768/1440 px, lint, tipos, tests y build.
2. Verificar Search Console, sitemap, indexación y Core Web Vitals con datos reales.
3. Diseñar CMS editorial y galerías (migraciones aditivas, permisos, moderación, imágenes). Publicar únicamente contenido verificado.
4. Páginas por isla y directorio profesional solo con contenido suficiente. Slugs descriptivos con redirecciones permanentes conservando IDs antiguos.
5. Revisar privacidad, sesiones y rate limiter antes de ampliar registro. Medir conversiones y crecimiento; no prometer rankings.

## Archivo de eventos
- Calendario por meses en horario canario, con fechas procedentes del catálogo existente.
- Archivo /galerias reutiliza fotos ya publicadas desde el panel de eventos. Sin imágenes no se indexa ni entra en el sitemap.
- Las fichas de eventos con fecha pasada dejan de mostrar formularios o CTA de inscripción. No modifica la base de datos ni los registros.

## CMS editorial
- Nueva tabla privada EditorialEntry; aplicar migración aditiva en staging, probar borrador/publicación programada, permisos y RLS antes de producción. No ejecutar baseline ni semillas destructivas.
- /admin/revista gestiona artículos nuevos, con título, descripción, portada, texto alternativo, secciones y campos SEO. Las tres guías originales permanecen en código y son de solo lectura; sus slugs se reservan.
- Revista, portada y sitemap incorporan únicamente publicaciones con fecha alcanzada. Si la tabla no existe, la revista usa las guías originales y el gestor muestra una advertencia. No aplicar migración automáticamente desde Vercel.

La migración editorial es idempotente para permitir aplicar el mismo DDL aditivo con el gestor autorizado de Supabase cuando no se disponga de un runner Prisma con credenciales de producción. El siguiente `prisma migrate deploy` podrá registrar la migración sin recrear la tabla ni perder contenido. No editar manualmente el historial `_prisma_migrations`. No usar este procedimiento si ya existe una tabla EditorialEntry con contrato diferente.

## SEO geográfico y dependencias
- Landings por isla basadas en los eventos reales del catálogo; URLs estables bajo /events/islas/. Solo se indexan y se incluyen en sitemap cuando hay al menos dos eventos y la consulta ha sido correcta. No se inventan fechas ni se clasifica por provincia ambigua. El futuro modelo de datos debería permitir seleccionar la isla explícitamente desde el gestor de eventos.
- Auditoría npm de dependencias de ejecución, separada del lint y build; no se ejecuta npm audit fix --force. Revisar el resultado y corregir por paquete en una rama aislada.

## Garage 2.0 y carnet comunitario (primera fase)
- Paginación de 24 proyectos, recuento real, orden por fecha/año/potencia, filtros normalizados, noindex para resultados de búsqueda. URLs públicas originales intactas.
- Fichas con datos estructurados Car y BreadcrumbList, metadatos individualizados, proyectos relacionados y datos técnicos en tarjetas.
- Carnet comunitario en /garage/mine: QR local del perfil público, sin datos personales privados ni autoridad de acceso. Mantiene carnets de clubes existentes.
- No introduce migraciones. Pendiente historial de modificaciones estructurado y pruebas autenticadas en staging.

## PWA instalable
- Manifest, iconos PNG 180/192/512 derivados del logotipo original, acceso /instalar e instrucciones iOS/Android.
- Service worker exclusivo de www.tramassso.com en producción: solo cachea el documento fijo sin conexión; no guarda HTML de usuarios, APIs, sesiones o datos personales. No envía notificaciones ni pide permisos.
- Validar instalación física en iOS/Android, pantalla standalone, actualización de SW y desconexión. Notificaciones push requieren una fase separada con consentimiento, VAPID y gestión de suscripciones.
