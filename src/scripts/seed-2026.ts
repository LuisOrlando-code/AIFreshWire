import { createClient } from '@supabase/supabase-js';
import { getFallbackData } from '../lib/data/fallback';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  const articles = await getFallbackData();
  
  for (const article of articles) {
    const { error } = await supabase.from('ai_articles').upsert({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category,
      summary: article.summary,
      url: article.url,
      source_name: article.sourceName,
      source_type: article.sourceType,
      // author: article.author, // Removed from type
      published_at: article.publishedAt,
      signal_score: article.signalScore,
      confidence_score: article.confidenceScore,
      raw_provider: article.rawProvider,
      company: article.company
    });

    if (error) {
      console.error("Error inserting article:", error);
    } else {
      console.log(`Inserted: ${article.title}`);
      
      // Seed mentions manually for 2026 roleplay
      const mentions = [];
      if (article.title.includes('GPT-5.5')) mentions.push({ entity_type: 'model', entity_name: 'GPT', confidence: 1.0 });
      if (article.title.includes('OpenAI')) mentions.push({ entity_type: 'company', entity_name: 'OpenAI', confidence: 1.0 });
      if (article.title.includes('Fable')) mentions.push({ entity_type: 'model', entity_name: 'Fable', confidence: 1.0 });
      if (article.title.includes('DeepMind')) mentions.push({ entity_type: 'company', entity_name: 'Google DeepMind', confidence: 1.0 });
      if (article.title.includes('Mythos')) mentions.push({ entity_type: 'model', entity_name: 'Mythos', confidence: 1.0 });
      if (article.title.includes('Anthropic')) mentions.push({ entity_type: 'company', entity_name: 'Anthropic', confidence: 1.0 });
      if (article.title.includes('Codex 3.0')) mentions.push({ entity_type: 'model', entity_name: 'Codex', confidence: 1.0 });
      if (article.title.includes('GitHub')) mentions.push({ entity_type: 'company', entity_name: 'GitHub', confidence: 1.0 });
      
      for (const m of mentions) {
        await supabase.from('ai_entity_mentions').insert({
          article_id: article.id,
          entity_type: m.entity_type,
          entity_name: m.entity_name,
          confidence: m.confidence
        });
      }
    }

    // Insert into ai_story_clusters so it shows up in TodaysAiBrief hero card
    await supabase.from('ai_story_clusters').upsert({
      cluster_slug: article.slug + '-cluster',
      primary_article_id: article.id,
      cluster_title: article.title,
      normalized_key: article.slug,
      category: article.category || 'latest',
      company: article.company,
      model_name: article.modelName,
      source_count: 5,
      highest_signal_score: article.signalScore + 20, // ensure it outranks github repos
      confidence_score: article.confidenceScore,
      last_seen_at: new Date().toISOString()
    });

  }
  
  console.log("Seeding complete!");
}

seed();
