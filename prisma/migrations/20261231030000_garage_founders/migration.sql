BEGIN;
LOCK TABLE public."Car" IN SHARE ROW EXCLUSIVE MODE;

CREATE TABLE public."GarageFounder" (
  slot integer PRIMARY KEY CHECK (slot BETWEEN 1 AND 50),
  "carId" text UNIQUE REFERENCES public."Car"(id) ON UPDATE CASCADE ON DELETE SET NULL,
  "ownerId" text REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL
);
ALTER TABLE public."GarageFounder" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."GarageFounder" FROM PUBLIC;

INSERT INTO public."GarageFounder" (slot, "carId", "ownerId")
SELECT (row_number() OVER (ORDER BY "createdAt", id))::integer, id, "ownerId"
FROM public."Car" ORDER BY "createdAt", id LIMIT 50;

CREATE FUNCTION public.garage_founder_assign() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE n integer;
BEGIN
  IF EXISTS (SELECT 1 FROM public."GarageFounder" WHERE slot = 50) THEN RETURN NEW; END IF;
  -- Serialize the last slots. The primary key also protects against duplicate awards.
  PERFORM pg_advisory_xact_lock(507310, 50);
  SELECT coalesce(max(slot), 0) + 1 INTO n FROM public."GarageFounder";
  IF n <= 50 THEN
    INSERT INTO public."GarageFounder" (slot, "carId", "ownerId") VALUES (n, NEW.id, NEW."ownerId");
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER garage_founder_insert AFTER INSERT ON public."Car"
FOR EACH ROW EXECUTE FUNCTION public.garage_founder_assign();
COMMIT;
