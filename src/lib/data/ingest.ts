/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@supabase/supabase-js';
import { FetchResult } from '../types/ai-news';
import { normalizeArticle } from '../normalize/normalizeArticle';
import { auditArticleTruth } from '../signal/auditArticleTruth';
import { clusterStories } from '../normalize/clusterStories';
import { persistClusters } from './persistToSupabase';
import { buildBriefing } from '../signal/buildBriefing';
import { revalidateNewsRoutes } from '../revalidate/revalidateNewsRoutes';
import { assessAiRelevance, getHomepageVisibilityReason, isFreshAiRelevantRawItem, normalizeEntityName } from '../signal/aiRelevance';

// Connectors
import { fetchAnthropicNews } from '../api/anthropic';
import { fetchArxivNews } from '../api/arxiv';
import { fetchDevToNews } from '../api/devto';
import { fetchGdeltNews } from '../api/gdelt';
import { fetchGithubNews } from '../api/github';
import { fetchGuardianNews } from '../api/guardian';
import { fetchHackerNews } from '../api/hackernews';
import { fetchRssNews } from '../api/rss';

// We need a Service Role key to bypass RLS for ingestion
const MAX_ARTICLE_AGE_DAYS = 21;

const getSupabase = () => {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Supabase URL and SUPABASE_SERVICE_ROLE_KEY are required for ingestion.');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  });
};

export async function runIngestionPipeline() {
  const startTime = Date.now();

  const results: FetchResult[] = await Promise.all([
    fetchAnthropicNews(),
    fetchArxivNews(),
    fetchDevToNews(),
    fetchGdeltNews(),
    fetchGithubNews(),
    fetchGuardianNews(),
    fetchHackerNews(),
    fetchRssNews()
  ]);

  let totalFetched = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let skipped = 0;
  let clustersUpdated = 0;
  const errors: string[] = [];
  const allArticles: ReturnType<typeof normalizeArticle>[] = [];

  const supabase = getSupabase();

  // Aggregate stats for source performance
  const sourceStats = new Map<string, {
    sourceName: string;
    articlesIngested: number;
    totalConfidence: number;
    errorCount: number;
  }>();

  // Fetch monitored entities to dynamically classify them
  const { data: monitoredEntitiesData } = await (supabase as any)
    .from('monitored_entities')
    .select('*')
    .eq('is_active', true);

  const monitoredEntities = monitoredEntitiesData || [];

  for (const result of results) {
    totalFetched += result.items.length;
    
    if (result.error && result.items.length === 0) {
      errors.push(`[${result.provider}] ${result.error}`);
      await logFetchRun(supabase, result, startTime, 0, 0);
      continue;
    }

    let providerInserted = 0;
    let providerUpdated = 0;

    for (const rawItem of result.items) {
      try {
        if (!isFreshRenderableRawItem(rawItem)) {
          skipped++;
          continue;
        }

        const article = normalizeArticle(rawItem);
        const audit = auditArticleTruth(article);

        if (!audit.canRenderInProduction || !audit.hasSourceUrl || audit.isLikelySynthetic) {
          skipped++;
          errors.push(`Skipped truth audit failure: ${article.title} (${audit.warnings.join('; ')})`);
          continue;
        }
        
        // Dynamic Entity Detection
        const detectedEntities: { name: string, type: string, confidence: number }[] = [];
        const contentText = `${article.title} ${article.summary}`.toLowerCase();
        
        for (const entity of monitoredEntities) {
          const terms = (entity.query_terms || []) as string[];
          let found = false;
          for (const term of terms) {
            if (contentText.includes(term.toLowerCase())) {
              found = true;
              break;
            }
          }
          if (found) {
            detectedEntities.push({
              name: normalizeEntityName(entity.entity_name),
              type: entity.entity_type,
              confidence: 0.9 // Base confidence
            });
            // Update article fields dynamically based on priority
            if (entity.entity_type === 'company' && !article.company) {
                article.company = normalizeEntityName(entity.entity_name);
              if (!article.relatedCompanies.includes(normalizeEntityName(entity.entity_name))) {
                article.relatedCompanies.push(normalizeEntityName(entity.entity_name));
              }
              if (!article.signalTags.includes(normalizeEntityName(entity.entity_name))) {
                article.signalTags.push(normalizeEntityName(entity.entity_name));
              }
            } else if (entity.entity_type === 'model' && !article.modelName) {
              article.modelName = entity.entity_name;
              if (!article.relatedModels.includes(entity.entity_name)) {
                article.relatedModels.push(entity.entity_name);
              }
              if (!article.signalTags.includes(entity.entity_name)) {
                article.signalTags.push(entity.entity_name);
              }
            }
          }
        }

        const relevance = assessAiRelevance(article);
        article.aiRelevanceScore = relevance.score;
        article.aiRelevanceReason = relevance.reason;
        article.isAiFirst = relevance.isAiFirst;
        article.homepageVisibilityReason = getHomepageVisibilityReason(article);
        article.signalTags = Array.from(new Set([...article.signalTags, ...relevance.matchedSignals].map(normalizeEntityName)));
        article.relatedCompanies = Array.from(new Set(article.relatedCompanies.map(normalizeEntityName)));
        article.confidenceScore = Math.max(0, Math.min(100, article.confidenceScore + (relevance.score >= 70 ? 2 : relevance.score >= 45 ? -8 : -20)));

        // Deduplication & Clustering
        // Simple cluster strategy: URL match in recent 24h
        const { data: existing } = await supabase
          .from('ai_articles')
          .select('id, url, title')
          .eq('source_url', article.sourceUrl || article.url)
          .limit(1)
          .single();

        if (existing) {
          await supabase
            .from('ai_articles')
            .update({
              last_checked_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              signal_score: article.signalScore,
              confidence_score: article.confidenceScore,
              verification_status: article.verificationStatus,
              is_official_source: article.isOfficialSource,
              is_primary_source: article.isPrimarySource,
              is_corroborated: article.isCorroborated,
              is_speculative: article.isSpeculative,
              content_origin: article.contentOrigin,
              ai_relevance_score: article.aiRelevanceScore,
              ai_relevance_reason: article.aiRelevanceReason,
              homepage_visibility_reason: article.homepageVisibilityReason,
              is_ai_first: article.isAiFirst,
            })
            .eq('id', existing.id);
          totalUpdated++;
          providerUpdated++;
          
          if (article.sourceDomain) {
            const stats = sourceStats.get(article.sourceDomain) || { sourceName: article.sourceName, articlesIngested: 0, totalConfidence: 0, errorCount: 0 };
            stats.articlesIngested++;
            stats.totalConfidence += article.confidenceScore;
            sourceStats.set(article.sourceDomain, stats);
          }

          allArticles.push(article);
          continue;
        }

        // Insert new article
        const { data: insertedArticle, error: insertError } = await supabase
          .from('ai_articles')
          .insert({
            id: article.id,
            slug: article.slug,
            title: article.title,
            dek: article.dek,
            summary: article.summary,
            url: article.url,
            source_name: article.sourceName,
            source_domain: article.sourceDomain,
            source_type: article.sourceType,
            category: article.category,
            company: article.company,
            model_name: article.modelName,
            published_at: article.publishedAt,
            fetched_at: article.fetchedAt,
            last_checked_at: article.lastCheckedAt,
            source_url: article.sourceUrl || article.url,
            verification_status: article.verificationStatus,
            is_official_source: article.isOfficialSource,
            is_primary_source: article.isPrimarySource,
            is_corroborated: article.isCorroborated,
            is_speculative: article.isSpeculative,
            content_origin: article.contentOrigin,
            impact_score: article.impactScore,
            signal_score: article.signalScore,
            confidence_score: article.confidenceScore,
            ai_relevance_score: article.aiRelevanceScore,
            ai_relevance_reason: article.aiRelevanceReason,
            homepage_visibility_reason: article.homepageVisibilityReason,
            is_ai_first: article.isAiFirst,
            source_count: article.sourceCount,
            signal_tags: article.signalTags,
            why_it_matters: article.whyItMatters,
            key_takeaways: article.keyTakeaways,
            related_companies: article.relatedCompanies,
            related_models: article.relatedModels,
            raw_provider: article.rawProvider
          })
          .select('id')
          .single();

        if (insertError) {
          console.error('Insert Error:', insertError);
          errors.push(`Failed to insert article: ${article.title}`);
          continue;
        }

        totalInserted++;
        providerInserted++;

        await supabase.from('ai_article_sources').insert({
          article_id: insertedArticle.id,
          source_name: article.sourceName,
          source_url: article.sourceUrl || article.url,
          source_domain: article.sourceDomain,
          source_type: article.sourceType,
          published_at: article.publishedAt,
        });

        // Insert detected entities
        if (insertedArticle && detectedEntities.length > 0) {
          const entityInserts = detectedEntities.map(e => ({
            article_id: insertedArticle.id,
            entity_type: e.type,
            entity_name: e.name,
            confidence: e.confidence
          }));
          // Fire and forget entity insertion using any casting
          (supabase as any).from('ai_entity_mentions').insert(entityInserts).then();
        }

        if (article.sourceDomain) {
          const stats = sourceStats.get(article.sourceDomain) || { sourceName: article.sourceName, articlesIngested: 0, totalConfidence: 0, errorCount: 0 };
          stats.articlesIngested++;
          stats.totalConfidence += article.confidenceScore;
          sourceStats.set(article.sourceDomain, stats);
        }

        allArticles.push(article);

      } catch (err: any) {
        console.error('Error processing item:', err);
        errors.push(`Processing error: ${err.message}`);
        
        if (rawItem.sourceDomain) {
          const stats = sourceStats.get(rawItem.sourceDomain) || { sourceName: rawItem.sourceName || 'Unknown', articlesIngested: 0, totalConfidence: 0, errorCount: 0 };
          stats.errorCount++;
          sourceStats.set(rawItem.sourceDomain, stats);
        }
      }
    }

    await logFetchRun(supabase, result, startTime, providerInserted, providerUpdated);
  }

  // Update source performance
  for (const [domain, stats] of sourceStats.entries()) {
    (supabase as any).from('ai_source_performance').upsert({
      source_domain: domain,
      source_name: stats.sourceName,
      last_success_at: stats.errorCount === 0 ? new Date().toISOString() : undefined,
      articles_ingested: stats.articlesIngested,
      avg_confidence_score: stats.articlesIngested > 0 ? Math.round(stats.totalConfidence / stats.articlesIngested) : 0,
      error_count: stats.errorCount
    }, { onConflict: 'source_domain' }).then();
  }

  // Run Clustering Pipeline
  if (allArticles.length > 0) {
    try {
      const clusters = clusterStories(allArticles);
      await persistClusters(clusters);
      clustersUpdated = clusters.length;
    } catch (err: any) {
      console.error('Error in clustering pipeline:', err);
      errors.push(`Clustering error: ${err.message}`);
    }
  }

  // Build Daily Briefing
  try {
    await buildBriefing();
  } catch (err: any) {
    console.error('Error building briefing:', err);
    errors.push(`Briefing error: ${err.message}`);
  }

  // Revalidate routes
  await revalidateNewsRoutes();

  return {
    status: 'ok',
    startedAt: new Date(startTime).toISOString(),
    finishedAt: new Date().toISOString(),
    fetched: totalFetched,
    inserted: totalInserted,
    updated: totalUpdated,
    skipped,
    clustersUpdated,
    errors
  };
}

function isFreshRenderableRawItem(item: { title?: string; summary?: string; url?: string; publishedAt?: string }) {
  if (!item.title || !item.url || !item.publishedAt) return false;
  if (!isFreshAiRelevantRawItem({ title: item.title, summary: item.summary })) return false;

  try {
    const parsedUrl = new URL(item.url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) return false;
  } catch {
    return false;
  }

  const publishedTime = new Date(item.publishedAt).getTime();
  if (Number.isNaN(publishedTime)) return false;

  const ageMs = Date.now() - publishedTime;
  const maxAgeMs = MAX_ARTICLE_AGE_DAYS * 24 * 60 * 60 * 1000;

  return ageMs >= 0 && ageMs <= maxAgeMs;
}

async function logFetchRun(
  supabase: ReturnType<typeof getSupabase>,
  result: FetchResult,
  startTime: number,
  inserted: number,
  updated: number
) {
  await (supabase as any).from('ai_fetch_runs').insert({
    id: crypto.randomUUID(),
    provider: result.provider,
    status: result.error ? (result.items.length > 0 ? 'partial' : 'error') : 'success',
    articles_fetched: result.items.length,
    articles_inserted: inserted,
    articles_updated: updated,
    error_message: result.error || null,
    started_at: new Date(startTime).toISOString(),
    completed_at: new Date().toISOString()
  });
}
