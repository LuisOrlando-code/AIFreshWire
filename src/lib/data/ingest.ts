/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@supabase/supabase-js';
import { FetchResult, RawNewsItem } from '../types/ai-news';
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

const MAX_ARTICLE_AGE_DAYS = 21;

// Provider quality tiers — determines eligibility for main feed vs developer_signals
const PROVIDER_TIERS: Record<string, number> = {
  anthropic: 1,
  rss: 1,       // official RSS feeds
  arxiv: 2,
  guardian: 3,
  gdelt: 3,
  hackernews: 4,
  devto: 4,
  github: 4,
  fallback: 5,
};

// GitHub items require explicit model/tool vocabulary to enter the main feed
const GITHUB_MODEL_VOCAB = [
  'model release', 'model weights', 'checkpoint', 'fine-tune', 'model card',
  'model api', 'model serving', 'inference engine', 'llm', 'language model',
  'foundation model', 'open weights', 'multimodal', 'reasoning model',
];
const GITHUB_TOOL_VOCAB = [
  'sdk', 'framework', 'platform', 'agent framework', 'rag', 'vector database',
  'ai tool', 'developer tool', 'ai playground', 'open-source ai',
];

function isGithubEligibleForMainFeed(rawItem: RawNewsItem, aiScore: number): boolean {
  if (aiScore < 80) return false;
  const text = `${rawItem.title} ${rawItem.summary || ''}`.toLowerCase();
  return GITHUB_MODEL_VOCAB.some(v => text.includes(v)) ||
         GITHUB_TOOL_VOCAB.some(v => text.includes(v));
}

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

export type PipelineStageReport = {
  provider: string;
  fetched: number;
  normalized: number;
  duplicates: number;
  inserted: number;
  updated: number;
  devSignalsSaved: number;
  rejected: {
    lowRelevance: number;
    missingSource: number;
    invalidUrl: number;
    missingDate: number;
    truthAuditFail: number;
    insertError: number;
  };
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

  // Global stage counters
  let totalFetched = 0;
  let totalNormalized = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalDevSignals = 0;
  let totalRejectedLowRelevance = 0;
  let totalRejectedMissingSource = 0;
  let totalRejectedInvalidUrl = 0;
  let totalRejectedMissingDate = 0;
  let totalRejectedTruthAudit = 0;
  let totalRejectedInsertError = 0;
  let totalDuplicates = 0;
  let clustersUpdated = 0;

  const errors: string[] = [];
  const providerReports: PipelineStageReport[] = [];
  const allArticles: ReturnType<typeof normalizeArticle>[] = [];

  const supabase = getSupabase();

  const sourceStats = new Map<string, {
    sourceName: string;
    articlesIngested: number;
    totalConfidence: number;
    errorCount: number;
  }>();

  const { data: monitoredEntitiesData } = await (supabase as any)
    .from('monitored_entities')
    .select('*')
    .eq('is_active', true);

  const monitoredEntities = monitoredEntitiesData || [];

  for (const result of results) {
    totalFetched += result.items.length;

    const report: PipelineStageReport = {
      provider: result.provider,
      fetched: result.items.length,
      normalized: 0,
      duplicates: 0,
      inserted: 0,
      updated: 0,
      devSignalsSaved: 0,
      rejected: {
        lowRelevance: 0,
        missingSource: 0,
        invalidUrl: 0,
        missingDate: 0,
        truthAuditFail: 0,
        insertError: 0,
      },
    };

    if (result.error && result.items.length === 0) {
      errors.push(`[${result.provider}] ${result.error}`);
      await logFetchRun(supabase, result, startTime, 0, 0, report);
      providerReports.push(report);
      continue;
    }

    const isGithubProvider = result.provider === 'github';
    const providerTier = PROVIDER_TIERS[result.provider] || 3;

    for (const rawItem of result.items) {
      try {
        // --- Stage 1: Basic field validation ---
        if (!rawItem.title || (!rawItem.url && !(rawItem as any).sourceUrl)) {
          report.rejected.missingSource++;
          continue;
        }

        if (!rawItem.publishedAt || Number.isNaN(new Date(rawItem.publishedAt).getTime())) {
          report.rejected.missingDate++;
          continue;
        }

        try {
          const parsedUrl = new URL(rawItem.url || (rawItem as any).sourceUrl);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error();
        } catch {
          report.rejected.invalidUrl++;
          continue;
        }

        // --- Stage 2: AI Relevance gate ---
        const quickRelevance = assessAiRelevance({ title: rawItem.title, summary: rawItem.summary });

        if (!isFreshAiRelevantRawItem({ title: rawItem.title, summary: rawItem.summary })) {
          report.rejected.lowRelevance++;

          // For GitHub: save as developer_signal regardless of relevance (it's still a signal)
          if (isGithubProvider && quickRelevance.score >= 20) {
            await saveAsDeveloperSignal(supabase, rawItem, quickRelevance.score);
            report.devSignalsSaved++;
          }
          continue;
        }

        // --- Stage 3: GitHub quality gate for main feed ---
        if (isGithubProvider && !isGithubEligibleForMainFeed(rawItem, quickRelevance.score)) {
          // Save as developer_signal — not rejected, just routed differently
          await saveAsDeveloperSignal(supabase, rawItem, quickRelevance.score);
          report.devSignalsSaved++;
          continue;
        }

        // --- Stage 4: Normalize ---
        const article = normalizeArticle(rawItem);
        report.normalized++;
        totalNormalized++;

        // --- Stage 5: Truth audit ---
        const audit = auditArticleTruth(article);
        if (!audit.canRenderInProduction || !audit.hasSourceUrl || audit.isLikelySynthetic) {
          report.rejected.truthAuditFail++;
          errors.push(`Truth audit failure: ${article.title} (${audit.warnings.join('; ')})`);
          continue;
        }

        // --- Stage 6: Dynamic entity enrichment ---
        const detectedEntities: { name: string, type: string, confidence: number }[] = [];
        const contentText = `${article.title} ${article.summary}`.toLowerCase();

        for (const entity of monitoredEntities) {
          const terms = (entity.query_terms || []) as string[];
          let found = false;
          for (const term of terms) {
            if (contentText.includes(term.toLowerCase())) { found = true; break; }
          }
          if (found) {
            detectedEntities.push({
              name: normalizeEntityName(entity.entity_name),
              type: entity.entity_type,
              confidence: 0.9
            });
            if (entity.entity_type === 'company' && !article.company) {
              article.company = normalizeEntityName(entity.entity_name);
              if (!article.relatedCompanies.includes(normalizeEntityName(entity.entity_name))) {
                article.relatedCompanies.push(normalizeEntityName(entity.entity_name));
              }
            } else if (entity.entity_type === 'model' && !article.modelName) {
              article.modelName = entity.entity_name;
              if (!article.relatedModels.includes(entity.entity_name)) {
                article.relatedModels.push(entity.entity_name);
              }
            }
          }
        }

        // --- Stage 7: Final relevance scoring with all enrichment ---
        const relevance = assessAiRelevance(article);
        article.aiRelevanceScore = relevance.score;
        article.aiRelevanceReason = relevance.reason;
        article.isAiFirst = relevance.isAiFirst;
        article.homepageVisibilityReason = getHomepageVisibilityReason(article);
        article.signalTags = Array.from(new Set([...article.signalTags, ...relevance.matchedSignals].map(normalizeEntityName)));
        article.relatedCompanies = Array.from(new Set(article.relatedCompanies.map(normalizeEntityName)));
        // Adjust confidence based on provider tier and relevance
        const tierPenalty = providerTier >= 4 ? -10 : 0;
        article.confidenceScore = Math.max(0, Math.min(100,
          article.confidenceScore + (relevance.score >= 70 ? 2 : relevance.score >= 45 ? -8 : -20) + tierPenalty
        ));

        // --- Stage 8: Deduplication check ---
        const { data: existing } = await supabase
          .from('ai_articles')
          .select('id, url, title')
          .eq('source_url', article.sourceUrl || article.url)
          .limit(1)
          .single();

        if (existing) {
          // Update existing article scores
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
              pipeline_status: 'updated_existing',
            })
            .eq('id', existing.id);

          totalUpdated++;
          report.updated++;
          report.duplicates++;
          totalDuplicates++;

          if (article.sourceDomain) {
            const stats = sourceStats.get(article.sourceDomain) || { sourceName: article.sourceName, articlesIngested: 0, totalConfidence: 0, errorCount: 0 };
            stats.articlesIngested++;
            stats.totalConfidence += article.confidenceScore;
            sourceStats.set(article.sourceDomain, stats);
          }

          allArticles.push(article);
          continue;
        }

        // --- Stage 9: Insert new article ---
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
            why_it_matters: buildAnalyticalWhyItMatters(article),
            key_takeaways: article.keyTakeaways,
            related_companies: article.relatedCompanies,
            related_models: article.relatedModels,
            raw_provider: article.rawProvider,
            pipeline_status: 'published',
          })
          .select('id')
          .single();

        if (insertError) {
          console.error('Insert Error:', insertError);
          errors.push(`Failed to insert: ${article.title} — ${insertError.message}`);
          report.rejected.insertError++;
          totalRejectedInsertError++;
          continue;
        }

        totalInserted++;
        report.inserted++;

        // Insert article source record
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

    // Accumulate totals from this provider
    totalRejectedLowRelevance += report.rejected.lowRelevance;
    totalRejectedMissingSource += report.rejected.missingSource;
    totalRejectedInvalidUrl += report.rejected.invalidUrl;
    totalRejectedMissingDate += report.rejected.missingDate;
    totalRejectedTruthAudit += report.rejected.truthAuditFail;
    totalDevSignals += report.devSignalsSaved;

    await logFetchRun(supabase, result, startTime, report.inserted, report.updated, report);
    providerReports.push(report);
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

  // Story clustering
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

  // Daily briefing
  try {
    await buildBriefing();
  } catch (err: any) {
    console.error('Error building briefing:', err);
    errors.push(`Briefing error: ${err.message}`);
  }

  await revalidateNewsRoutes();

  const homepageEligible = allArticles.filter(a => a.aiRelevanceScore >= 70).length;

  return {
    status: 'ok',
    startedAt: new Date(startTime).toISOString(),
    finishedAt: new Date().toISOString(),
    fetched: totalFetched,
    inserted: totalInserted,
    updated: totalUpdated,
    duplicates: totalDuplicates,
    devSignalsRouted: totalDevSignals,
    clustersUpdated,
    homepageEligible,
    stageCounts: {
      normalized: totalNormalized,
      rejectedLowRelevance: totalRejectedLowRelevance,
      rejectedMissingSource: totalRejectedMissingSource,
      rejectedInvalidUrl: totalRejectedInvalidUrl,
      rejectedMissingDate: totalRejectedMissingDate,
      rejectedTruthAudit: totalRejectedTruthAudit,
      rejectedInsertError: totalRejectedInsertError,
    },
    providerBreakdown: providerReports,
    errors
  };
}

/**
 * Save a GitHub/dev item to the developer_signals table instead of the main articles feed.
 */
async function saveAsDeveloperSignal(supabase: ReturnType<typeof getSupabase>, rawItem: RawNewsItem, aiScore: number) {
  try {
    await (supabase as any).from('developer_signals').upsert({
      title: rawItem.title,
      url: rawItem.url,
      source_url: (rawItem as any).sourceUrl || rawItem.url,
      source_name: rawItem.sourceName || 'GitHub',
      source_domain: rawItem.sourceDomain || 'github.com',
      raw_provider: rawItem.rawProvider || 'github',
      category: 'developer_signal',
      summary: rawItem.summary || '',
      published_at: rawItem.publishedAt,
      ai_relevance_score: aiScore,
      confidence_score: 30,
      signal_tags: [],
    }, { onConflict: 'url' });
  } catch (err) {
    // Non-fatal: developer signals are best-effort
    console.warn('Failed to save developer signal:', (err as Error).message);
  }
}

/**
 * Generates signal-type-specific analytical "Why it matters" copy instead of
 * generic template fill.
 */
function buildAnalyticalWhyItMatters(article: ReturnType<typeof normalizeArticle>): string[] {
  const company = article.company || article.relatedCompanies[0];
  const category = article.category;
  const title = article.title;

  if (category === 'models' && company) {
    return [
      `${company} is updating the model landscape — this affects which systems developers integrate and enterprises deploy.`,
      `Model releases shift the competitive benchmark. Watch for downstream adoption signals in tools and research citing this work.`
    ];
  }
  if (category === 'research') {
    return [
      `This research advances the technical frontier. Practitioners should track whether it validates, challenges, or replaces existing approaches.`,
      `Academic and lab output at this level often precedes product launches or regulatory conversations by 6–18 months.`
    ];
  }
  if (category === 'policy') {
    return [
      `Regulatory or legal movement in AI changes the compliance surface for every organization deploying models or collecting training data.`,
      `Policy signals here tend to cascade — watch for industry responses, lobbyist activity, and changes in how labs communicate risk.`
    ];
  }
  if (category === 'funding') {
    return [
      `Capital allocation at this scale signals where sophisticated investors expect AI infrastructure or application value to concentrate.`,
      company ? `${company}'s funding round changes their competitive position and runway for model development and enterprise deals.` : `Follow where this capital goes — teams funded at this stage typically ship significant products within 12–24 months.`
    ];
  }
  if (category === 'chips' || category === 'infrastructure') {
    return [
      `Compute infrastructure determines what models are buildable, at what cost, and by whom. This shapes the ceiling for the entire AI industry.`,
      `Hardware and infrastructure moves are long-cycle — the strategic implications of this decision will be visible 18–36 months from now.`
    ];
  }
  if (category === 'safety') {
    return [
      `Safety and alignment work directly impacts deployment decisions at enterprises and governments evaluating AI adoption.`,
      `Track whether this influences existing deployment policies or triggers new evaluation frameworks from labs or regulators.`
    ];
  }
  if (category === 'tools') {
    return [
      `Developer tooling accelerates or constrains what builders ship. This affects the default stack decisions being made across the ecosystem today.`,
      company ? `${company}'s developer surface directly competes with established toolchains — adoption metrics will confirm whether this reshapes workflows.` : `Open-source tooling at this level compounds quickly — watch for enterprise adoption and downstream integrations.`
    ];
  }
  if (category === 'companies') {
    return [
      company ? `${company}'s position in the AI market is shifting. Corporate moves at this level usually signal product, talent, or capital strategy changes.` : `Strategic corporate activity in AI reshapes partnership networks, distribution channels, and enterprise trust dynamics.`,
      `Watch for secondary effects: talent movement, partnership announcements, and competitive responses from adjacent players.`
    ];
  }

  // Fallback: still more specific than the old template
  return [
    `${title} — this development sits at the intersection of AI capability and market adoption.`,
    `Monitoring how this plays out will help distinguish signal from noise in the current AI landscape.`
  ];
}

async function logFetchRun(
  supabase: ReturnType<typeof getSupabase>,
  result: FetchResult,
  startTime: number,
  inserted: number,
  updated: number,
  report: PipelineStageReport
) {
  await (supabase as any).from('ai_fetch_runs').insert({
    id: crypto.randomUUID(),
    provider: result.provider,
    status: result.error ? (result.items.length > 0 ? 'partial' : 'error') : 'success',
    articles_fetched: result.items.length,
    articles_inserted: inserted,
    articles_updated: updated,
    // New observability columns
    normalized_count: report.normalized,
    duplicate_count: report.duplicates,
    rejected_low_relevance: report.rejected.lowRelevance,
    rejected_missing_source: report.rejected.missingSource,
    rejected_invalid_url: report.rejected.invalidUrl,
    rejected_missing_date: report.rejected.missingDate,
    rejected_truth_audit: report.rejected.truthAuditFail,
    error_message: result.error || null,
    started_at: new Date(startTime).toISOString(),
    completed_at: new Date().toISOString()
  });
}
