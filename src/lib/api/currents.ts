import { FetchResult, RawNewsItem } from '../types/ai-news';

function buildAttributionSummary(sourceName: string) {
  return `${sourceName} reports on this AI-related development. AIFreshWire is tracking the source story for relevance, timing, and impact.`;
}

export async function fetchCurrentsNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'currents',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  const apiKey = process.env.CURRENTS_API_KEY;
  const enabled = process.env.CURRENTS_ENABLED === 'true';

  if (!enabled || !apiKey) {
    result.error = 'Currents API is disabled or missing API key.';
    return result;
  }

  try {
    const q = encodeURIComponent('artificial intelligence OR machine learning OR large language model OR generative AI');
    const response = await fetch(`https://api.currentsapi.services/v1/search?keywords=${q}&language=en`, {
      headers: {
        'Authorization': apiKey
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Currents HTTP error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    if (data.status !== 'ok') {
      throw new Error(`Currents error: ${data.message || 'Unknown error'}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: RawNewsItem[] = (data.news || []).map((article: any) => {
      const url = article.url || '';
      const sourceName = article.domain || article.author || 'Currents Source';
      return {
        id: `currents-${article.id || Date.now()}`,
        title: article.title || 'Untitled',
        url,
        summary: buildAttributionSummary(sourceName),
        description: undefined,
        author: article.author,
        publishedAt: article.published || new Date().toISOString(),
        sourceName,
        sourceUrl: url,
        sourceType: 'newsroom',
        isOfficialSource: false,
        rawProvider: 'currents',
        raw: article,
        imageUrl: article.image !== 'None' ? article.image : undefined,
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching Currents News:', error);
    const msg = error instanceof Error ? error.message : String(error);
    result.error = msg;
    return result;
  }
}
