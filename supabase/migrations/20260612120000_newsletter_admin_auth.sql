-- Phase 6 admin/newsletter foundation.
-- Adds source attribution and admin-only reads for newsletter signups.

ALTER TABLE public.newsletter_subscribers
ADD COLUMN IF NOT EXISTS source_page TEXT DEFAULT 'unknown',
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_newsletter_subscribers_updated_at ON public.newsletter_subscribers;
CREATE TRIGGER set_newsletter_subscribers_updated_at
BEFORE UPDATE ON public.newsletter_subscribers
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Allow admin read to newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Allow admin read to newsletter_subscribers"
ON public.newsletter_subscribers
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'info.tagdesigns@gmail.com');
