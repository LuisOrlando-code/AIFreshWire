-- Create story_clusters table
CREATE TABLE IF NOT EXISTS public.story_clusters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    primary_story_id text REFERENCES public.ai_articles(id),
    theme text NOT NULL,
    source_count integer DEFAULT 1,
    first_seen timestamp with time zone NOT NULL DEFAULT now(),
    last_updated timestamp with time zone NOT NULL DEFAULT now(),
    signal_score integer DEFAULT 0,
    confidence_score integer DEFAULT 0,
    claim_status text,
    related_entities text[] DEFAULT '{}'::text[],
    related_models text[] DEFAULT '{}'::text[],
    what_changed text,
    what_to_watch_next text[] DEFAULT '{}'::text[],
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add cluster reference to ai_articles
ALTER TABLE public.ai_articles
  ADD COLUMN IF NOT EXISTS cluster_id uuid REFERENCES public.story_clusters(id);

CREATE INDEX IF NOT EXISTS idx_ai_articles_cluster_id ON public.ai_articles(cluster_id);

-- Create briefing_items table
CREATE TABLE IF NOT EXISTS public.briefing_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cluster_id uuid REFERENCES public.story_clusters(id),
    article_id text REFERENCES public.ai_articles(id),
    briefing_date date NOT NULL DEFAULT CURRENT_DATE,
    title text NOT NULL,
    summary text,
    why_it_matters text,
    what_to_watch_next text[] DEFAULT '{}'::text[],
    signal_score integer DEFAULT 0,
    is_published boolean DEFAULT true,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_briefing_items_date ON public.briefing_items(briefing_date);
