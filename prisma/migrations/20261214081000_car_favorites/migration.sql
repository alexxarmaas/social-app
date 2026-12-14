-- Additive, private bookmarks. No public favorite counts.
CREATE TABLE public."CarFavorite" (
 "userId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "carId" TEXT NOT NULL REFERENCES public."Car"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY ("userId","carId")
);
CREATE INDEX "CarFavorite_userId_createdAt_carId_idx" ON public."CarFavorite"("userId","createdAt","carId");
CREATE INDEX "CarFavorite_carId_idx" ON public."CarFavorite"("carId");
ALTER TABLE public."CarFavorite" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."CarFavorite" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarFavorite" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarFavorite" FROM authenticated'; END IF;
END $roles$;
