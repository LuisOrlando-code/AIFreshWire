-- Phase 8A lexical search hardening.
-- Replaces the search RPC with prefix matching, normalized filters, and homepage-trust safety gates.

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
    normalized_query text;
    ts_query tsquery;
    normalized_category text;
    normalized_source_type text;
    normalized_verification text;
BEGIN
    normalized_query := trim(regexp_replace(coalesce(search_query, ''), '[^[:alnum:]\s]+', ' ', 'g'));
    normalized_category := NULLIF(replace(lower(coalesce(category_filter, '')), ' ', '-'), 'all');
    normalized_source_type := NULLIF(replace(lower(coalesce(source_type_filter, '')), ' ', '-'), 'all-sources');
    normalized_verification := NULLIF(replace(lower(coalesce(verification_status_filter, '')), ' ', '-'), 'all-verification');

    IF normalized_query != '' THEN
        SELECT to_tsquery(
            'english',
            string_agg(quote_literal(term) || ':*', ' & ')
        )
        INTO ts_query
        FROM regexp_split_to_table(normalized_query, '\s+') AS term
        WHERE length(term) >= 2;
    END IF;

    RETURN QUERY
    SELECT a.*
    FROM public.ai_articles a
    WHERE
        (
            normalized_query = ''
            OR (
                ts_query IS NOT NULL
                AND a.search_vector @@ ts_query
            )
            OR lower(a.title) LIKE lower(normalized_query) || '%'
            OR lower(a.source_name) LIKE lower(normalized_query) || '%'
            OR lower(coalesce(a.company, '')) LIKE lower(normalized_query) || '%'
            OR lower(coalesce(a.model_name, '')) LIKE lower(normalized_query) || '%'
        )
        AND (normalized_category IS NULL OR a.category = normalized_category)
        AND (normalized_source_type IS NULL OR a.source_type = normalized_source_type)
        AND (normalized_verification IS NULL OR a.verification_status = normalized_verification)
        AND a.source_url IS NOT NULL
        AND a.source_name IS NOT NULL
        AND a.raw_provider != 'fallback'
        AND coalesce(a.content_origin, 'live-ingest') != 'fallback'
        AND coalesce(a.ai_relevance_score, 0) >= 70
        AND (
            normalized_verification IS NOT NULL
            OR coalesce(a.confidence_score, 0) >= 50
        )
    ORDER BY
        CASE WHEN sort_by = 'Most Relevant' AND normalized_query != '' AND ts_query IS NOT NULL
             THEN ts_rank(a.search_vector, ts_query) + (coalesce(a.signal_score, 0) * 0.01) + (coalesce(a.confidence_score, 0) * 0.005)
             ELSE 0 END DESC,
        CASE WHEN sort_by = 'Highest Signal' THEN coalesce(a.signal_score, 0) ELSE 0 END DESC,
        CASE WHEN sort_by = 'Highest Confidence' THEN coalesce(a.confidence_score, 0) ELSE 0 END DESC,
        CASE WHEN sort_by = 'Most Verified' THEN
            CASE
                WHEN a.verification_status = 'verified' THEN 100
                WHEN a.verification_status = 'corroborated' THEN 90
                WHEN a.verification_status = 'single-source' THEN 70
                WHEN a.verification_status = 'community-signal' THEN 65
                WHEN a.verification_status = 'developing' THEN 55
                ELSE 0
            END + coalesce(a.confidence_score, 0)
        ELSE 0 END DESC,
        a.published_at DESC
    LIMIT greatest(1, least(limit_num, 100))
    OFFSET greatest(0, offset_num);
END;
$$ LANGUAGE plpgsql STABLE;
