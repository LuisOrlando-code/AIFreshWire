import { supabasePublic } from '../supabase/client';
import { AiNewsArticle } from '../types/ai-news';
import { mapArticleRow, isAiRelevantArticle } from '../data/fetchFromSupabase';
import { buildSearchQuery } from './buildSearchQuery';
import { semanticSearchArticles } from './semanticSearch';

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

  // If query is present, check semantic search first (stubbed out for now)
  if (query.trim().length >= 2 && process.env.ENABLE_SEMANTIC_SEARCH === 'true') {
    const semanticResults = await semanticSearchArticles(query);
    if (semanticResults && semanticResults.length > 0) {
      // In a real implementation, we'd handle returning or merging these results.
      // For now, we fall through to lexical search.
    }
  }

  const tsQuery = buildSearchQuery(query);
  
  // Call the new optimized Postgres RPC function
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabasePublic.rpc as any)('search_ai_articles', {
    search_query: tsQuery,
    category_filter: category,
    source_type_filter: sourceType,
    verification_status_filter: verificationStatus,
    sort_by: sort,
    limit_num: limit,
    offset_num: offset
  });

  if (error) {
    console.error('Error executing search query:', error);
    return [];
  }

  if (!data) return [];

  const results = data.map(mapArticleRow).filter(isAiRelevantArticle);

  // Fire-and-forget analytics event if there was a query
  if (tsQuery) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabasePublic as any;
    db.from('ai_search_events').insert({
      query: query.trim().substring(0, 80),
      result_count: results.length
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).then(({ error: trackingError }: { error: any }) => {
      if (trackingError) console.error('Error logging search event:', trackingError);
    });
  }

  return results;
}
