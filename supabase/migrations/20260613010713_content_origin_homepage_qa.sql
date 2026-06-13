-- Phase 8 homepage trust QA: separate live ingest from legacy/fallback content.
-- Additive migration only. No existing article rows are deleted.

ALTER TABLE public.ai_articles
ADD COLUMN IF NOT EXISTS content_origin TEXT NOT NULL DEFAULT 'legacy-backfill';

ALTER TABLE public.ai_articles
DROP CONSTRAINT IF EXISTS valid_content_origin;

ALTER TABLE public.ai_articles
ADD CONSTRAINT valid_content_origin
CHECK (content_origin IN ('live-ingest', 'legacy-backfill', 'manual-seed', 'fallback'));

UPDATE public.ai_articles
SET content_origin = CASE
  WHEN raw_provider = 'fallback' THEN 'fallback'
  WHEN ai_relevance_reason ILIKE 'Legacy article backfill:%' THEN 'legacy-backfill'
  WHEN fetched_at IS NOT NULL THEN 'live-ingest'
  ELSE 'legacy-backfill'
END
WHERE content_origin IS NULL OR content_origin = 'legacy-backfill';

CREATE INDEX IF NOT EXISTS idx_ai_articles_content_origin
ON public.ai_articles(content_origin);

CREATE INDEX IF NOT EXISTS idx_ai_articles_homepage_live_quality
ON public.ai_articles(published_at DESC, ai_relevance_score DESC, confidence_score DESC)
WHERE content_origin = 'live-ingest'
  AND raw_provider <> 'fallback'
  AND source_url IS NOT NULL
  AND ai_relevance_score >= 70;
