-- Replace the search RPC with a robust version:
-- 1. Use plainto_tsquery (safe for plain text, multi-word) and phraseto_tsquery fallback
-- 2. Drop the confidence_score gate — relevance score and provider filter are sufficient
-- 3. Add ilike fallback so searches still work when search_vector is empty
-- 4. Add "Latest" sort case

CREATE OR REPLACE FUNCTION public.search_ai_articles(
    search_query text DEFAULT '',
    category_filter text DEFAULT NULL,
    source_type_filter text DEFAULT NULL,
    verification_status_filter text DEFAULT NULL,
    sort_by text DEFAULT 'Most Relevant',
    limit_num integer DEFAULT 50,
    offset_num integer DEFAULT 0
) RETURNS SETOF public.ai_articles AS $$
DECLARE
    ts_query tsquery;
    search_term text;
BEGIN
    search_term := trim(search_query);

    -- Parse the search query safely. plainto_tsquery handles plain text (spaces = AND).
    IF search_term != '' THEN
        BEGIN
            ts_query := plainto_tsquery('english', search_term);
        EXCEPTION WHEN OTHERS THEN
            ts_query := NULL;
        END;
    END IF;

    RETURN QUERY
    SELECT a.*
    FROM public.ai_articles a
    WHERE
        -- Text match: search_vector (when populated) OR title/summary ilike fallback
        (
            search_term = ''
            OR (ts_query IS NOT NULL AND a.search_vector IS NOT NULL AND a.search_vector @@ ts_query)
            OR a.title ILIKE '%' || search_term || '%'
            OR a.summary ILIKE '%' || search_term || '%'
            OR a.company ILIKE '%' || search_term || '%'
            OR a.model_name ILIKE '%' || search_term || '%'
        )

        -- Category filter
        AND (category_filter IS NULL OR category_filter = '' OR category_filter = 'All'
             OR a.category = lower(category_filter)
             OR a.category = lower(replace(category_filter, ' ', '-')))

        -- Source type filter
        AND (source_type_filter IS NULL OR source_type_filter = '' OR source_type_filter = 'All Sources'
             OR a.source_type = lower(source_type_filter))

        -- Verification filter — when set, filter; when unset, NO confidence gate
        AND (
            verification_status_filter IS NULL
            OR verification_status_filter = ''
            OR verification_status_filter = 'All Verification'
            OR a.verification_status = replace(lower(verification_status_filter), ' ', '_')
        )

        -- Base quality guards
        AND a.source_url IS NOT NULL
        AND a.raw_provider != 'fallback'
        AND a.ai_relevance_score >= 45

    ORDER BY
        -- Most Relevant: ts_rank when vector exists, else title match boost
        CASE WHEN sort_by = 'Most Relevant' AND search_term != '' AND ts_query IS NOT NULL AND a.search_vector IS NOT NULL
             THEN ts_rank(a.search_vector, ts_query) * 100
             WHEN sort_by = 'Most Relevant' AND search_term != '' AND a.title ILIKE '%' || search_term || '%'
             THEN 50.0
             WHEN sort_by = 'Most Relevant'
             THEN 0.0
             ELSE 0.0 END DESC,

        -- AI relevance score as secondary for Most Relevant
        CASE WHEN sort_by = 'Most Relevant'
             THEN a.ai_relevance_score ELSE 0 END DESC,

        -- Highest Signal
        CASE WHEN sort_by = 'Highest Signal' THEN COALESCE(a.signal_score, 0) ELSE 0 END DESC,

        -- Highest Confidence
        CASE WHEN sort_by = 'Highest Confidence' THEN COALESCE(a.confidence_score, 0) ELSE 0 END DESC,

        -- Most Verified
        CASE WHEN sort_by = 'Most Verified' THEN
            CASE
                WHEN a.verification_status = 'verified' THEN 100
                WHEN a.verification_status = 'corroborated' THEN 90
                WHEN a.verification_status = 'single-source' THEN 70
                WHEN a.verification_status = 'single_source' THEN 70
                WHEN a.verification_status = 'developing' THEN 60
                ELSE 30
            END
        ELSE 0 END DESC,

        -- Fallback + Latest sort
        a.published_at DESC

    LIMIT limit_num
    OFFSET offset_num;
END;
$$ LANGUAGE plpgsql;

-- Ensure the search_vector column exists and has a GIN index
ALTER TABLE public.ai_articles
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      to_tsvector('english',
        coalesce(title, '') || ' ' ||
        coalesce(summary, '') || ' ' ||
        coalesce(dek, '') || ' ' ||
        coalesce(company, '') || ' ' ||
        coalesce(model_name, '') || ' ' ||
        coalesce(array_to_string(signal_tags, ' '), '') || ' ' ||
        coalesce(array_to_string(related_companies, ' '), '') || ' ' ||
        coalesce(array_to_string(related_models, ' '), '')
      )
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_ai_articles_search_vector
  ON public.ai_articles USING GIN(search_vector);
