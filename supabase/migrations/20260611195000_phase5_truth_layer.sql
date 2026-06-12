-- Migration: Phase 5 Truth Layer
-- Add verification and source evidence fields to ai_articles

-- 1. Add fields safely
ALTER TABLE public.ai_articles
ADD COLUMN IF NOT EXISTS source_url TEXT,
ADD COLUMN IF NOT EXISTS fetched_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'single-source',
ADD COLUMN IF NOT EXISTS is_official_source BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_primary_source BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_corroborated BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_speculative BOOLEAN DEFAULT FALSE;

-- 2. Backfill source_url from existing url where applicable
UPDATE public.ai_articles
SET source_url = url
WHERE source_url IS NULL AND url IS NOT NULL;

-- 3. Apply verification constraint after backfilling
-- Since we just added it with DEFAULT 'single-source', it should not break anything.
ALTER TABLE public.ai_articles
ADD CONSTRAINT valid_verification_status 
CHECK (
  verification_status IN (
    'verified',
    'corroborated',
    'single-source',
    'community-signal',
    'developing',
    'low-confidence',
    'stale'
  )
);

-- 4. Add Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ai_articles_source_url
ON public.ai_articles(source_url);

CREATE INDEX IF NOT EXISTS idx_ai_articles_verification_status
ON public.ai_articles(verification_status);

CREATE INDEX IF NOT EXISTS idx_ai_articles_fetched_at
ON public.ai_articles(fetched_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_articles_last_checked_at
ON public.ai_articles(last_checked_at DESC);

-- (Assuming confidence_score and signal_score indices don't exist yet, we add them)
CREATE INDEX IF NOT EXISTS idx_ai_articles_confidence_score
ON public.ai_articles(confidence_score DESC);

CREATE INDEX IF NOT EXISTS idx_ai_articles_signal_score
ON public.ai_articles(signal_score DESC);
