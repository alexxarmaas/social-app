ALTER TABLE public."Store" ADD COLUMN island TEXT NOT NULL DEFAULT '', ADD COLUMN published BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE public."BusinessDaily" (
 "storeId" TEXT NOT NULL REFERENCES public."Store"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 "subjectId" TEXT NOT NULL, day DATE NOT NULL,
 views INTEGER NOT NULL DEFAULT 0, contacts INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY ("storeId",day,"subjectId")
);
ALTER TABLE public."BusinessDaily" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."BusinessDaily" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON public."BusinessDaily" FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON public."BusinessDaily" FROM authenticated; END IF;
END $roles$;
