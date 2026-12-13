CREATE TABLE IF NOT EXISTS public."MemberBenefit" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "partnerId" TEXT NOT NULL,
 "title" TEXT NOT NULL,
 "description" TEXT NOT NULL,
 "terms" TEXT NOT NULL,
 "code" TEXT,
 "startsAt" TIMESTAMP(3) NOT NULL,
 "endsAt" TIMESTAMP(3) NOT NULL,
 "active" BOOLEAN NOT NULL DEFAULT false,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "MemberBenefit_valid_dates" CHECK ("endsAt" > "startsAt")
);
CREATE INDEX IF NOT EXISTS "MemberBenefit_active_startsAt_endsAt_idx" ON public."MemberBenefit"("active","startsAt","endsAt");
CREATE INDEX IF NOT EXISTS "MemberBenefit_partnerId_idx" ON public."MemberBenefit"("partnerId");
ALTER TABLE public."MemberBenefit" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."MemberBenefit" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."MemberBenefit" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."MemberBenefit" FROM authenticated'; END IF;
END $roles$;
