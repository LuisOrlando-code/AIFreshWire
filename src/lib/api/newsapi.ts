import { FetchResult, RawNewsItem } from '../types/ai-news';

function buildAttributionSummary(sourceName: string) {
  return `${sourceName} reports on this AI-related development. AIFreshWire is tracking the source story for relevance, timing, and impact.`;
}

export async function fetchNewsApiNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'newsapi',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  const apiKey = process.env.NEWS_API_KEY;
  const enabled = process.env.NEWSAPI_ENABLED === 'true';

  if (!enabled || !apiKey) {
    result.error = 'NewsAPI is disabled or missing API key.';
    return result;
  }

  try {
    const q = encodeURIComponent('("artificial intelligence" OR "machine learning" OR "large language model" OR "generative AI" OR "Anthropic" OR "OpenAI")');
    const response = await fetch(`https://newsapi.org/v2/everything?q=${q}&language=en&sortBy=publishedAt&pageSize=15`, {
      headers: {
        'X-Api-Key': apiKey
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`NewsAPI HTTP error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    if (data.status !== 'ok') {
      throw new Error(`NewsAPI error: ${data.message || 'Unknown error'}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: RawNewsItem[] = (data.articles || []).map((article: any, index: number) => {
      const url = article.url || '';
      const sourceName = article.source?.name || 'NewsAPI Source';
      return {
        id: `newsapi-${index}-${Date.now()}`,
        title: article.title || 'Untitled',
        url,
        summary: buildAttributionSummary(sourceName),
        description: undefined,
        author: article.author,
        publishedAt: article.publishedAt || new Date().toISOString(),
        sourceName,
        sourceUrl: url,
        sourceType: 'newsroom',
        isOfficialSource: false,
        rawProvider: 'newsapi',
        raw: article,
        imageUrl: article.urlToImage,
      };
    });

    result.items = items.filter(item => item.title !== '[Removed]');
    return result;
  } catch (error: unknown) {
    console.error('Error fetching NewsAPI:', error);
    const msg = error instanceof Error ? error.message : String(error);
    result.error = msg;
    return result;
  }
}
