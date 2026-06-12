import { FetchResult, RawNewsItem } from '../types/ai-news';

const HN_ALGOLIA_URL = 'https://hn.algolia.com/api/v1/search_by_date';

export async function fetchHackerNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'hackernews',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const query = '(artificial intelligence OR openai OR anthropic OR claude OR gemini OR llama OR mistral OR llm)';
    const response = await fetch(`${HN_ALGOLIA_URL}?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=10`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      result.error = `HN Algolia fetch failed: ${response.statusText}`;
      return result;
    }

    const data = await response.json();
    
    const items: RawNewsItem[] = data.hits.map((hit: { title?: string; story_title?: string; url?: string; objectID: string; num_comments?: number; points?: number; author: string; created_at: string }) => {
      const title = hit.title || hit.story_title || 'Untitled Discussion';
      const url = hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`;
      
      return {
        id: `hn-${hit.objectID}`,
        title,
        summary: `Hacker News discussion: ${hit.num_comments || 0} comments, ${hit.points || 0} points.`,
        url,
        sourceName: 'Hacker News',
        sourceDomain: 'news.ycombinator.com',
        author: hit.author,
        sourceType: 'developer',
        sourceUrl: url,
        publishedAt: hit.created_at,
        rawProvider: 'hackernews',
        engagement: (hit.num_comments || 0) + (hit.points || 0)
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching Hacker News:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
