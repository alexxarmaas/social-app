BEGIN;
ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "acquisitionSource" text;
CREATE OR REPLACE FUNCTION public.garage_founder_assign() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE n integer;
BEGIN
  IF nullif(btrim(NEW."imageUrl"), '') IS NULL THEN RETURN NEW; END IF;
  IF EXISTS (SELECT 1 FROM public."GarageFounder" WHERE slot = 50) THEN RETURN NEW; END IF;
  -- Serialize the last slots. The primary key also protects against duplicate awards.
  PERFORM pg_advisory_xact_lock(507310, 50);
  IF EXISTS (SELECT 1 FROM public."GarageFounder" WHERE "carId" = NEW.id) THEN RETURN NEW; END IF;
  SELECT coalesce(max(slot), 0) + 1 INTO n FROM public."GarageFounder";
  IF n <= 50 THEN
    INSERT INTO public."GarageFounder" (slot, "carId", "ownerId") VALUES (n, NEW.id, NEW."ownerId");
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS garage_founder_insert ON public."Car";
CREATE TRIGGER garage_founder_insert AFTER INSERT OR UPDATE OF "imageUrl" ON public."Car"
FOR EACH ROW EXECUTE FUNCTION public.garage_founder_assign();
COMMIT;
