import { FetchResult, RawNewsItem } from '../types/ai-news';

const ANTHROPIC_NEWS_URL = 'https://www.anthropic.com/news';
const ANTHROPIC_BASE_URL = 'https://www.anthropic.com';

function decodeHtml(value: string) {
  return value
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function parseAnthropicDate(value: string) {
  const parsed = new Date(`${decodeHtml(value)} 12:00:00 UTC`);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

export async function fetchAnthropicNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'anthropic',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const response = await fetch(ANTHROPIC_NEWS_URL, { cache: 'no-store' });

    if (!response.ok) {
      result.error = `Anthropic fetch failed: ${response.statusText}`;
      return result;
    }

    const html = await response.text();
    const itemPattern = /<li><a href="(\/news\/[^"]+)"[\s\S]*?<time[^>]*>([^<]+)<\/time>[\s\S]*?<span[^>]*>([^<]+)<\/span>[\s\S]*?<span[^>]*>([^<]+)<\/span>/g;
    const seen = new Set<string>();
    const items: RawNewsItem[] = [];

    for (const match of html.matchAll(itemPattern)) {
      const [, path, date, category, title] = match;
      const url = `${ANTHROPIC_BASE_URL}${path}`;

      if (seen.has(url)) continue;
      seen.add(url);

      items.push({
        id: `anthropic-${path.replace('/news/', '')}`,
        title: decodeHtml(title),
        summary: `${decodeHtml(category)} from Anthropic.`,
        url,
        sourceName: 'Anthropic News',
        sourceDomain: 'anthropic.com',
        sourceType: 'official',
        sourceUrl: url,
        isOfficialSource: true,
        isPrimarySource: true,
        publishedAt: parseAnthropicDate(date),
        rawProvider: 'anthropic',
      });

      if (items.length >= 12) break;
    }

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching Anthropic:', error);
    result.error = error instanceof Error ? error.message : String(error);
    return result;
  }
}
