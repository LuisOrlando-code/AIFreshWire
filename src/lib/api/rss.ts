import Parser from 'rss-parser';
import { FetchResult, RawNewsItem, SourceType } from '../types/ai-news';

const parser = new Parser({ timeout: 10000 });

type RssFeedConfig = {
  url: string;
  name: string;
  domain: string;
  type: SourceType;
  official?: boolean;
  filterAi?: boolean;
};

const AI_TERMS = [
  'artificial intelligence',
  'chatgpt',
  'claude',
  'gemini',
  'gpt',
  'llm',
  'model',
  'open model',
  'nvidia',
  'inference',
  'machine learning',
  'deep learning',
];

const AI_TERM_PATTERN = new RegExp(
  String.raw`\b(ai|ai agents?|agentic|autonomous agents?|chatgpt|claude|gemini|gpt|llm|model|inference|machine learning|deep learning|artificial intelligence|generative ai|openai|anthropic|mistral|llama|deepseek)\b`,
  'i'
);

const RSS_FEEDS: RssFeedConfig[] = [
  { url: 'https://openai.com/news/rss.xml', name: 'OpenAI News', domain: 'openai.com', type: 'official', official: true },
  { url: 'https://blog.google/rss/', name: 'Google Blog', domain: 'blog.google', type: 'official', official: true, filterAi: true },
  { url: 'https://feeds.feedburner.com/nvidiablog', name: 'NVIDIA Blog', domain: 'blogs.nvidia.com', type: 'official', official: true, filterAi: true },
  { url: 'https://developer.nvidia.com/blog/feed', name: 'NVIDIA Developer Blog', domain: 'developer.nvidia.com', type: 'developer', official: true, filterAi: true },
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', name: 'TechCrunch AI', domain: 'techcrunch.com', type: 'newsroom', filterAi: true },
  { url: 'https://venturebeat.com/category/ai/feed/', name: 'VentureBeat AI', domain: 'venturebeat.com', type: 'newsroom', filterAi: true },
  { url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', name: 'The Verge AI', domain: 'theverge.com', type: 'newsroom', filterAi: true },
  { url: 'https://news.mit.edu/rss/topic/artificial-intelligence2', name: 'MIT News AI', domain: 'news.mit.edu', type: 'research', official: true, filterAi: true },
  { url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed/', name: 'MIT Technology Review AI', domain: 'technologyreview.com', type: 'newsroom', filterAi: true },
  { url: 'https://arstechnica.com/information-technology/feed/', name: 'Ars Technica IT', domain: 'arstechnica.com', type: 'newsroom', filterAi: true },
  { url: 'https://www.axios.com/feeds/feed.rss', name: 'Axios', domain: 'axios.com', type: 'newsroom', filterAi: true },
  { url: 'https://huggingface.co/blog/feed.xml', name: 'Hugging Face Blog', domain: 'huggingface.co', type: 'official', official: true },
  { url: 'https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss', name: 'IEEE Spectrum AI', domain: 'spectrum.ieee.org', type: 'newsroom', filterAi: true },
  { url: 'https://ai.meta.com/blog/rss/', name: 'Meta AI Blog', domain: 'ai.meta.com', type: 'official', official: true },
  { url: 'https://www.anthropic.com/rss.xml', name: 'Anthropic News', domain: 'anthropic.com', type: 'official', official: true },
];

function asText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(', ');
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return asText(record._ || record['#text'] || record.content || record.href || '');
  }
  return '';
}

function decodeHtml(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export async function fetchRssNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'rss',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const promises = RSS_FEEDS.map(async (feed) => {
      try {
        const parsed = await parser.parseURL(feed.url);
        return parsed.items
          .filter((item) => {
            if (!feed.filterAi) return true;
            const text = `${asText(item.title)} ${asText(item.contentSnippet)} ${asText(item.content)}`.toLowerCase();
            return AI_TERM_PATTERN.test(text) || AI_TERMS.some((term) => text.includes(term));
          })
          .slice(0, feed.official ? 8 : 5)
          .map(item => {
          const url = asText(item.link);
          const title = decodeHtml(asText(item.title) || 'Untitled');
          const summary = decodeHtml(asText(item.contentSnippet) || asText(item.content));
          const author = asText(item.creator);
          const guid = asText(item.guid) || url;
          const itemResult: RawNewsItem = {
            id: `rss-${guid}`,
            title,
            summary,
            url,
            sourceName: feed.name,
            sourceDomain: feed.domain,
            author: author || undefined,
            sourceType: feed.type,
            sourceUrl: url,
            isOfficialSource: Boolean(feed.official),
            isPrimarySource: Boolean(feed.official),
            publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
            rawProvider: 'rss'
          };
          return itemResult;
        });
      } catch (err: unknown) {
        console.error(`Failed to parse RSS feed ${feed.url}`, err);
        return [];
      }
    });

    const results = await Promise.allSettled(promises);
    
    let items: RawNewsItem[] = [];
    results.forEach(res => {
      if (res.status === 'fulfilled') {
        items = [...items, ...res.value];
      }
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching RSS:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
