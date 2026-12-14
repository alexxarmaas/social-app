# Mercadillo: piloto
Reutiliza MarketplaceListing, aislando anuncios nuevos con marketplacePilot=true. Anuncios de piezas, ruedas, accesorios y motor, filtros, paginación, moderación previa, retirada y marcado vendido. Una consulta privada por comprador y anuncio, una respuesta; no es chat. No pagos, envíos, comisiones, vehículos completos ni datos de Bonoa. No se publican correos o teléfonos de cuentas. El piloto no está indexado ni activado.
Antes de activar: migración y RLS, staging aislado y pruebas con dos cuentas y moderador, revisar condiciones de uso y privacidad (incluidos plazos de conservación, denuncias y eliminación), verificar el canal de denuncia por correo y definir procedimiento de respuesta, verificar preset firmado Cloudinary con límites de tamaño y formatos y limpieza de fotos huérfanas. Configurar TRAMASSSO_MARKETPLACE_UPLOAD_PRESET y TRAMASSSO_MARKETPLACE_ENABLED=true solo tras validación. Las fotos son públicas en Cloudinary una vez subidas; no subir datos privados. No se han migrado ni publicado anuncios existentes.

## Denuncias de anuncios

Cada miembro con acceso puede denunciar una vez por anuncio activo de otra persona. El límite es de cinco intentos por hora. La aplicación guarda un motivo predefinido y el identificador de cuenta. El correo sigue disponible para aportar detalles o avisar sin cuenta.

En /admin/mercadillo se muestran hasta 50 denuncias pendientes de anuncios activos, empezando por la más antigua. Revisar la ficha y descartar la denuncia individual o retirar el anuncio completo. Retirar o vender oculta sus avisos de la cola. Descartar conserva la denuncia y bloquea duplicados. Borrar la cuenta denunciante o el anuncio elimina el registro.

En staging, comprobar con vendedor, segundo miembro y administrador que el vendedor no puede denunciar su anuncio, que repetir el envío genera una sola entrada y que el segundo miembro no puede descartarla. Verificar que la retirada oculta la ficha, que el descarte conserva el anuncio y que el vendedor no recibe datos de quien denuncia.
