-- Add is_featured column to ai_articles
ALTER TABLE "public"."ai_articles" ADD COLUMN IF NOT EXISTS "is_featured" BOOLEAN DEFAULT false;

-- Create an index to quickly find featured articles
CREATE INDEX IF NOT EXISTS "idx_ai_articles_is_featured" ON "public"."ai_articles" ("is_featured") WHERE "is_featured" = true;
