# Bonoa y Tramassso

Bonoa es la única fuente de bonos, promociones, recompensas y canjes. Tramassso incorpora accesos directos desde Mi Tramassso, Directorio y pie de página. /bonoa redirige al dominio público verificado, sin transmitir información de cuenta ni emitir códigos SSO. La PR de promociones propias #39 queda descartada, sin migración ni tablas de beneficios en producción.

El código de SSO existente se conserva sin activarlo desde los nuevos accesos. La rama main de Bonoa revisada no contiene /api/auth/tramassso/callback; no anunciar inicio de sesión unificado hasta implementar y probar ambos extremos. No se modifican Bonoa, sus datos ni sus reglas comerciales. Cualquier integración posterior de catálogo debe consumir datos autorizados de Bonoa, nunca replicar la gestión de promociones.
