-- Adds scheduling metadata for the autonomous editorial pipeline.
-- Safe: no existing draft content is modified by this migration.

ALTER TABLE public.blog_drafts
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS auto_publish boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS schedule_reason text;

CREATE INDEX IF NOT EXISTS idx_blog_drafts_autopublish_due
  ON public.blog_drafts (scheduled_at)
  WHERE status = 'approved' AND human_review_required = false AND auto_publish = true;

CREATE INDEX IF NOT EXISTS idx_blog_drafts_published_at
  ON public.blog_drafts (published_at DESC)
  WHERE status = 'published';
