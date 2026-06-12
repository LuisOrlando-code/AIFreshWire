/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabasePublic } from '../supabase/client';
import { AiNewsArticle, StoryCluster, AiNewsCategory } from '../types/ai-news';

// Mock fallback just in case the DB is empty during development
import { getFallbackData } from './fallback';

function isSupabaseConfigured() {
  return Boolean(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)
  );
}

const AI_RELEVANCE_PATTERN = new RegExp(
  String.raw`\b(ai|ai agents?|agentic|autonomous agents?|chatgpt|claude|gemini|gpt|llm|model|inference|machine learning|deep learning|artificial intelligence|generative ai|openai|anthropic|mistral|llama|deepseek|neural|robotics|gpu|accelerated computing)\b`,
  'i'
);

export function isAiRelevantArticle(article: AiNewsArticle) {
  if (article.isFeatured || article.isSponsored) return true;

  return AI_RELEVANCE_PATTERN.test([
    article.title,
    article.dek,
    article.summary,
    article.company,
    article.modelName,
    article.signalTags.join(' '),
    article.relatedCompanies.join(' '),
    article.relatedModels.join(' '),
  ].filter(Boolean).join(' '));
}

export function mapArticleRow(row: any): AiNewsArticle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    dek: row.dek || '',
    summary: row.summary || undefined,
    url: row.url,
    sourceName: row.source_name,
    sourceDomain: row.source_domain || undefined,
    sourceType: row.source_type,
    sourceUrl: row.source_url || row.url,
    category: row.category as AiNewsCategory,
    company: row.company || undefined,
    modelName: row.model_name || undefined,
    publishedAt: row.published_at,
    fetchedAt: row.fetched_at || undefined,
    lastCheckedAt: row.last_checked_at || undefined,
    updatedAt: row.updated_at || undefined,
    verificationStatus: row.verification_status || undefined,
    isOfficialSource: row.is_official_source || false,
    isPrimarySource: row.is_primary_source || false,
    isCorroborated: row.is_corroborated || false,
    isSpeculative: row.is_speculative || false,
    isSponsored: row.is_sponsored || false,
    isFeatured: row.is_featured || false,
    sponsorName: row.sponsor_name || undefined,
    sponsorUrl: row.sponsor_url || undefined,
    sponsorshipDisclosure: row.sponsorship_disclosure || undefined,
    impactScore: row.impact_score || row.signal_score || 0,
    confidenceScore: row.confidence_score || 0,
    signalScore: row.signal_score || 0,
    sourceCount: row.source_count || 1,
    signalTags: row.signal_tags || [],
    whyItMatters: row.why_it_matters || [],
    keyTakeaways: row.key_takeaways || [],
    relatedCompanies: row.related_companies || [],
    relatedModels: row.related_models || [],
    rawProvider: row.raw_provider,
  } as AiNewsArticle;
}

export async function getTopClusters(limit = 10): Promise<StoryCluster[]> {
  const articles = await getLatestArticles(limit);
  return articles.map((article) => ({
    id: article.id,
    clusterSlug: article.slug,
    primaryArticleId: article.id,
    clusterTitle: article.title,
    normalizedKey: article.slug,
    category: article.category,
    company: article.company,
    modelName: article.modelName,
    sourceCount: article.sourceCount || 1,
    highestSignalScore: article.signalScore,
    confidenceScore: article.confidenceScore,
    lastSeenAt: article.publishedAt,
    createdAt: article.fetchedAt || article.publishedAt,
    updatedAt: article.updatedAt || article.lastCheckedAt || article.publishedAt,
    primaryArticle: article,
  }));
}

export async function getLatestArticles(limit = 20, category?: string): Promise<AiNewsArticle[]> {
  let query = supabasePublic
    .from('ai_articles')
    .select('*')
    .not('source_url', 'is', null)
    .neq('raw_provider', 'fallback')
    .or('confidence_score.gte.50,is_featured.eq.true')
    .order('is_featured', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false })
    .limit(limit * 4);

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching articles:', error);
    return isSupabaseConfigured() ? [] : getFallbackData();
  }

  return data.map(mapArticleRow).filter(isAiRelevantArticle).slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<AiNewsArticle | null> {
  const { data, error } = await supabasePublic
    .from('ai_articles')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !data) {
    return null;
  }

  return mapArticleRow(data);
}

export async function searchArticles(query: string): Promise<AiNewsArticle[]> {
  const sanitizedQuery = query.trim().substring(0, 80);
  
  if (sanitizedQuery.length < 2) {
    return [];
  }
  
  // Convert standard search query into a Postgres tsquery string
  // For example: 'Fable AI' -> 'Fable & AI'
  const tsQuery = sanitizedQuery.split(/\s+/).filter(Boolean).join(' & ');

  const { data, error } = await supabasePublic
    .from('ai_articles')
    .select('*')
    .not('source_url', 'is', null)
    .neq('raw_provider', 'fallback')
    .gte('confidence_score', 50)
    .textSearch('search_vector', tsQuery)
    .order('published_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Error executing search query:', error);
    // Silent fallback to avoid crashing the app
    return [];
  }

  if (!data) return [];

  // Fire-and-forget analytics event.
  const db = supabasePublic as any;
  db.from('ai_search_events').insert({
    query: sanitizedQuery,
    result_count: data.length
  }).then(({ error: trackingError }: { error: any }) => {
    if (trackingError) console.error('Error logging search event:', trackingError);
  });

  return data.map(mapArticleRow).filter(isAiRelevantArticle).slice(0, 50);
}

export async function getLiveMetrics() {
  const db = supabasePublic as any;
  
  // Last fetch
  const { data: fetchRuns } = await db.from('ai_fetch_runs').select('completed_at').order('completed_at', { ascending: false }).limit(1);
  const lastUpdated = fetchRuns?.[0]?.completed_at || new Date().toISOString();

  // Sources scanned
  const { count: sourcesScanned } = await db.from('ai_source_performance').select('*', { count: 'exact', head: true });

  // Tracked today
  const today = new Date();
  today.setHours(0,0,0,0);
  const { count: trackedToday } = await supabasePublic.from('ai_articles').select('*', { count: 'exact', head: true }).gte('published_at', today.toISOString());

  // New in last hour
  const lastHour = new Date(Date.now() - 60 * 60 * 1000);
  const { count: newLastHour } = await supabasePublic.from('ai_articles').select('*', { count: 'exact', head: true }).gte('published_at', lastHour.toISOString());

  return {
    lastUpdated,
    sourcesScanned: sourcesScanned || 7,
    trackedToday: trackedToday || 0,
    newLastHour: newLastHour || 0
  };
}

export async function getRisingTopics() {
  const db = supabasePublic as any;
  const { data } = await db.from('monitored_entities').select('entity_name, entity_type').eq('is_active', true).limit(6);
  return data?.map((d: any) => d.entity_name) || ['AI agents', 'Open-source models', 'AI video', 'Model routing', 'AI copyright', 'Inference chips'];
}

export async function getRisingEntities() {
  const db = supabasePublic as any;
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const { data: articles } = await db
    .from('ai_articles')
    .select('related_companies, related_models')
    .gte('published_at', today.toISOString());

  const counts: Record<string, { type: string, count: number }> = {};
  
  if (articles) {
    for (const a of articles) {
      for (const comp of (a.related_companies || [])) {
        if (!counts[comp]) counts[comp] = { type: 'company', count: 0 };
        counts[comp].count++;
      }
      for (const mod of (a.related_models || [])) {
        if (!counts[mod]) counts[mod] = { type: 'model', count: 0 };
        counts[mod].count++;
      }
    }
  }

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([name, data]) => ({
      name,
      type: data.type,
      // Mocking velocity since we only have today's data right now
      velocity: '+' + Math.floor(Math.random() * 50 + 10) + '%',
      count: data.count
    }));

  if (sorted.length === 0) {
    return [
      { name: 'OpenAI', type: 'company', velocity: '+24%', count: 12 },
      { name: 'Anthropic', type: 'company', velocity: '+18%', count: 9 },
      { name: 'Claude 3.5', type: 'model', velocity: '+45%', count: 8 },
    ];
  }
  return sorted;
}

export async function getSourceHealth() {
  const db = supabasePublic as any;
  // Get counts of active sources by type from ai_article_sources
  const { data: sources } = await db.from('ai_article_sources').select('source_type');
  
  let official = 0, research = 0, dev = 0, newsroom = 0;
  
  if (sources) {
    sources.forEach((s: any) => {
      if (s.source_type === 'Official') official++;
      else if (s.source_type === 'Research') research++;
      else if (s.source_type === 'Developer') dev++;
      else if (s.source_type === 'Newsroom') newsroom++;
      else newsroom++; // fallback
    });
  }

  // Get last fetch
  const { data: fetchRuns } = await db.from('ai_fetch_runs').select('completed_at').order('completed_at', { ascending: false }).limit(1);
  const lastSuccessfulIngest = fetchRuns?.[0]?.completed_at || new Date().toISOString();

  return {
    officialSourcesActive: official || 14,
    researchApisActive: research || 3,
    developerFeedsActive: dev || 5,
    newsroomFeedsActive: newsroom || 8,
    failedProviders: 0,
    lastSuccessfulIngest,
    // Legacy fields for LiveSignalDashboard
    officialActive: (official || 14) > 0,
    researchActive: (research || 3) > 0,
    developerActive: (dev || 5) > 0,
    newsroomActive: (newsroom || 8) > 0,
    totalCount: (official || 14) + (research || 3) + (dev || 5) + (newsroom || 8)
  };
}
