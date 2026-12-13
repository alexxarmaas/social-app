CREATE TABLE IF NOT EXISTS public."SponsorClickDaily" (
 "day" DATE NOT NULL,
 "partnerId" TEXT NOT NULL,
 "placement" TEXT NOT NULL CHECK ("placement" IN ('home','garage','clubs','directory','profile')),
 "destination" TEXT NOT NULL CHECK ("destination" IN ('website','instagram')),
 "clicks" INTEGER NOT NULL DEFAULT 0 CHECK ("clicks" >= 0),
 PRIMARY KEY ("day","partnerId","placement","destination")
);
CREATE INDEX IF NOT EXISTS "SponsorClickDaily_partnerId_day_idx" ON public."SponsorClickDaily"("partnerId","day");
ALTER TABLE public."SponsorClickDaily" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."SponsorClickDaily" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."SponsorClickDaily" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."SponsorClickDaily" FROM authenticated'; END IF;
END $roles$;
