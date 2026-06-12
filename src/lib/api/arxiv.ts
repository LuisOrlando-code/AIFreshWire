import { FetchResult, RawNewsItem } from '../types/ai-news';

const ARXIV_API_URL = 'http://export.arxiv.org/api/query';

export async function fetchArxivNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'arxiv',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    // Querying for CS AI, LG, CL, CV, RO
    const query = 'cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL+OR+cat:cs.CV+OR+cat:cs.RO';
    const response = await fetch(`${ARXIV_API_URL}?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=10`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      result.error = `Arxiv fetch failed: ${response.statusText}`;
      return result;
    }

    const xml = await response.text();
    
    // Naive XML parsing since we don't want heavy dependencies just for arXiv XML.
    const entries = xml.split('<entry>').slice(1);
    
    const items: RawNewsItem[] = entries.map(entry => {
      const idMatch = entry.match(/<id>(.*?)<\/id>/);
      const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
      const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/);
      const publishedMatch = entry.match(/<published>(.*?)<\/published>/);
      const authorMatch = entry.match(/<name>(.*?)<\/name>/); // Just grabbing first author

      const url = idMatch ? idMatch[1].trim() : '';
      const title = titleMatch ? titleMatch[1].replace(/\n/g, ' ').trim() : 'Unknown Paper';
      const summary = summaryMatch ? summaryMatch[1].replace(/\n/g, ' ').trim() : '';
      const publishedAt = publishedMatch ? publishedMatch[1].trim() : new Date().toISOString();
      const author = authorMatch ? authorMatch[1].trim() : undefined;

      return {
        id: url,
        title,
        summary,
        url,
        sourceName: 'arXiv',
        sourceDomain: 'arxiv.org',
        author: author,
        sourceType: 'research',
        sourceUrl: url,
        isPrimarySource: true,
        publishedAt,
        rawProvider: 'arxiv'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching arXiv:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
