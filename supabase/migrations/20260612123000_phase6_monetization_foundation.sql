-- Phase 6 monetization foundation.
-- Non-destructive lead-capture tables and sponsored-content flags.

ALTER TABLE public.ai_articles
ADD COLUMN IF NOT EXISTS is_sponsored BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS sponsor_name TEXT,
ADD COLUMN IF NOT EXISTS sponsor_url TEXT,
ADD COLUMN IF NOT EXISTS sponsorship_disclosure TEXT;

CREATE TABLE IF NOT EXISTS public.sponsor_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  website TEXT,
  budget_range TEXT,
  campaign_goal TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pro_waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  use_case TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.b2b_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  team_size TEXT,
  use_case TEXT NOT NULL,
  budget_range TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_name TEXT NOT NULL,
  company_name TEXT,
  website TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  launch_date DATE,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  is_paid_submission_interest BOOLEAN NOT NULL DEFAULT FALSE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.sponsor_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pro_waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to sponsor_inquiries" ON public.sponsor_inquiries;
CREATE POLICY "Allow public insert to sponsor_inquiries"
ON public.sponsor_inquiries
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert to pro_waitlist" ON public.pro_waitlist;
CREATE POLICY "Allow public insert to pro_waitlist"
ON public.pro_waitlist
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert to b2b_inquiries" ON public.b2b_inquiries;
CREATE POLICY "Allow public insert to b2b_inquiries"
ON public.b2b_inquiries
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert to tool_submissions" ON public.tool_submissions;
CREATE POLICY "Allow public insert to tool_submissions"
ON public.tool_submissions
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow admin read to sponsor_inquiries" ON public.sponsor_inquiries;
CREATE POLICY "Allow admin read to sponsor_inquiries"
ON public.sponsor_inquiries
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'info.tagdesigns@gmail.com');

DROP POLICY IF EXISTS "Allow admin read to pro_waitlist" ON public.pro_waitlist;
CREATE POLICY "Allow admin read to pro_waitlist"
ON public.pro_waitlist
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'info.tagdesigns@gmail.com');

DROP POLICY IF EXISTS "Allow admin read to b2b_inquiries" ON public.b2b_inquiries;
CREATE POLICY "Allow admin read to b2b_inquiries"
ON public.b2b_inquiries
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'info.tagdesigns@gmail.com');

DROP POLICY IF EXISTS "Allow admin read to tool_submissions" ON public.tool_submissions;
CREATE POLICY "Allow admin read to tool_submissions"
ON public.tool_submissions
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'info.tagdesigns@gmail.com');

DROP TRIGGER IF EXISTS set_sponsor_inquiries_updated_at ON public.sponsor_inquiries;
CREATE TRIGGER set_sponsor_inquiries_updated_at
BEFORE UPDATE ON public.sponsor_inquiries
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_pro_waitlist_updated_at ON public.pro_waitlist;
CREATE TRIGGER set_pro_waitlist_updated_at
BEFORE UPDATE ON public.pro_waitlist
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_b2b_inquiries_updated_at ON public.b2b_inquiries;
CREATE TRIGGER set_b2b_inquiries_updated_at
BEFORE UPDATE ON public.b2b_inquiries
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_tool_submissions_updated_at ON public.tool_submissions;
CREATE TRIGGER set_tool_submissions_updated_at
BEFORE UPDATE ON public.tool_submissions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Paid placement can buy visibility, not fake authority. Signal Score and
-- Confidence Score remain editorial/truth-layer fields and are not modified
-- by sponsorship flags.
