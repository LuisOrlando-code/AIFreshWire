-- Create analytics table
CREATE TABLE IF NOT EXISTS public.ai_search_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    query TEXT NOT NULL,
    result_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_search_events ENABLE ROW LEVEL SECURITY;

-- Allow public to insert search events, but only admins to read
CREATE POLICY "Allow public inserts to search events" ON public.ai_search_events
    FOR INSERT WITH CHECK (true);

-- Add search vector to articles
ALTER TABLE public.ai_articles 
ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Create function to update search vector
CREATE OR REPLACE FUNCTION public.ai_articles_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector =
        setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.dek, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(NEW.summary, '')), 'C') ||
        setweight(to_tsvector('english', coalesce(NEW.company, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.model_name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.source_name, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(NEW.source_domain, '')), 'C') ||
        setweight(to_tsvector('english', coalesce(NEW.category, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(NEW.raw_provider, '')), 'D') ||
        setweight(to_tsvector('english', coalesce(array_to_string(NEW.signal_tags, ' '), '')), 'B') ||
        setweight(to_tsvector('english', coalesce(array_to_string(NEW.related_companies, ' '), '')), 'A') ||
        setweight(to_tsvector('english', coalesce(array_to_string(NEW.related_models, ' '), '')), 'A');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS tr_ai_articles_search_vector ON public.ai_articles;
CREATE TRIGGER tr_ai_articles_search_vector
BEFORE INSERT OR UPDATE ON public.ai_articles
FOR EACH ROW EXECUTE FUNCTION public.ai_articles_search_vector_update();

-- Create GIN index
CREATE INDEX IF NOT EXISTS ai_articles_search_vector_idx ON public.ai_articles USING GIN (search_vector);

-- Backfill existing data to trigger the update
UPDATE public.ai_articles SET updated_at = NOW();
