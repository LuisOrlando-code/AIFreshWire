import { FetchResult, RawNewsItem } from '../types/ai-news';

const HF_API_URL = 'https://huggingface.co/api/daily_papers';

export async function fetchHuggingFacePapers(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'huggingface',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const response = await fetch(HF_API_URL, {
      cache: 'no-store',
    });

    if (!response.ok) {
      result.error = `Hugging Face fetch failed: ${response.statusText}`;
      return result;
    }

    const papers = await response.json();
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: RawNewsItem[] = papers.map((p: any) => {
      const url = `https://huggingface.co/papers/${p.paper.id}`;
      return {
        id: url,
        title: p.paper.title,
        summary: p.paper.summary,
        url: url,
        sourceName: 'Hugging Face',
        sourceDomain: 'huggingface.co',
        author: p.paper.authors?.[0]?.name,
        sourceType: 'research',
        sourceUrl: url,
        isPrimarySource: true,
        publishedAt: p.publishedAt || new Date().toISOString(),
        rawProvider: 'huggingface'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching Hugging Face papers:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
