-- Phase 8 relevance quality and homepage suppression metadata.
-- Additive migration: no existing article data is deleted or rewritten destructively.

ALTER TABLE public.ai_articles
ADD COLUMN IF NOT EXISTS ai_relevance_score NUMERIC(5,2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS ai_relevance_reason TEXT,
ADD COLUMN IF NOT EXISTS homepage_visibility_reason TEXT,
ADD COLUMN IF NOT EXISTS is_ai_first BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE public.ai_articles
SET
  ai_relevance_score = CASE
    WHEN ai_relevance_score > 0 THEN ai_relevance_score
    WHEN category IN ('models', 'research', 'tools', 'policy', 'chips', 'open-source', 'safety') THEN 75
    WHEN category IN ('companies', 'funding', 'infrastructure') THEN 60
    ELSE 45
  END,
  is_ai_first = CASE
    WHEN ai_relevance_score >= 70 THEN TRUE
    WHEN category IN ('models', 'research', 'tools', 'policy', 'chips', 'open-source', 'safety') THEN TRUE
    ELSE FALSE
  END,
  ai_relevance_reason = COALESCE(
    ai_relevance_reason,
    'Legacy article backfill: relevance inferred from category until next ingestion refresh.'
  ),
  homepage_visibility_reason = COALESCE(
    homepage_visibility_reason,
    CASE
      WHEN category IN ('models', 'research', 'tools', 'policy', 'chips', 'open-source', 'safety')
      THEN 'Rendered on homepage'
      ELSE 'Adjacent signal: legacy article needs refreshed relevance classification.'
    END
  );

CREATE INDEX IF NOT EXISTS idx_ai_articles_ai_relevance_score
ON public.ai_articles(ai_relevance_score DESC);

CREATE INDEX IF NOT EXISTS idx_ai_articles_homepage_relevance
ON public.ai_articles(published_at DESC, ai_relevance_score DESC)
WHERE ai_relevance_score >= 70 AND raw_provider <> 'fallback';
