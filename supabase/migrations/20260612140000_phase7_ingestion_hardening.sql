-- Remove duplicate articles based on source_url, keeping the one with the highest confidence_score
DELETE FROM public.ai_articles a
USING (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY source_url ORDER BY confidence_score DESC, published_at DESC) as rn
    FROM public.ai_articles
    WHERE source_url IS NOT NULL
) b
WHERE a.id = b.id AND b.rn > 1;

-- Now safe to add unique constraint
ALTER TABLE public.ai_articles
  DROP CONSTRAINT IF EXISTS ai_articles_source_url_unique;

ALTER TABLE public.ai_articles
  ADD CONSTRAINT ai_articles_source_url_unique UNIQUE (source_url);
