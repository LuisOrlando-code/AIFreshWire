import { FetchResult, RawNewsItem } from '../types/ai-news';

function buildAttributionSummary(sourceName: string) {
  return `${sourceName} reports on this AI-related development. AIFreshWire is tracking the source story for relevance, timing, and impact.`;
}

export async function fetchGNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'gnews',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  const apiKey = process.env.GNEWS_API_KEY;
  const enabled = process.env.GNEWS_ENABLED === 'true';

  if (!enabled || !apiKey) {
    result.error = 'GNews is disabled or missing API key.';
    return result;
  }

  try {
    const q = encodeURIComponent('"artificial intelligence" OR "large language model" OR "generative ai"');
    const response = await fetch(`https://gnews.io/api/v4/search?q=${q}&lang=en&max=10&apikey=${apiKey}`);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`GNews HTTP error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    if (data.errors) {
      throw new Error(`GNews error: ${data.errors.join(', ')}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: RawNewsItem[] = (data.articles || []).map((article: any, index: number) => {
      const url = article.url || '';
      const sourceName = article.source?.name || 'GNews Source';
      return {
        id: `gnews-${index}-${Date.now()}`,
        title: article.title || 'Untitled',
        url,
        summary: buildAttributionSummary(sourceName),
        description: undefined,
        publishedAt: article.publishedAt || new Date().toISOString(),
        sourceName,
        sourceUrl: url,
        sourceType: 'newsroom',
        isOfficialSource: false,
        rawProvider: 'gnews',
        raw: article,
        imageUrl: article.image,
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching GNews:', error);
    const msg = error instanceof Error ? error.message : String(error);
    result.error = msg;
    return result;
  }
}
