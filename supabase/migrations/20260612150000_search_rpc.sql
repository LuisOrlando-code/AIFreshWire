-- Create the optimized lexical search function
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
BEGIN
    -- Parse the search query into a tsquery object if provided
    IF search_query != '' THEN
        ts_query := to_tsquery('english', search_query);
    END IF;

    RETURN QUERY
    SELECT a.*
    FROM public.ai_articles a
    WHERE
        -- Match search vector if a query is provided
        (search_query = '' OR a.search_vector @@ ts_query)
        
        -- Apply category filter
        AND (category_filter IS NULL OR category_filter = 'All' OR a.category = lower(category_filter))
        
        -- Apply source type filter
        AND (source_type_filter IS NULL OR source_type_filter = 'All Sources' OR a.source_type = lower(source_type_filter))
        
        -- Apply verification status filter. If NULL, apply default safety limit of >= 50 confidence or verified
        AND (
            (verification_status_filter IS NOT NULL AND verification_status_filter != 'All Verification' AND a.verification_status = replace(lower(verification_status_filter), ' ', '_'))
            OR 
            ((verification_status_filter IS NULL OR verification_status_filter = 'All Verification') AND a.confidence_score >= 50)
        )
        
        -- Base safety rules
        AND a.source_url IS NOT NULL
        AND a.raw_provider != 'fallback'
    
    ORDER BY
        -- 1. Most Relevant: Mix of ts_rank, signal score, and confidence
        CASE WHEN sort_by = 'Most Relevant' AND search_query != '' 
             THEN ts_rank(a.search_vector, ts_query) + (a.signal_score * 0.01) + (a.confidence_score * 0.005)
             ELSE 0 END DESC,
        
        -- 2. Highest Signal
        CASE WHEN sort_by = 'Highest Signal' THEN a.signal_score ELSE 0 END DESC,
        
        -- 3. Highest Confidence
        CASE WHEN sort_by = 'Highest Confidence' THEN a.confidence_score ELSE 0 END DESC,
        
        -- 4. Most Verified
        CASE WHEN sort_by = 'Most Verified' THEN 
            CASE 
                WHEN a.verification_status = 'verified' THEN 100
                WHEN a.verification_status = 'corroborated' THEN 90
                WHEN a.verification_status = 'single_source' THEN 70
                WHEN a.verification_status = 'developing' THEN 60
                ELSE 0 
            END + a.confidence_score
        ELSE 0 END DESC,
        
        -- Fallback to newest first
        a.published_at DESC
        
    LIMIT limit_num
    OFFSET offset_num;
END;
$$ LANGUAGE plpgsql;
