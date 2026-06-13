-- Phase: Intelligence Pipeline Observability
-- Adds stage-level tracking to ai_fetch_runs, pipeline_status/rejection_reason to ai_articles,
-- and a developer_signals table to partition GitHub/dev noise from public intelligence.

-- 1. Expand ai_fetch_runs with stage-by-stage counters
ALTER TABLE public.ai_fetch_runs
  ADD COLUMN IF NOT EXISTS normalized_count       INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS duplicate_count        INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_low_relevance INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_missing_source INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_invalid_url   INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_missing_date  INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_truth_audit   INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS homepage_eligible      INTEGER NOT NULL DEFAULT 0;

-- 2. Add pipeline disposition to ai_articles
ALTER TABLE public.ai_articles
  ADD COLUMN IF NOT EXISTS pipeline_status TEXT NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- pipeline_status values: published, updated_existing, rejected
-- rejection_reason values: low_ai_relevance, missing_source_url, invalid_source,
--   category_mismatch, low_confidence, stale, truth_audit_fail, duplicate

-- 3. Create developer_signals table for GitHub/dev source isolation
CREATE TABLE IF NOT EXISTS public.developer_signals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  url             TEXT NOT NULL,
  source_url      TEXT,
  source_name     TEXT,
  source_domain   TEXT,
  raw_provider    TEXT NOT NULL DEFAULT 'github',
  category        TEXT NOT NULL DEFAULT 'developer_signal',
  summary         TEXT,
  published_at    TIMESTAMPTZ,
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  ai_relevance_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  confidence_score   NUMERIC(5,2) NOT NULL DEFAULT 0,
  promoted_to_article BOOLEAN NOT NULL DEFAULT FALSE,
  promoted_article_id UUID REFERENCES public.ai_articles(id),
  signal_tags     TEXT[] DEFAULT '{}',
  raw_data        JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for eligibility queries (promote when relevance is high enough)
CREATE INDEX IF NOT EXISTS idx_dev_signals_relevance
  ON public.developer_signals(ai_relevance_score DESC, published_at DESC)
  WHERE promoted_to_article = FALSE;

-- Index for admin dashboard listing
CREATE INDEX IF NOT EXISTS idx_dev_signals_fetched_at
  ON public.developer_signals(fetched_at DESC);

-- Enable RLS on developer_signals
ALTER TABLE public.developer_signals ENABLE ROW LEVEL SECURITY;

-- Public read-only access for promoted dev signals
CREATE POLICY "Public read developer_signals" ON public.developer_signals
  FOR SELECT TO public USING (TRUE);

-- Service role write access for ingestion
CREATE POLICY "Service role write developer_signals" ON public.developer_signals
  FOR ALL TO service_role USING (TRUE);
