-- All test fixtures roll back, in isolated PostgreSQL CI only.
BEGIN;
DO $test$
DECLARE
 u1 TEXT:='ci-favorite-user-1';
 u2 TEXT:='ci-favorite-user-2';
 c1 TEXT:='ci-favorite-car-1';
 c2 TEXT:='ci-favorite-car-2';
BEGIN
 INSERT INTO public."User"("id","email","username","password","updatedAt") VALUES
 (u1,'favorite1@example.invalid','ci-favorite1','fixture',CURRENT_TIMESTAMP),
 (u2,'favorite2@example.invalid','ci-favorite2','fixture',CURRENT_TIMESTAMP);
 INSERT INTO public."Car"("id","make","model","year","ownerId","updatedAt") VALUES
 (c1,'Test','One',2000,u1,CURRENT_TIMESTAMP),(c2,'Test','Two',2001,u2,CURRENT_TIMESTAMP);
 INSERT INTO public."CarFavorite"("userId","carId") VALUES(u1,c2),(u2,c1);
 INSERT INTO public."CarFavorite"("userId","carId") VALUES(u1,c2) ON CONFLICT DO NOTHING;
 IF (SELECT count(*) FROM public."CarFavorite" WHERE "userId"=u1)<>1 THEN RAISE EXCEPTION 'Duplicate favorite'; END IF;
 DELETE FROM public."CarFavorite" WHERE "userId"=u1 AND "carId"=c1;
 IF NOT EXISTS(SELECT 1 FROM public."CarFavorite" WHERE "userId"=u2 AND "carId"=c1) THEN RAISE EXCEPTION 'Owner scoped removal failed'; END IF;
 DELETE FROM public."Car" WHERE id=c2;
 IF EXISTS(SELECT 1 FROM public."CarFavorite" WHERE "carId"=c2) THEN RAISE EXCEPTION 'Car cascade failed'; END IF;
 DELETE FROM public."User" WHERE id=u2;
 IF EXISTS(SELECT 1 FROM public."CarFavorite" WHERE "userId"=u2) THEN RAISE EXCEPTION 'User cascade failed'; END IF;
 IF has_table_privilege('anon','public."CarFavorite"','SELECT,INSERT,UPDATE,DELETE') OR has_table_privilege('authenticated','public."CarFavorite"','SELECT,INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'Private favorites accessible'; END IF;
END
$test$;
ROLLBACK;
