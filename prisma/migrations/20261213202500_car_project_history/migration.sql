-- Additive, does not alter existing vehicle data.
CREATE TABLE IF NOT EXISTS public."CarProjectEntry" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "carId" TEXT NOT NULL REFERENCES public."Car"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "occurredOn" DATE NOT NULL,
  "category" TEXT NOT NULL CHECK ("category" IN ('mantenimiento','motor','suspension','ruedas','estetica','interior','electronica','otros')),
  "title" TEXT NOT NULL CHECK (char_length("title") BETWEEN 3 AND 100),
  "description" TEXT NOT NULL CHECK (char_length("description") BETWEEN 5 AND 2000),
  "isPublic" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "CarProjectEntry_carId_isPublic_occurredOn_idx" ON public."CarProjectEntry"("carId","isPublic","occurredOn");
ALTER TABLE public."CarProjectEntry" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."CarProjectEntry" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarProjectEntry" FROM anon'; END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE public."CarProjectEntry" FROM authenticated'; END IF;
END $roles$;
