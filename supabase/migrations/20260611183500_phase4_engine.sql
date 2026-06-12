-- Migration: Phase 4 Real-Time Signal Engine

-- 1. ai_fetch_runs
CREATE TABLE IF NOT EXISTS public.ai_fetch_runs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    provider TEXT NOT NULL,
    status TEXT NOT NULL, -- 'success', 'error', 'partial'
    articles_fetched INTEGER NOT NULL DEFAULT 0,
    articles_inserted INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

ALTER TABLE public.ai_fetch_runs ENABLE ROW LEVEL SECURITY;

-- 2. ai_entity_mentions
CREATE TABLE IF NOT EXISTS public.ai_entity_mentions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    article_id TEXT REFERENCES public.ai_articles(id) ON DELETE CASCADE,
    entity_type TEXT NOT NULL, -- 'company', 'model', 'tool', 'research_topic', 'policy_topic', 'chip', 'framework'
    entity_name TEXT NOT NULL,
    confidence NUMERIC(4,3) NOT NULL DEFAULT 1.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ai_entity_mentions_article_id_idx ON public.ai_entity_mentions(article_id);
CREATE INDEX IF NOT EXISTS ai_entity_mentions_name_idx ON public.ai_entity_mentions(entity_name);

ALTER TABLE public.ai_entity_mentions ENABLE ROW LEVEL SECURITY;

-- 3. ai_topic_performance
CREATE TABLE IF NOT EXISTS public.ai_topic_performance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    topic TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    article_count_24h INTEGER NOT NULL DEFAULT 0,
    article_count_7d INTEGER NOT NULL DEFAULT 0,
    avg_signal_score NUMERIC(5,2) NOT NULL DEFAULT 0,
    search_count_24h INTEGER NOT NULL DEFAULT 0,
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_topic_performance ENABLE ROW LEVEL SECURITY;

-- 4. ai_source_performance
CREATE TABLE IF NOT EXISTS public.ai_source_performance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    source_domain TEXT NOT NULL UNIQUE,
    source_name TEXT NOT NULL,
    articles_ingested INTEGER NOT NULL DEFAULT 0,
    avg_signal_score NUMERIC(5,2) NOT NULL DEFAULT 0,
    avg_confidence_score NUMERIC(5,2) NOT NULL DEFAULT 0,
    duplicate_rate NUMERIC(4,3) NOT NULL DEFAULT 0,
    error_count INTEGER NOT NULL DEFAULT 0,
    last_success_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_source_performance ENABLE ROW LEVEL SECURITY;

-- 5. monitored_entities
CREATE TABLE IF NOT EXISTS public.monitored_entities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    entity_name TEXT NOT NULL UNIQUE,
    entity_type TEXT NOT NULL,
    priority INTEGER NOT NULL DEFAULT 1,
    query_terms TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.monitored_entities ENABLE ROW LEVEL SECURITY;

-- Seed monitored_entities
INSERT INTO public.monitored_entities (entity_name, entity_type, priority, query_terms) VALUES
('OpenAI', 'company', 10, '{"OpenAI", "ChatGPT", "GPT-4", "Sam Altman"}'),
('Anthropic', 'company', 10, '{"Anthropic", "Claude"}'),
('Google DeepMind', 'company', 10, '{"Google DeepMind", "DeepMind", "Gemini"}'),
('Meta AI', 'company', 9, '{"Meta AI", "FAIR", "Llama"}'),
('Microsoft AI', 'company', 9, '{"Microsoft AI", "Copilot"}'),
('Nvidia', 'company', 9, '{"Nvidia", "H100", "B200", "Blackwell"}'),
('xAI', 'company', 8, '{"xAI", "Grok"}'),
('Mistral', 'company', 8, '{"Mistral", "Mixtral"}'),
('Perplexity', 'company', 8, '{"Perplexity"}'),
('Hugging Face', 'company', 8, '{"Hugging Face", "HF"}'),
('DeepSeek', 'company', 8, '{"DeepSeek"}'),
('Stability AI', 'company', 7, '{"Stability AI", "Stable Diffusion"}'),
('Claude', 'model', 10, '{"Claude 3", "Claude 3.5"}'),
('GPT', 'model', 10, '{"GPT-4o", "GPT-5"}'),
('Gemini', 'model', 10, '{"Gemini 1.5", "Gemini Pro"}'),
('Llama', 'model', 9, '{"Llama 3"}'),
('Grok', 'model', 8, '{"Grok-1", "Grok-1.5"}'),
('Qwen', 'model', 8, '{"Qwen", "Qwen2"}'),
('Flux', 'model', 7, '{"Flux.1"}'),
('AI agents', 'research_topic', 9, '{"agentic AI", "AI agents", "autonomous agents"}'),
('RAG', 'research_topic', 8, '{"RAG", "Retrieval-Augmented Generation"}'),
('LLM', 'research_topic', 9, '{"LLM", "Large Language Model"}'),
('multimodal AI', 'research_topic', 8, '{"multimodal"}'),
('AI safety', 'policy_topic', 9, '{"AI safety", "alignment", "superalignment"}'),
('AI copyright', 'policy_topic', 8, '{"AI copyright", "fair use", "training data lawsuit"}'),
('AI regulation', 'policy_topic', 9, '{"AI regulation", "EU AI Act", "SB 1047"}'),
('AI chips', 'chip', 9, '{"AI chips", "GPU shortage", "NPU", "TPU"}'),
('Fable', 'company', 8, '{"Fable", "Fable Studio", "Fable Simulation"}')
ON CONFLICT (entity_name) DO NOTHING;

-- 6. ai_enrichment_cache (if not exists)
CREATE TABLE IF NOT EXISTS public.ai_enrichment_cache (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    article_id TEXT REFERENCES public.ai_articles(id) ON DELETE CASCADE,
    cluster_id TEXT REFERENCES public.ai_story_clusters(id) ON DELETE CASCADE,
    enriched_summary TEXT,
    extracted_entities JSONB,
    signal_score_adjustment NUMERIC(5,2),
    confidence_score_adjustment NUMERIC(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_enrichment_cache ENABLE ROW LEVEL SECURITY;

-- Disable RLS for public selects if we want public access, but usually we use Service Role for engine, 
-- and anon access for reads. Let's allow anon reads:
CREATE POLICY "Allow public reads" ON public.ai_topic_performance FOR SELECT USING (true);
CREATE POLICY "Allow public reads" ON public.ai_source_performance FOR SELECT USING (true);
CREATE POLICY "Allow public reads" ON public.monitored_entities FOR SELECT USING (true);
CREATE POLICY "Allow public reads" ON public.ai_entity_mentions FOR SELECT USING (true);
