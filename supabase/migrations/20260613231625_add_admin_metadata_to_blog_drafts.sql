-- Add admin_metadata JSONB column to blog_drafts table
ALTER TABLE blog_drafts ADD COLUMN admin_metadata JSONB DEFAULT '{}'::jsonb;
