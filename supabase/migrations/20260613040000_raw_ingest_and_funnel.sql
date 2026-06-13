-- Create raw_ingest_items table to store the complete firehose before any filtering
CREATE TABLE IF NOT EXISTS public.raw_ingest_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    provider text NOT NULL,
    source_url text NOT NULL,
    source_name text,
    raw_title text NOT NULL,
    raw_summary text,
    fetched_at timestamp with time zone NOT NULL DEFAULT now(),
    normalized boolean DEFAULT false,
    pipeline_status text NOT NULL DEFAULT 'raw', -- 'raw', 'normalized', 'rejected', 'developer_signal', 'publishable_article', 'clustered', 'briefing_candidate'
    rejection_reason text,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Index for quick lookups
CREATE INDEX IF NOT EXISTS idx_raw_ingest_items_source_url ON public.raw_ingest_items(source_url);
CREATE INDEX IF NOT EXISTS idx_raw_ingest_items_pipeline_status ON public.raw_ingest_items(pipeline_status);

-- We also need developer_signals if it doesn't already exist formally (or we can just repurpose ai_articles with a content lane, 
-- but the user specified a separation. Let's create developer_signals table if we want, OR better, let's use the content_lane on ai_articles.
-- The user code `await (supabase as any).from('developer_signals').upsert` implies it exists or should exist.
-- Let's formally define it if missing.

CREATE TABLE IF NOT EXISTS public.developer_signals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    url text NOT NULL UNIQUE,
    source_url text,
    source_name text,
    source_domain text,
    raw_provider text,
    category text,
    summary text,
    published_at timestamp with time zone,
    ai_relevance_score integer DEFAULT 0,
    confidence_score integer DEFAULT 0,
    signal_tags text[] DEFAULT '{}'::text[],
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Update ai_fetch_runs to have the new rejection columns if they don't exist
ALTER TABLE public.ai_fetch_runs
  ADD COLUMN IF NOT EXISTS rejected_missing_source integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_invalid_url integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_missing_date integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rejected_truth_audit integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS developer_signals_routed integer DEFAULT 0;
