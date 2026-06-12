import { supabaseAdmin } from '../supabase/client';
import { getLatestArticles } from '../data/fetchFromSupabase';

export async function buildBriefing() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Fetch today's top articles
  const allLatest = await getLatestArticles(50);
  
  // Filter for today
  const todaysArticles = allLatest.filter(a => new Date(a.publishedAt) >= today);

  if (todaysArticles.length === 0) {
    console.log('No articles found for today to build a briefing.');
    return null;
  }

  // Categorize
  const models = todaysArticles.filter(a => a.category === 'models').sort((a, b) => b.signalScore - a.signalScore);
  const companies = todaysArticles.filter(a => a.category === 'companies').sort((a, b) => b.signalScore - a.signalScore);
  const research = todaysArticles.filter(a => a.category === 'research').sort((a, b) => b.signalScore - a.signalScore);
  const tools = todaysArticles.filter(a => a.category === 'tools').sort((a, b) => b.signalScore - a.signalScore);
  const policy = todaysArticles.filter(a => a.category === 'policy').sort((a, b) => b.signalScore - a.signalScore);

  const topStories = todaysArticles.sort((a, b) => b.signalScore - a.signalScore).slice(0, 5);
  
  // Extract rising entities (companies/models mentioned heavily today)
  const entityCounts = new Map<string, number>();
  todaysArticles.forEach(a => {
    a.relatedCompanies.concat(a.relatedModels).forEach(e => {
      entityCounts.set(e, (entityCounts.get(e) || 0) + 1);
    });
  });
  const risingEntities = Array.from(entityCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(e => e[0]);

  const briefing = {
    title: `AI Intelligence Briefing: ${today.toLocaleDateString()}`,
    briefing_date: today.toISOString().split('T')[0],
    top_story_ids: topStories.map(a => a.id),
    model_update_id: models[0]?.id || null,
    company_move_id: companies[0]?.id || null,
    research_story_id: research[0]?.id || null,
    tool_story_id: tools[0]?.id || null,
    policy_story_id: policy[0]?.id || null,
    what_to_watch_next: risingEntities.slice(0, 3).map(e => `Keep an eye on developments from ${e}`),
  };

  const { data, error } = await supabaseAdmin
    .from('ai_briefings')
    .upsert(briefing, { onConflict: 'briefing_date' })
    .select('id')
    .single();

  if (error) {
    console.error('Failed to build briefing:', error);
    throw error;
  }

  return data;
}
