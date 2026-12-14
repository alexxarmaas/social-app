CREATE TABLE public."CarWeeklyVote" (
 "userId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "weekStart" DATE NOT NULL CHECK (EXTRACT(ISODOW FROM "weekStart")=1),
 "carId" TEXT NOT NULL REFERENCES public."Car"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL,
 PRIMARY KEY ("userId","weekStart")
);
CREATE INDEX "CarWeeklyVote_weekStart_carId_idx" ON public."CarWeeklyVote"("weekStart","carId");
CREATE INDEX "CarWeeklyVote_carId_idx" ON public."CarWeeklyVote"("carId");
ALTER TABLE public."CarWeeklyVote" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."CarWeeklyVote" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarWeeklyVote" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarWeeklyVote" FROM authenticated'; END IF;
END $roles$;
