BEGIN;
DO $test$
DECLARE
 u1 TEXT:='ci-voter1'; u2 TEXT:='ci-voter2'; c1 TEXT:='ci-vote-car1'; c2 TEXT:='ci-vote-car2';
 monday date:=date_trunc('week', now() AT TIME ZONE 'Atlantic/Canary')::date;
BEGIN
 INSERT INTO public."User"("id","email","username","password","updatedAt") VALUES(u1,'vote1@example.invalid','ci-voter1','fixture',CURRENT_TIMESTAMP),(u2,'vote2@example.invalid','ci-voter2','fixture',CURRENT_TIMESTAMP);
 INSERT INTO public."Car"("id","make","model","year","ownerId","updatedAt") VALUES(c1,'Test','One',2000,u1,CURRENT_TIMESTAMP),(c2,'Test','Two',2001,u1,CURRENT_TIMESTAMP);
 IF EXISTS (SELECT FROM public."GarageFounder" WHERE "carId"=c1) THEN RAISE EXCEPTION 'Award without photo'; END IF;
 UPDATE public."Car" SET "imageUrl"='photo1' WHERE id=c1;
 UPDATE public."Car" SET "imageUrl"='photo2' WHERE id=c1;
 IF (SELECT count(*) FROM public."GarageFounder" WHERE "carId"=c1) <> 1 THEN RAISE EXCEPTION 'Expected one award'; END IF;
 INSERT INTO public."CarWeeklyVote"("userId","weekStart","carId","updatedAt") VALUES(u2,monday,c1,CURRENT_TIMESTAMP);
 INSERT INTO public."CarWeeklyVote"("userId","weekStart","carId","updatedAt") VALUES(u2,monday,c2,CURRENT_TIMESTAMP) ON CONFLICT ("userId","weekStart") DO UPDATE SET "carId"=EXCLUDED."carId";
 IF NOT EXISTS(SELECT FROM public."GarageResult" WHERE "carId"=c2 AND votes=1 AND "weekStart"=monday)
 OR EXISTS(SELECT FROM public."GarageResult" WHERE "carId"=c1 AND votes>0) THEN RAISE EXCEPTION 'Invalid tally after switching'; END IF;
 IF (SELECT count(*) FROM public."CarWeeklyVote" WHERE "userId"=u2 AND "weekStart"=monday)<>1 OR NOT EXISTS(SELECT 1 FROM public."CarWeeklyVote" WHERE "userId"=u2 AND "carId"=c2) THEN RAISE EXCEPTION 'One vote per week failed'; END IF;
 INSERT INTO public."CarWeeklyVote"("userId","weekStart","carId","updatedAt") VALUES(u2,(monday+7),c1,CURRENT_TIMESTAMP);
 BEGIN
 INSERT INTO public."CarWeeklyVote"("userId","weekStart","carId","updatedAt") VALUES(u2,'2026-12-15',c1,CURRENT_TIMESTAMP);
 RAISE EXCEPTION 'Non-Monday accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 DELETE FROM public."Car" WHERE id=c2;
 IF EXISTS(SELECT 1 FROM public."CarWeeklyVote" WHERE "carId"=c2) THEN RAISE EXCEPTION 'Car cascade failed'; END IF;
 IF (SELECT count(*) FROM public."CarWeeklyVote" WHERE "userId"=u2)<>1 THEN RAISE EXCEPTION 'Previous/next week isolation failed'; END IF;
 DELETE FROM public."User" WHERE id=u2;
 IF EXISTS(SELECT 1 FROM public."CarWeeklyVote" WHERE "userId"=u2) THEN RAISE EXCEPTION 'User cascade failed'; END IF;
 IF has_table_privilege('anon','public."CarWeeklyVote"','SELECT,INSERT,UPDATE,DELETE') OR has_table_privilege('authenticated','public."CarWeeklyVote"','SELECT,INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'Private votes accessible'; END IF;
END
$test$;
ROLLBACK;
