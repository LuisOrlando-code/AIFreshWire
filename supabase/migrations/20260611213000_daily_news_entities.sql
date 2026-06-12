-- Migration: Daily AI news entity coverage
-- Adds current frontier-model terms so official source items classify cleanly.

INSERT INTO public.monitored_entities (entity_name, entity_type, priority, query_terms) VALUES
('Claude Fable', 'model', 10, '{"Claude Fable", "Fable 5", "Claude Fable 5"}'),
('Claude Mythos', 'model', 10, '{"Claude Mythos", "Mythos 5", "Claude Mythos 5", "Project Glasswing"}'),
('GPT-5.6', 'model', 9, '{"GPT-5.6", "GPT 5.6", "GPT-5.6 Pro"}')
ON CONFLICT (entity_name) DO UPDATE SET
  priority = EXCLUDED.priority,
  query_terms = EXCLUDED.query_terms,
  is_active = TRUE,
  updated_at = NOW();
