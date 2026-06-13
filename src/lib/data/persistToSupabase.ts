import { supabaseAdmin } from '../supabase/client';
import { AiNewsArticle, StoryCluster } from '../types/ai-news';

type DbError = { message?: string } | null;
type ClusterInsertResult = { id: string };
type AwaitableResult<T = unknown> = PromiseLike<{ data: T | null; error: DbError }>;

type LegacyClusterTable = {
  upsert(
    values: Record<string, unknown>,
    options?: Record<string, unknown>
  ): {
    select(columns: string): {
      single(): AwaitableResult<ClusterInsertResult>;
    };
  };
};

type ArticleTable = {
  upsert(
    values: Record<string, unknown>[],
    options?: Record<string, unknown>
  ): AwaitableResult;
  update(values: Record<string, unknown>): {
    in(column: string, values: string[]): AwaitableResult;
  };
};

type ClusterPersistenceClient = {
  from(table: 'story_clusters'): LegacyClusterTable;
  from(table: 'ai_articles'): ArticleTable;
};

export async function persistArticles(articles: AiNewsArticle[]): Promise<void> {
  if (!articles || articles.length === 0) return;

  const db = supabaseAdmin as unknown as ClusterPersistenceClient;

  const { error } = await db.from('ai_articles').upsert(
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
      content_origin: a.contentOrigin,
      ai_relevance_score: a.aiRelevanceScore,
      ai_relevance_reason: a.aiRelevanceReason,
      impact_score: a.impactScore,
      confidence_score: a.confidenceScore,
      signal_score: a.signalScore,
      source_count: a.sourceCount,
      signal_tags: a.signalTags,
      why_it_matters: a.whyItMatters,
      key_takeaways: a.keyTakeaways,
      related_companies: a.relatedCompanies,
      related_models: a.relatedModels,
      raw_provider: a.rawProvider,
      
      content_lane: a.contentLane,
      signal_type: a.signalType,
      primary_entity: a.primaryEntity,
      source_entity: a.sourceEntity,
      model_owner: a.modelOwner,
      infrastructure_provider: a.infrastructureProvider,
      mentioned_entities: a.mentionedEntities,
      what_changed: a.whatChanged,
      who_is_affected: a.whoIsAffected,
      what_to_watch_next: a.whatToWatchNext,
      cluster_id: a.clusterId,
    })),
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Error persisting articles:', error);
  }
}

export async function persistClusters(clusters: StoryCluster[]): Promise<void> {
  if (!clusters || clusters.length === 0) return;

  const db = supabaseAdmin as unknown as ClusterPersistenceClient;

  for (const cluster of clusters) {
    const { data: inserted, error } = await db.from('story_clusters').upsert(
      {
        id: cluster.id,
        theme: cluster.clusterTitle,
        primary_story_id: cluster.primaryArticleId,
        source_count: cluster.sourceCount,
        first_seen: cluster.createdAt,
        last_updated: cluster.lastSeenAt,
        signal_score: cluster.highestSignalScore,
        confidence_score: cluster.confidenceScore,
        related_entities: Array.from(new Set([cluster.company, ...(cluster.primaryArticle?.relatedCompanies || [])].filter(Boolean))),
        related_models: Array.from(new Set([cluster.modelName, ...(cluster.primaryArticle?.relatedModels || [])].filter(Boolean))),
        what_changed: cluster.primaryArticle?.whatChanged,
        what_to_watch_next: cluster.primaryArticle?.whatToWatchNext || [],
      },
      { onConflict: 'id' } 
    ).select('id').single();

    if (error) {
      console.error('Error persisting cluster:', cluster.clusterTitle, error);
    } else if (inserted && cluster.relatedArticles) {
      // Link articles to this cluster
      const articleIds = [cluster.primaryArticleId, ...cluster.relatedArticles.map(a => a.id)].filter(Boolean);
      await db.from('ai_articles').update({ cluster_id: inserted.id }).in('id', articleIds as string[]);
    }
  }
}
