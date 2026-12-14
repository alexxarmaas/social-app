ALTER TABLE public."MarketplaceListing" ADD COLUMN "marketplacePilot" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE public."MarketplaceInquiry" (
 "id" TEXT PRIMARY KEY,
 "listingId" TEXT NOT NULL REFERENCES public."MarketplaceListing"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "buyerId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "message" TEXT NOT NULL CHECK (char_length("message") BETWEEN 5 AND 800),
 "reply" TEXT CHECK ("reply" IS NULL OR char_length("reply") BETWEEN 5 AND 800),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL,
 UNIQUE ("listingId","buyerId")
);
CREATE INDEX "MarketplaceInquiry_buyerId_createdAt_idx" ON public."MarketplaceInquiry"("buyerId","createdAt");
ALTER TABLE public."MarketplaceInquiry" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."MarketplaceInquiry" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."MarketplaceInquiry" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."MarketplaceInquiry" FROM authenticated'; END IF;
END $roles$;

CREATE INDEX "MarketplaceListing_marketplacePilot_status_createdAt_idx" ON public."MarketplaceListing"("marketplacePilot","status","createdAt");
