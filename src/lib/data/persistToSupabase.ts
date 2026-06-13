import { supabaseAdmin } from '../supabase/client';
import { AiNewsArticle, StoryCluster } from '../types/ai-news';

export async function persistArticles(articles: AiNewsArticle[]): Promise<void> {
  if (!articles || articles.length === 0) return;

  const { error } = await supabaseAdmin.from('ai_articles').upsert(
    articles.map(a => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      dek: a.dek,
      summary: a.summary,
      url: a.url,
      source_url: a.sourceUrl || a.url,
      source_name: a.sourceName,
      source_domain: a.sourceDomain,
      source_type: a.sourceType,
      category: a.category,
      company: a.company,
      model_name: a.modelName,
      published_at: a.publishedAt,
      fetched_at: a.fetchedAt,
      last_checked_at: a.lastCheckedAt,
      verification_status: a.verificationStatus,
      is_official_source: a.isOfficialSource,
      is_primary_source: a.isPrimarySource,
      is_corroborated: a.isCorroborated,
      is_speculative: a.isSpeculative,
      is_sponsored: a.isSponsored || false,
      sponsor_name: a.sponsorName,
      sponsor_url: a.sponsorUrl,
      sponsorship_disclosure: a.sponsorshipDisclosure,
      content_origin: a.contentOrigin,
      ai_relevance_score: a.aiRelevanceScore,
      ai_relevance_reason: a.aiRelevanceReason,
      homepage_visibility_reason: a.homepageVisibilityReason,
      is_ai_first: a.isAiFirst,
      impact_score: a.impactScore,
      confidence_score: a.confidenceScore,
      signal_score: a.signalScore,
      source_count: a.sourceCount,
      signal_tags: a.signalTags,
      why_it_matters: a.whyItMatters,
      key_takeaways: a.keyTakeaways,
      related_companies: a.relatedCompanies,
      related_models: a.relatedModels,
      raw_provider: a.rawProvider
    })),
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Error persisting articles:', error);
  }
}

export async function persistClusters(clusters: StoryCluster[]): Promise<void> {
  if (!clusters || clusters.length === 0) return;

  for (const cluster of clusters) {
    const { error } = await supabaseAdmin.from('ai_story_clusters').upsert(
      {
        cluster_slug: cluster.clusterSlug,
        primary_article_id: cluster.primaryArticleId,
        cluster_title: cluster.clusterTitle,
        normalized_key: cluster.normalizedKey,
        category: cluster.category,
        company: cluster.company,
        model_name: cluster.modelName,
        source_count: cluster.sourceCount,
        highest_signal_score: cluster.highestSignalScore,
        confidence_score: cluster.confidenceScore,
        last_seen_at: cluster.lastSeenAt
      },
      { onConflict: 'cluster_slug' } // Need a stable identifier or handle UPSERT on unique constraint
    );

    if (error) {
      console.error('Error persisting cluster:', cluster.clusterTitle, error);
    }
  }
}
