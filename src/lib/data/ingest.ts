/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@supabase/supabase-js';
import { FetchResult, RawNewsItem, ContentLane, SignalType } from '../types/ai-news';
import { normalizeArticle } from '../normalize/normalizeArticle';
import { auditArticleTruth } from '../signal/auditArticleTruth';
import { clusterStories } from '../normalize/clusterStories';
import { persistClusters } from './persistToSupabase';
import { buildBriefing } from '../signal/buildBriefing';
import { revalidateNewsRoutes } from '../revalidate/revalidateNewsRoutes';
import { assessAiRelevance, getHomepageVisibilityReason, isFreshAiRelevantRawItem, normalizeEntityName } from '../signal/aiRelevance';
import { assignEntityRoles } from '../signal/entityRoles';
import { enrichIntelligenceCopy } from '../signal/intelligenceCopy';
import { scoreRepoQuality } from '../signal/repoQuality';
import { isGenuineModelSignal, isGenuineToolSignal } from '../normalize/classifyTopic';
import { fetchOgImage } from '../utils/fetchOgImage';
import { callOpenRouter } from '../ai/openrouter';
import { publishIntelligenceToTwitter } from '../social/twitter';
import { calculateConfidenceScore, calculateSignalScore } from '../signal/scoreArticle';

// Connectors
import { getActiveProviders } from '../ingest/providers';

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

function getRawRelevanceText(rawItem: RawNewsItem) {
  return [
    rawItem.summary,
    rawItem.description,
    typeof rawItem.raw === 'object' && rawItem.raw !== null ? JSON.stringify(rawItem.raw).slice(0, 1200) : '',
  ].filter(Boolean).join(' ');
}

function isCommercialDiscoveryProvider(provider: string) {
  return provider === 'newsapi' || provider === 'gnews' || provider === 'currents';
}

function isDiscoveryNoise(rawItem: RawNewsItem) {
  return /\b(crossword|word search|quiz|puzzle|horoscope|lottery|sports betting|recipe)\b/i.test(
    `${rawItem.title} ${rawItem.summary || ''} ${rawItem.description || ''}`,
  );
}

function determineContentLaneAndSignalType(
  rawItem: RawNewsItem,
  aiScore: number,
  provider: string,
  category: string,
  confidenceScore: number,
): { lane: ContentLane; type: SignalType; repoQualityScore?: number; repoOwnerType?: string } {
  // ── GitHub strict routing ──────────────────────────────────────────────────
  if (provider === 'github') {
    const repoQuality = scoreRepoQuality({
      title: rawItem.title,
      summary: rawItem.summary || '',
      aiRelevanceScore: aiScore,
      sourceConfidence: confidenceScore,
    });

    const meta = {
      repoQualityScore: repoQuality.repoQualityScore,
      repoOwnerType: repoQuality.repoOwnerType,
    };

    // Genuine model release from an official org
    if (
      repoQuality.canRenderInMainFeed &&
      repoQuality.repoOwnerType === 'official_org' &&
      isGenuineModelSignal(rawItem.title, rawItem.summary)
    ) {
      return { lane: 'news', type: 'model_release', ...meta };
    }

    // Genuine tool/framework that passes quality bar
    if (
      repoQuality.canRenderInMainFeed &&
      isGenuineToolSignal(rawItem.title, rawItem.summary)
    ) {
      return { lane: 'tool', type: 'tool_launch', ...meta };
    }

    // Everything else from GitHub → developer signal
    return { lane: 'developer_signal', type: 'developer_repo', ...meta };
  }

  // ── General non-GitHub routing ─────────────────────────────────────────────
  if (category === 'models') return { lane: 'news', type: 'model_release' };
  if (category === 'research') return { lane: 'research', type: 'research_paper' };
  if (category === 'policy') return { lane: 'policy', type: 'policy' };
  if (category === 'funding') return { lane: 'funding', type: 'funding' };
  if (category === 'companies') return { lane: 'news', type: 'company_move' };
  if (category === 'infrastructure' || category === 'chips') return { lane: 'infrastructure', type: 'infrastructure' };
  if (category === 'safety') return { lane: 'research', type: 'safety' };
  if (category === 'tools' || category === 'open-source') return { lane: 'tool', type: 'tool_launch' };

  return { lane: 'adjacent', type: 'adjacent_signal' };
}

export async function runIngestionPipeline() {
  const startTime = Date.now();

  const activeProviders = getActiveProviders();
  if (process.env.INGEST_PROVIDER_DEBUG === 'true') {
    console.log(`[Ingest] Active providers: ${activeProviders.map(p => p.id).join(', ')}`);
  }

  const settled = await Promise.allSettled(
    activeProviders.map(p => p.fetch())
  );

  const results: FetchResult[] = settled.map((res, idx) => {
    if (res.status === 'fulfilled') {
      return res.value;
    } else {
      console.error(`[Ingest] Provider ${activeProviders[idx].id} threw unhandled exception:`, res.reason);
      return {
        provider: activeProviders[idx].id,
        fetchedAt: new Date().toISOString(),
        items: [],
        error: String(res.reason?.message || res.reason)
      };
    }
  });

  // Global counters
  let totalFetched = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalDevSignals = 0;
  let totalDuplicates = 0;
  let clustersUpdated = 0;

  const errors: string[] = [];
  const providerReports: PipelineStageReport[] = [];
  const allArticles: ReturnType<typeof normalizeArticle>[] = [];
  const supabase = getSupabase();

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
      rejected: { lowRelevance: 0, missingSource: 0, invalidUrl: 0, missingDate: 0, truthAuditFail: 0, insertError: 0 }
    };

    if (result.error && result.items.length === 0) {
      errors.push(`[${result.provider}] ${result.error}`);
      await logFetchRun(supabase, result, startTime, 0, 0, report);
      providerReports.push(report);
      continue;
    }

    for (const rawItem of result.items) {
      const sourceUrl = rawItem.url || (rawItem as any).sourceUrl;
      const pipelineStatus = 'raw';
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const rejectionReason = null;

      try {
        // Stage 1: Log to raw_ingest_items immediately
        const { data: rawRow } = await supabase.from('raw_ingest_items').insert({
          provider: result.provider,
          source_url: sourceUrl,
          source_name: rawItem.sourceName,
          raw_title: rawItem.title,
          raw_summary: rawItem.summary,
          fetched_at: rawItem.publishedAt || new Date().toISOString(),
          pipeline_status: pipelineStatus
        }).select('id').single();

        const rawRowId = rawRow?.id;
        const updateRawStatus = async (status: string, reason?: string) => {
          if (!rawRowId) return;
          await supabase.from('raw_ingest_items').update({
            pipeline_status: status,
            rejection_reason: reason,
            normalized: status !== 'raw' && status !== 'rejected'
          }).eq('id', rawRowId);
        };

        // Basic validation
        if (!rawItem.title || !sourceUrl) {
          report.rejected.missingSource++;
          await updateRawStatus('rejected', 'missing_source');
          continue;
        }
        if (!rawItem.publishedAt || Number.isNaN(new Date(rawItem.publishedAt).getTime())) {
          report.rejected.missingDate++;
          await updateRawStatus('rejected', 'missing_date');
          continue;
        }
        try {
          const parsedUrl = new URL(sourceUrl);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error();
        } catch {
          report.rejected.invalidUrl++;
          await updateRawStatus('rejected', 'invalid_url');
          continue;
        }

        // Stage 2: AI Relevance
        const relevanceText = getRawRelevanceText(rawItem);
        const quickRelevance = assessAiRelevance({ title: rawItem.title, summary: relevanceText });
        const passesDiscoveryGate = isCommercialDiscoveryProvider(result.provider) && quickRelevance.score >= 12 && !isDiscoveryNoise(rawItem);
        if (!passesDiscoveryGate && !isFreshAiRelevantRawItem({ title: rawItem.title, summary: relevanceText })) {
          if (result.provider === 'github' && quickRelevance.score >= 20) {
            report.devSignalsSaved++;
            totalDevSignals++;
            await updateRawStatus('developer_signal', 'low_relevance_but_github');
          } else {
            report.rejected.lowRelevance++;
            await updateRawStatus('rejected', 'low_relevance');
            continue;
          }
        }

        // Stage 3: Normalize
        const article = normalizeArticle(rawItem);
        report.normalized++;

        // Truth audit
        const audit = auditArticleTruth(article);
        if (!audit.canRenderInProduction || !audit.hasSourceUrl || audit.isLikelySynthetic) {
          report.rejected.truthAuditFail++;
          await updateRawStatus('rejected', `truth_audit_fail: ${audit.warnings.join(', ')}`);
          continue;
        }

        // Entity Enrichment
        const detectedEntities: { name: string, type: string, confidence: number }[] = [];
        const contentText = `${article.title} ${article.summary}`.toLowerCase();
        for (const entity of monitoredEntities) {
          const terms = (entity.query_terms || []) as string[];
          if (terms.some(term => contentText.includes(term.toLowerCase()))) {
            detectedEntities.push({
              name: normalizeEntityName(entity.entity_name),
              type: entity.entity_type,
              confidence: 0.9
            });
          }
        }

        const { lane, type } = determineContentLaneAndSignalType(rawItem, quickRelevance.score, result.provider, article.category, article.confidenceScore);
        
        article.contentLane = lane;
        article.signalType = type;
        const roles = assignEntityRoles(article, detectedEntities);

        article.primaryEntity = roles.primaryEntity;
        article.sourceEntity = roles.sourceEntity;
        article.modelOwner = roles.modelOwner;
        article.infrastructureProvider = roles.infrastructureProvider;
        article.mentionedEntities = roles.mentionedEntities;
        article.relatedCompanies = roles.relatedCompanies;
        article.relatedModels = roles.relatedModels;

        // Github Strict Lane Handling
        if (lane === 'developer_signal') {
          // It's just a dev signal. Insert it into ai_articles but marked as developer_signal
          await updateRawStatus('developer_signal');
        } else {
          await updateRawStatus('publishable_article');
        }

        // Final relevance scoring
        const relevance = assessAiRelevance(article);
        article.aiRelevanceScore = relevance.score;
        article.aiRelevanceReason = relevance.reason;
        article.isAiFirst = relevance.isAiFirst;
        article.homepageVisibilityReason = getHomepageVisibilityReason(article);
        article.signalTags = Array.from(new Set([...article.signalTags, ...relevance.matchedSignals].map(normalizeEntityName)));
        article.signalScore = calculateSignalScore(article);
        article.impactScore = article.signalScore;
        article.confidenceScore = calculateConfidenceScore(article);
        
        const copy = enrichIntelligenceCopy(article);
        let dynamicWhyItMatters = copy.whyItMatters;
        
        try {
          const prompt = `You are a senior AI intelligence analyst. Read the following AI news update and explain 'Why it matters' in 1-2 sharp, insightful sentences. Focus on the strategic, technical, or market implications. No fluff, no generic statements.

Title: ${article.title}
Summary: ${article.summary || article.dek || ''}
Category: ${article.category || 'AI'}
Entity: ${article.primaryEntity || article.company || ''}`;

          const response = await callOpenRouter({
             model: process.env.OPENROUTER_FREE_MODEL || "google/gemma-4-26b-a4b-it:free",
             messages: [
               { role: "system", content: "You write sharp, concise AI intelligence briefings." },
               { role: "user", content: prompt }
             ],
             allowPaidFallback: article.aiRelevanceScore >= 90 || article.signalScore >= 85,
          });
          if (response && response.trim().length > 10) {
             dynamicWhyItMatters = [response.trim()];
          }
        } catch (e) {
          console.error("Failed to generate dynamic whyItMatters:", e);
        }

        article.whyItMatters = dynamicWhyItMatters;
        article.whatChanged = copy.whatChanged;
        article.whoIsAffected = copy.whoIsAffected;
        article.whatToWatchNext = copy.whatToWatchNext;

        // Fetch og:image asynchronously for the article
        article.imageUrl = await fetchOgImage(article.sourceUrl || article.url) || undefined;

        // Stage 4: Deduplication
        const { data: existing } = await supabase
          .from('ai_articles')
          .select('id, url')
          .eq('source_url', article.sourceUrl || article.url)
          .limit(1)
          .single();

        if (existing) {
          await supabase.from('ai_articles').update({
            updated_at: new Date().toISOString(),
            signal_score: article.signalScore,
            confidence_score: article.confidenceScore,
            content_lane: article.contentLane,
            signal_type: article.signalType,
            ai_relevance_score: article.aiRelevanceScore,
            ai_relevance_reason: article.aiRelevanceReason,
            why_it_matters: article.whyItMatters,
            company: article.company,
            model_name: article.modelName,
            signal_tags: article.signalTags,
            related_companies: article.relatedCompanies,
            related_models: article.relatedModels,
            primary_entity: article.primaryEntity,
            source_entity: article.sourceEntity,
            model_owner: article.modelOwner,
            infrastructure_provider: article.infrastructureProvider,
            mentioned_entities: article.mentionedEntities,
            what_changed: article.whatChanged,
            who_is_affected: article.whoIsAffected,
            what_to_watch_next: article.whatToWatchNext,
            image_url: article.imageUrl,
          }).eq('id', existing.id);
          report.updated++;
          totalUpdated++;
          report.duplicates++;
          totalDuplicates++;
          allArticles.push(article);
          continue;
        }

        // Stage 5: Insert
        const { error: insertError } = await supabase.from('ai_articles').insert({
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
          source_url: article.sourceUrl || article.url,
          verification_status: article.verificationStatus,
          is_official_source: article.isOfficialSource,
          signal_score: article.signalScore,
          confidence_score: article.confidenceScore,
          ai_relevance_score: article.aiRelevanceScore,
          ai_relevance_reason: article.aiRelevanceReason,
          signal_tags: article.signalTags,
          related_companies: article.relatedCompanies,
          related_models: article.relatedModels,
          raw_provider: article.rawProvider,
          content_lane: article.contentLane,
          signal_type: article.signalType,
          primary_entity: article.primaryEntity,
          source_entity: article.sourceEntity,
          model_owner: article.modelOwner,
          infrastructure_provider: article.infrastructureProvider,
          mentioned_entities: article.mentionedEntities,
          what_changed: article.whatChanged,
          who_is_affected: article.whoIsAffected,
          what_to_watch_next: article.whatToWatchNext,
          image_url: article.imageUrl,
        }).select('id').single();

        if (insertError) {
          console.error('Insert Error:', insertError);
          report.rejected.insertError++;
          continue;
        }

        report.inserted++;
        totalInserted++;
        allArticles.push(article);

        // Auto-Publish to Twitter if highly relevant
        // if (article.aiRelevanceScore >= 80) {
        //   publishIntelligenceToTwitter(article).catch(e => console.error('[Twitter] async publish error:', e));
        // }

      } catch (err: any) {
        console.error('Error processing item:', err);
      }
    }

    await logFetchRun(supabase, result, startTime, report.inserted, report.updated, report);
    providerReports.push(report);
  }

  // Story clustering
  if (allArticles.length > 0) {
    try {
      const clusters = clusterStories(allArticles);
      await persistClusters(clusters);
      clustersUpdated = clusters.length;
    } catch (err: any) {
      console.error('Error in clustering pipeline:', err);
    }
  }

  // Daily briefing
  try {
    await buildBriefing();
  } catch (err: any) {
    console.error('Error building briefing:', err);
  }

  await revalidateNewsRoutes();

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
    providerBreakdown: providerReports,
    errors
  };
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
    normalized_count: report.normalized,
    duplicate_count: report.duplicates,
    rejected_low_relevance: report.rejected.lowRelevance,
    rejected_missing_source: report.rejected.missingSource,
    rejected_invalid_url: report.rejected.invalidUrl,
    rejected_missing_date: report.rejected.missingDate,
    rejected_truth_audit: report.rejected.truthAuditFail,
    developer_signals_routed: report.devSignalsSaved,
    error_message: result.error || null,
    started_at: new Date(startTime).toISOString(),
    completed_at: new Date().toISOString()
  });
}
