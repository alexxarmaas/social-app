CREATE TABLE public."GarageResult" (
 "weekStart" date NOT NULL,
 "carId" text NOT NULL,
 "ownerId" text REFERENCES public."User"(id) ON DELETE SET NULL ON UPDATE CASCADE,
 votes integer NOT NULL CHECK (votes >= 0),
 PRIMARY KEY ("weekStart","carId")
);
ALTER TABLE public."GarageResult" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."GarageResult" FROM PUBLIC;
DO $roles$
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON public."GarageResult" FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON public."GarageResult" FROM authenticated; END IF;
END $roles$;

-- Preserve closed tallies even when cars or voter accounts disappear.
CREATE FUNCTION public.garage_tally() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog AS $fn$
DECLARE monday date := date_trunc('week', statement_timestamp() AT TIME ZONE 'Atlantic/Canary')::date;
BEGIN
 IF TG_OP <> 'INSERT' AND OLD."weekStart" = monday THEN
  UPDATE public."GarageResult" SET votes = votes - 1
  WHERE "weekStart"=OLD."weekStart" AND "carId"=OLD."carId" AND votes > 0;
 END IF;
 IF TG_OP <> 'DELETE' AND NEW."weekStart" = monday THEN
  INSERT INTO public."GarageResult" AS r ("weekStart","carId","ownerId",votes)
  SELECT monday,NEW."carId",c."ownerId",1 FROM public."Car" c WHERE c.id=NEW."carId"
  ON CONFLICT ("weekStart","carId") DO UPDATE SET votes=r.votes+1;
 END IF;
 RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.garage_tally() FROM PUBLIC;
CREATE TRIGGER garage_tally AFTER INSERT OR UPDATE OR DELETE ON public."CarWeeklyVote"
FOR EACH ROW EXECUTE FUNCTION public.garage_tally();

INSERT INTO public."GarageResult" ("weekStart","carId","ownerId",votes)
SELECT v."weekStart",c.id,c."ownerId",count(*)::int
FROM public."CarWeeklyVote" v JOIN public."Car" c ON v."carId"=c.id
GROUP BY v."weekStart",c.id,c."ownerId";
