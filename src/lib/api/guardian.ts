import { FetchResult, RawNewsItem } from '../types/ai-news';

export async function fetchGuardianNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'guardian',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    if (!process.env.GUARDIAN_API_KEY) {
      result.error = 'No Guardian API Key';
      return result; // Skip if no key
    }

    const query = '"artificial intelligence" OR "AI regulation" OR "OpenAI"';
    const url = `https://content.guardianapis.com/search?q=${encodeURIComponent(query)}&section=technology&order-by=newest&show-fields=headline,trailText,byline&api-key=${process.env.GUARDIAN_API_KEY}`;
    
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      result.error = `Guardian fetch failed: ${response.statusText}`;
      return result;
    }

    const data = await response.json();
    
    const items: RawNewsItem[] = (data.response?.results || []).map((art: { id: string; headline?: string; webTitle: string; fields?: { headline?: string; trailText?: string; byline?: string }; webUrl: string; webPublicationDate: string }) => {
      return {
        id: `grd-${art.id}`,
        title: art.fields?.headline || art.webTitle,
        summary: art.fields?.trailText?.replace(/<[^>]+>/g, ''), // Strip HTML
        url: art.webUrl,
        sourceName: 'The Guardian',
        sourceDomain: 'theguardian.com',
        author: art.fields?.byline,
        sourceType: 'newsroom',
        sourceUrl: art.webUrl,
        publishedAt: art.webPublicationDate,
        rawProvider: 'guardian'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching Guardian:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
