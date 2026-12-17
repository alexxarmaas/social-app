-- A public Supabase key must never have read or write privileges on Prisma tables.
DO $assert$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'User',
    'Car',
    'Post',
    'Comment',
    'Like',
    'Notification',
    'Club',
    'ClubMember',
    'Event',
    'EventAttendee',
    'MarketplaceListing',
    'Store',
    'BusinessProduct',
    'BusinessDaily',
    'ProductFavorite',
    'Follow',
    'Conversation',
    'Message',
    'ClubMessage',
    'EventPhoto',
    '_ConversationParticipants',
    'PushSubscription',
    'Route',
    'Stop',
    'RecceMindStage',
    'AccountToken',
    'CommunityRateLimit',
    'CarPhoto',
    'PostReport',
    'EditorialEntry',
    'CarProjectEntry',
    'SponsorMetricDaily',
    'MarketplaceInquiry',
    'MarketplaceReport',
    'CarFavorite',
    'GarageResult',
    'CarWeeklyVote'
  ] LOOP
    IF to_regclass(format('public.%I', table_name)) IS NOT NULL THEN
      IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename=table_name AND NOT rowsecurity) THEN
        RAISE EXCEPTION 'RLS missing on %', table_name;
      END IF;
      IF has_table_privilege('anon', format('public.%I', table_name), 'SELECT')
        OR has_table_privilege('anon', format('public.%I', table_name), 'DELETE')
        OR has_table_privilege('authenticated', format('public.%I', table_name), 'UPDATE') THEN
        RAISE EXCEPTION 'Public client privileges remain on %', table_name;
      END IF;
    END IF;
  END LOOP;
END
$assert$;

-- Pilot fixtures are rolled back in isolated CI.
BEGIN;
DO $reports$
BEGIN
  INSERT INTO public."User" ("id","email","username","password","updatedAt") VALUES
    ('ci-seller','seller@example.invalid','ci-seller','fixture',now()),
    ('ci-reporter','reporter@example.invalid','ci-reporter','fixture',now());
  INSERT INTO public."MarketplaceListing" ("id","sellerId","title","description","price","category","condition","marketplacePilot","updatedAt")
    VALUES ('ci-listing','ci-seller','Llantas','Llantas de prueba',100,'wheels','used',true,now());
  INSERT INTO public."MarketplaceReport" ("id","listingId","reporterId","reason")
    VALUES ('ci-report','ci-listing','ci-reporter','fraud');
  BEGIN
    INSERT INTO public."MarketplaceReport" ("id","listingId","reporterId","reason")
      VALUES ('ci-duplicate','ci-listing','ci-reporter','spam');
    RAISE EXCEPTION 'Duplicate report accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    UPDATE public."MarketplaceReport" SET reason='unknown' WHERE id='ci-report';
    RAISE EXCEPTION 'Invalid report reason accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF has_table_privilege('anon','public."MarketplaceReport"','SELECT,INSERT,UPDATE,DELETE')
     OR has_table_privilege('authenticated','public."MarketplaceReport"','SELECT,INSERT,UPDATE,DELETE')
  THEN RAISE EXCEPTION 'Private reports exposed'; END IF;
  DELETE FROM public."MarketplaceListing" WHERE id='ci-listing';
  IF EXISTS (SELECT 1 FROM public."MarketplaceReport" WHERE id='ci-report')
  THEN RAISE EXCEPTION 'Report cascade failed'; END IF;
END
$reports$;
ROLLBACK;
