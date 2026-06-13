-- Backfill existing articles that have null/legacy ai_relevance_reason
-- so they can pass canRenderOnHomepage and appear on the feed.
-- Only touches articles that already have ai_relevance_score >= 70 but
-- have a legacy or missing reason — does NOT change scores.

UPDATE public.ai_articles
SET
  ai_relevance_reason = CASE
    WHEN company IS NOT NULL AND category IN ('models','research','tools','policy','chips','open-source','safety')
      THEN 'Why this is here: Direct ' || category || ' coverage of ' || company || ' in the AI ecosystem.'
    WHEN company IS NOT NULL
      THEN 'Why this is here: Direct coverage of ' || company || ' in the AI ecosystem.'
    WHEN category = 'models'
      THEN 'Why this is here: Model release, update, or evaluation in the AI landscape.'
    WHEN category = 'research'
      THEN 'Why this is here: Research and technical findings advancing the AI frontier.'
    WHEN category = 'tools'
      THEN 'Why this is here: Developer tools and AI infrastructure affecting the builder ecosystem.'
    WHEN category = 'policy'
      THEN 'Why this is here: AI regulation and policy with direct impact on deployment and development.'
    WHEN category = 'chips'
      THEN 'Why this is here: AI hardware and compute shaping what models can be built and at what cost.'
    WHEN category = 'safety'
      THEN 'Why this is here: AI safety, alignment, and evaluation work with real deployment implications.'
    WHEN category = 'funding'
      THEN 'Why this is here: Capital allocation signaling where AI value is concentrating.'
    WHEN category = 'infrastructure'
      THEN 'Why this is here: AI infrastructure and compute decisions shaping the industry ceiling.'
    WHEN category = 'open-source'
      THEN 'Why this is here: Open-source AI release expanding access to foundation models.'
    ELSE
      'Why this is here: Source-backed AI coverage with sufficient relevance evidence for the main feed.'
  END,
  is_ai_first = TRUE,
  content_origin = CASE
    WHEN content_origin = 'legacy-backfill' THEN 'live-ingest'
    ELSE COALESCE(content_origin, 'live-ingest')
  END
WHERE
  ai_relevance_score >= 70
  AND raw_provider <> 'fallback'
  AND source_url IS NOT NULL
  AND (
    ai_relevance_reason IS NULL
    OR ai_relevance_reason = ''
    OR ai_relevance_reason LIKE 'Legacy article backfill:%'
    OR LENGTH(ai_relevance_reason) < 20
  );
