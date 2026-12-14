ALTER TABLE public."Store" ADD COLUMN "partnerId" UUID UNIQUE, ADD COLUMN phone TEXT, ADD COLUMN website TEXT, ADD COLUMN instagram TEXT;
CREATE TABLE public."BusinessProduct" (
 id TEXT PRIMARY KEY, "storeId" TEXT NOT NULL REFERENCES public."Store"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('product','service')), title TEXT NOT NULL, description TEXT NOT NULL,
 category TEXT NOT NULL, brand TEXT NOT NULL, image TEXT NOT NULL,
 cents INTEGER CHECK(cents>=0), availability TEXT NOT NULL CHECK(availability IN ('available','order','out')),
 visible BOOLEAN NOT NULL DEFAULT false, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "BusinessProduct_storeId_updatedAt_idx" ON public."BusinessProduct"("storeId","updatedAt");
CREATE UNIQUE INDEX "Store_business_owner" ON public."Store"("ownerId") WHERE "partnerId" IS NOT NULL;
ALTER TABLE public."BusinessProduct" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."BusinessProduct" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON public."BusinessProduct" FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON public."BusinessProduct" FROM authenticated; END IF;
END $roles$;
