CREATE TABLE public."SponsorMetricDaily" (
 "partnerId" UUID NOT NULL,
 "day" DATE NOT NULL,
 "placement" TEXT NOT NULL CHECK ("placement" IN ('home','garage','clubs','directory','profile')),
 "kind" TEXT NOT NULL CHECK ("kind" IN ('impression','website','instagram')),
 "count" INTEGER NOT NULL DEFAULT 0 CHECK ("count" BETWEEN 0 AND 10000),
 PRIMARY KEY ("partnerId","day","placement","kind")
);
CREATE INDEX "SponsorMetricDaily_day_idx" ON public."SponsorMetricDaily"("day");
ALTER TABLE public."SponsorMetricDaily" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."SponsorMetricDaily" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."SponsorMetricDaily" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."SponsorMetricDaily" FROM authenticated'; END IF;
END $roles$;
