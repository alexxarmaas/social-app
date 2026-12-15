ALTER TABLE public."BusinessProduct"
  ADD COLUMN "previousCents" INTEGER,
  ADD COLUMN featured BOOLEAN NOT NULL DEFAULT false,
  ADD CONSTRAINT sale_price CHECK ("previousCents" IS NULL OR (cents IS NOT NULL AND "previousCents" > cents AND cents >= 0));
CREATE TABLE public."ProductFavorite" (
  "userId" TEXT NOT NULL REFERENCES public."User"(id) ON DELETE CASCADE ON UPDATE CASCADE,
  "productId" TEXT NOT NULL REFERENCES public."BusinessProduct"(id) ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("userId","productId")
);
CREATE INDEX "ProductFavorite_productId_idx" ON public."ProductFavorite"("productId");
ALTER TABLE public."ProductFavorite" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."ProductFavorite" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON public."ProductFavorite" FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON public."ProductFavorite" FROM authenticated; END IF;
END $roles$;
