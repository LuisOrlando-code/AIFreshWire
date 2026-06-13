-- Add strictly typed fields to ai_articles (which we treat as our AiSignal schema)
ALTER TABLE public.ai_articles
  ADD COLUMN IF NOT EXISTS content_lane text DEFAULT 'news', -- 'news', 'developer_signal', 'research', 'policy', 'tool', 'funding', 'infrastructure', 'adjacent'
  ADD COLUMN IF NOT EXISTS signal_type text DEFAULT 'adjacent_signal', -- 'model_release', 'benchmark', 'research_paper', 'company_move', 'funding', 'policy', 'legal', 'tool_launch', 'open_source', 'infrastructure', 'safety', 'developer_repo', 'adjacent_signal'
  ADD COLUMN IF NOT EXISTS primary_entity text,
  ADD COLUMN IF NOT EXISTS source_entity text,
  ADD COLUMN IF NOT EXISTS model_owner text,
  ADD COLUMN IF NOT EXISTS infrastructure_provider text,
  ADD COLUMN IF NOT EXISTS mentioned_entities text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS what_changed text,
  ADD COLUMN IF NOT EXISTS who_is_affected text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS what_to_watch_next text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS homepage_eligible boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS briefing_eligible boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS search_indexed boolean DEFAULT false;

-- Indexes for the new fields
CREATE INDEX IF NOT EXISTS idx_ai_articles_content_lane ON public.ai_articles(content_lane);
CREATE INDEX IF NOT EXISTS idx_ai_articles_signal_type ON public.ai_articles(signal_type);
CREATE INDEX IF NOT EXISTS idx_ai_articles_homepage_eligible ON public.ai_articles(homepage_eligible);
CREATE INDEX IF NOT EXISTS idx_ai_articles_briefing_eligible ON public.ai_articles(briefing_eligible);
