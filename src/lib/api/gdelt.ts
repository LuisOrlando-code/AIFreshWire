import { FetchResult, RawNewsItem } from '../types/ai-news';

export async function fetchGdeltNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'gdelt',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    // GDELT DOC 2.0 API limits query complexity, keeping it simple.
    const query = '"artificial intelligence" OR "OpenAI" OR "Anthropic"';
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=10&format=json&sort=datedesc`;
    
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      result.error = `GDELT fetch failed: ${response.statusText}`;
      return result;
    }

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      if (text.startsWith('Queries')) {
        result.error = 'GDELT API rate limit reached.';
      } else {
        result.error = 'GDELT API returned invalid JSON.';
      }
      return result;
    }
    
    const items: RawNewsItem[] = (data.articles || []).map((art: { seendate?: string; url: string; title: string; domain?: string }) => {
      // GDELT returns seendate like 20260611T120000Z
      const rawDate = art.seendate || '';
      let publishedAt = new Date().toISOString();
      if (rawDate.length === 15) {
        const yyyy = rawDate.slice(0,4);
        const mm = rawDate.slice(4,6);
        const dd = rawDate.slice(6,8);
        const hh = rawDate.slice(9,11);
        const min = rawDate.slice(11,13);
        const ss = rawDate.slice(13,15);
        publishedAt = `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}Z`;
      }

      return {
        id: `gdelt-${art.url}`,
        title: art.title,
        summary: '',
        url: art.url,
        sourceName: art.domain || 'Global News',
        sourceDomain: art.domain,
        sourceType: 'newsroom',
        sourceUrl: art.url,
        publishedAt,
        rawProvider: 'gdelt'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching GDELT:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
