-- Migration: Create blog_drafts table

CREATE TYPE blog_draft_status AS ENUM ('draft', 'review', 'approved', 'published', 'rejected');

CREATE TABLE IF NOT EXISTS public.blog_drafts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    title text NOT NULL,
    slug text NOT NULL UNIQUE,
    meta_title text,
    meta_description text,
    excerpt text,
    body_markdown text NOT NULL,
    source_urls text[] DEFAULT '{}'::text[],
    source_article_ids uuid[] DEFAULT '{}'::uuid[],
    ai_model_provider text DEFAULT 'openrouter',
    ai_model_name text NOT NULL,
    prompt_version text NOT NULL,
    generated_at timestamptz DEFAULT now(),
    approved_at timestamptz,
    human_review_required boolean DEFAULT true,
    status blog_draft_status DEFAULT 'draft'::blog_draft_status,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.blog_drafts ENABLE ROW LEVEL SECURITY;

-- Allow read access to anyone IF status is published and human_review_required is false and approved_at is not null
CREATE POLICY "Public can view published and approved blog drafts"
    ON public.blog_drafts FOR SELECT
    USING (status = 'published' AND human_review_required = false AND approved_at IS NOT NULL);

-- In a real app, you'd restrict these to admin users via auth.uid() or similar.
-- For now, relying on the admin API route for secure access. 
-- Let's create an admin-only policy or simply allow all for service_role since API routes use service role or admin context.
CREATE POLICY "Service role has full access"
    ON public.blog_drafts
    USING (true)
    WITH CHECK (true);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_blog_drafts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blog_drafts_updated_at_trigger
BEFORE UPDATE ON public.blog_drafts
FOR EACH ROW EXECUTE FUNCTION update_blog_drafts_updated_at();
