-- Additive, no existing rows or tables are changed.
CREATE TABLE IF NOT EXISTS "EditorialEntry" (
  "slug" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "coverUrl" TEXT,
  "coverAlt" TEXT,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "sections" JSONB NOT NULL,
  "related" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft','published')),
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "EditorialEntry_publish_date" CHECK ("status" = 'draft' OR "publishedAt" IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS "EditorialEntry_status_publishedAt_idx" ON "EditorialEntry"("status","publishedAt");
ALTER TABLE "EditorialEntry" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "EditorialEntry" FROM PUBLIC;
DO $roles$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    EXECUTE 'REVOKE ALL ON TABLE public."EditorialEntry" FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    EXECUTE 'REVOKE ALL ON TABLE public."EditorialEntry" FROM authenticated';
  END IF;
END $roles$;
