"use server";

import { supabasePublic } from "../supabase/client";
import { isHomepageRenderableArticle, mapArticleRow } from '../data/fetchFromSupabase';
import { articleMatchesCategoryIntent, SOFT_CATEGORY_FILTERS } from '../signal/categoryIntent';
import { AiNewsArticle } from '../types/ai-news';

export async function fetchMoreArticles(lastPublishedAt: string | null, limit: number = 20, category?: string): Promise<AiNewsArticle[]> {
  let fetchedArticles: AiNewsArticle[] = [];
  let currentCursor = lastPublishedAt;
  
  while (fetchedArticles.length < limit) {
    let query = supabasePublic
      .from('ai_articles')
      .select('*')
      .not('source_url', 'is', null)
      .neq('raw_provider', 'fallback')
      .or('confidence_score.gte.50,is_featured.eq.true')
      .gte('ai_relevance_score', 70)
      .order('published_at', { ascending: false })
      .limit(limit * 4);

    if (currentCursor) {
      query = query.lt('published_at', currentCursor);
    }

    if (category && category !== 'All' && category !== 'all' && !SOFT_CATEGORY_FILTERS.has(category)) {
      query = query.eq('category', category.toLowerCase());
    }

    const { data, error } = await query;
    
    if (error || !data || data.length === 0) {
      if (error) console.error("Error fetching more articles:", error);
      break; // Exhausted DB
    }

    const valid = data
      .map(mapArticleRow)
      .filter((article) => isHomepageRenderableArticle(article) && articleMatchesCategoryIntent(article, category));
    
    // Make sure we only push unique articles if any timestamps overlap
    const existingIds = new Set(fetchedArticles.map(a => a.id));
    const uniqueValid = valid.filter(a => !existingIds.has(a.id));
    
    fetchedArticles = [...fetchedArticles, ...uniqueValid];
    currentCursor = data[data.length - 1].published_at;

    // If Supabase returned fewer rows than requested, we hit the end of the table
    if (data.length < limit * 4) {
      break;
    }
  }

  return fetchedArticles.slice(0, limit);
}
