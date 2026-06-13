import { supabasePublic } from '../supabase/client';
import { AiNewsArticle } from '../types/ai-news';
import { mapArticleRow } from '../data/fetchFromSupabase';
import { buildSearchQuery } from './buildSearchQuery';

export interface SearchParams {
  query?: string;
  category?: string;
  sourceType?: string;
  verificationStatus?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}

export async function searchArticles(params: SearchParams): Promise<AiNewsArticle[]> {
  const {
    query = '',
    category,
    sourceType,
    verificationStatus,
    sort = 'Most Relevant',
    limit = 50,
    offset = 0
  } = params;

  const searchTerm = buildSearchQuery(query);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabasePublic.rpc as any)('search_ai_articles', {
    search_query: searchTerm,
    category_filter: category ?? null,
    source_type_filter: sourceType ?? null,
    verification_status_filter: verificationStatus ?? null,
    sort_by: sort,
    limit_num: limit,
    offset_num: offset
  });

  if (error) {
    console.error('[search] RPC error:', error.message, error.details);
    return [];
  }

  if (!data || !Array.isArray(data)) return [];

  const results = data.map(mapArticleRow);

  // Fire-and-forget analytics
  if (searchTerm) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabasePublic as any).from('ai_search_events').insert({
      query: query.trim().substring(0, 80),
      result_count: results.length
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).then(({ error: trackingError }: { error: any }) => {
      if (trackingError) console.warn('[search] analytics insert failed:', trackingError.message);
    });
  }

  return results;
}
