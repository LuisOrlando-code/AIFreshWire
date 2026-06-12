-- Migration: 20260611000000_init_schema.sql
-- Create initial schema for AIFreshWire

-- ai_sources
CREATE TABLE ai_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    domain TEXT,
    source_type TEXT NOT NULL,
    reliability_tier TEXT NOT NULL,
    base_url TEXT,
    is_official BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_articles
CREATE TABLE ai_articles (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    dek TEXT,
    summary TEXT,
    url TEXT NOT NULL,
    source_name TEXT NOT NULL,
    source_domain TEXT,
    source_type TEXT NOT NULL,
    category TEXT NOT NULL,
    company TEXT,
    model_name TEXT,
    published_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    impact_score NUMERIC DEFAULT 0,
    confidence_score NUMERIC DEFAULT 0,
    signal_score NUMERIC DEFAULT 0,
    source_count INTEGER DEFAULT 1,
    signal_tags TEXT[] DEFAULT '{}',
    why_it_matters TEXT[] DEFAULT '{}',
    key_takeaways TEXT[] DEFAULT '{}',
    related_companies TEXT[] DEFAULT '{}',
    related_models TEXT[] DEFAULT '{}',
    raw_provider TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_article_sources
CREATE TABLE ai_article_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id TEXT REFERENCES ai_articles(id) ON DELETE CASCADE,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    source_domain TEXT,
    source_type TEXT NOT NULL,
    published_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_story_clusters
CREATE TABLE ai_story_clusters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cluster_slug TEXT UNIQUE NOT NULL,
    primary_article_id TEXT REFERENCES ai_articles(id) ON DELETE SET NULL,
    cluster_title TEXT NOT NULL,
    normalized_key TEXT NOT NULL,
    category TEXT NOT NULL,
    company TEXT,
    model_name TEXT,
    source_count INTEGER DEFAULT 1,
    highest_signal_score NUMERIC DEFAULT 0,
    confidence_score NUMERIC DEFAULT 0,
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_fetch_runs
CREATE TABLE ai_fetch_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL,
    status TEXT NOT NULL,
    started_at TIMESTAMPTZ NOT NULL,
    finished_at TIMESTAMPTZ,
    items_fetched INTEGER DEFAULT 0,
    items_inserted INTEGER DEFAULT 0,
    items_updated INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_briefings
CREATE TABLE ai_briefings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    briefing_date DATE UNIQUE NOT NULL,
    title TEXT NOT NULL,
    summary TEXT,
    top_story_ids TEXT[] DEFAULT '{}',
    model_update_id TEXT,
    company_move_id TEXT,
    research_story_id TEXT,
    tool_story_id TEXT,
    policy_story_id TEXT,
    what_to_watch_next TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ai_enrichment_cache
CREATE TABLE ai_enrichment_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id TEXT REFERENCES ai_articles(id) ON DELETE CASCADE,
    method TEXT NOT NULL,
    model TEXT,
    why_it_matters TEXT[],
    key_takeaways TEXT[],
    confidence_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- newsletter_subscribers
CREATE TABLE newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE ai_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_article_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_story_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_fetch_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_briefings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_enrichment_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Read policies for public access to public intelligence data
CREATE POLICY "Allow public read-only access to ai_articles" ON ai_articles FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access to ai_story_clusters" ON ai_story_clusters FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access to ai_briefings" ON ai_briefings FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access to ai_sources" ON ai_sources FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access to ai_article_sources" ON ai_article_sources FOR SELECT USING (true);

-- Insert policies
CREATE POLICY "Allow public insert to newsletter_subscribers" ON newsletter_subscribers FOR INSERT WITH CHECK (true);
