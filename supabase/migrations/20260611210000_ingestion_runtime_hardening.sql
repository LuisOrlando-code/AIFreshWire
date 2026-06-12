-- Migration: Ingestion runtime hardening
-- Keeps Phase 4 fetch-run tracking compatible with databases that already had
-- the initial ai_fetch_runs table before the Phase 4 migration was applied.

ALTER TABLE public.ai_fetch_runs
ADD COLUMN IF NOT EXISTS articles_fetched INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS articles_inserted INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS articles_updated INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

UPDATE public.ai_fetch_runs
SET
  articles_fetched = COALESCE(articles_fetched, items_fetched, 0),
  articles_inserted = COALESCE(articles_inserted, items_inserted, 0),
  articles_updated = COALESCE(articles_updated, items_updated, 0),
  completed_at = COALESCE(completed_at, finished_at)
WHERE completed_at IS NULL OR articles_fetched = 0;

CREATE INDEX IF NOT EXISTS idx_ai_fetch_runs_completed_at
ON public.ai_fetch_runs(completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_fetch_runs_provider_completed
ON public.ai_fetch_runs(provider, completed_at DESC);
