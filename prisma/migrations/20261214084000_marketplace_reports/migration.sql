CREATE TABLE public."MarketplaceReport" (
  "id" TEXT PRIMARY KEY,
  "listingId" TEXT NOT NULL REFERENCES public."MarketplaceListing"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "reporterId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "reason" TEXT NOT NULL CHECK ("reason" IN ('fraud','prohibited','privacy','misleading','spam')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3),
  UNIQUE ("listingId", "reporterId")
);
CREATE INDEX "MarketplaceReport_resolvedAt_createdAt_idx" ON public."MarketplaceReport"("resolvedAt","createdAt");
CREATE INDEX "MarketplaceReport_reporterId_idx" ON public."MarketplaceReport"("reporterId");
ALTER TABLE public."MarketplaceReport" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."MarketplaceReport" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."MarketplaceReport" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."MarketplaceReport" FROM authenticated'; END IF;
END $roles$;
