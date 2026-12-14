# Mercadillo: piloto
Reutiliza MarketplaceListing, aislando anuncios nuevos con marketplacePilot=true. Anuncios de piezas, ruedas, accesorios y motor, filtros, paginación, moderación previa, retirada y marcado vendido. Una consulta privada por comprador y anuncio, una respuesta; no es chat. No pagos, envíos, comisiones, vehículos completos ni datos de Bonoa. No se publican correos o teléfonos de cuentas. El piloto solicita no indexar sus páginas.
TRAMASSSO_MARKETPLACE_ENABLED controla la apertura. La subida requiere CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET. TRAMASSSO_MARKETPLACE_UPLOAD_PRESET es opcional. El servidor valida imágenes fijas de hasta 4 MB y 32 megapíxeles y genera WebP de hasta 1800 px sin metadatos antes de enviarlas firmadas. Las fotos son públicas en Cloudinary desde la subida. Revisar fotos huérfanas, canal de denuncias y conservación de datos. No se han migrado ni publicado anuncios históricos.

## Denuncias de anuncios

Cada miembro con acceso puede denunciar una vez por anuncio activo de otra persona. El límite es de cinco intentos por hora. La aplicación guarda un motivo predefinido y el identificador de cuenta. El correo sigue disponible para aportar detalles o avisar sin cuenta.

En /admin/mercadillo se muestran hasta 50 denuncias pendientes de anuncios activos, empezando por la más antigua. Revisar la ficha y descartar la denuncia individual o retirar el anuncio completo. Retirar o vender oculta sus avisos de la cola. Descartar conserva la denuncia y bloquea duplicados. Borrar la cuenta denunciante o el anuncio elimina el registro.

En staging, comprobar con vendedor, segundo miembro y administrador que el vendedor no puede denunciar su anuncio, que repetir el envío genera una sola entrada y que el segundo miembro no puede descartarla. Verificar que la retirada oculta la ficha, que el descarte conserva el anuncio y que el vendedor no recibe datos de quien denuncia.
