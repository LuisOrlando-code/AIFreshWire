import { FetchResult, RawNewsItem } from '../types/ai-news';

export async function fetchDevToNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'devto',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const url = 'https://dev.to/api/articles?tag=ai&top=1&per_page=5';
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      result.error = `DEV.to fetch failed: ${response.statusText}`;
      return result;
    }

    const data = await response.json();
    
    const items: RawNewsItem[] = data.map((art: { id: number; title: string; description: string; url: string; user?: { name: string }; published_at: string }) => {
      return {
        id: `dev-${art.id}`,
        title: art.title,
        summary: art.description,
        url: art.url,
        sourceName: 'DEV Community',
        sourceDomain: 'dev.to',
        author: art.user?.name,
        sourceType: 'developer',
        sourceUrl: art.url,
        publishedAt: art.published_at,
        rawProvider: 'devto'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching DEV.to:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
