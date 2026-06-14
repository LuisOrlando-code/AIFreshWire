import { RawProvider, FetchResult } from '@/lib/types/ai-news';
import { fetchAnthropicNews } from '@/lib/api/anthropic';
import { fetchArxivNews } from '@/lib/api/arxiv';
import { fetchHuggingFacePapers } from '@/lib/api/huggingface';
import { fetchDevToNews } from '@/lib/api/devto';
import { fetchGdeltNews } from '@/lib/api/gdelt';
import { fetchGithubNews } from '@/lib/api/github';
import { fetchGuardianNews } from '@/lib/api/guardian';
import { fetchHackerNews } from '@/lib/api/hackernews';
import { fetchRssNews } from '@/lib/api/rss';
import { fetchNewsApiNews } from '@/lib/api/newsapi';
import { fetchGNews } from '@/lib/api/gnews';
import { fetchCurrentsNews } from '@/lib/api/currents';

export type IngestProvider = {
  id: RawProvider;
  label: string;
  enabled: boolean;
  requiresApiKey: boolean;
  hasApiKey: boolean;
  productionAllowed: boolean;
  fetch: () => Promise<FetchResult>;
};

function checkEnv(key: string): boolean {
  return process.env[key] === 'true';
}

function hasKey(key: string): boolean {
  return !!process.env[key] && process.env[key]!.length > 0;
}

export const PROVIDERS: IngestProvider[] = [
  {
    id: 'rss',
    label: 'RSS Feeds',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchRssNews,
  },
  {
    id: 'arxiv',
    label: 'Arxiv',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchArxivNews,
  },
  {
    id: 'huggingface',
    label: 'Hugging Face Papers',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchHuggingFacePapers,
  },
  {
    id: 'github',
    label: 'GitHub',
    enabled: true,
    requiresApiKey: true,
    hasApiKey: hasKey('GITHUB_TOKEN'),
    productionAllowed: true,
    fetch: fetchGithubNews,
  },
  {
    id: 'guardian',
    label: 'The Guardian',
    enabled: true,
    requiresApiKey: true,
    hasApiKey: hasKey('GUARDIAN_API_KEY'),
    productionAllowed: true,
    fetch: fetchGuardianNews,
  },
  {
    id: 'hackernews',
    label: 'Hacker News',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchHackerNews,
  },
  {
    id: 'devto',
    label: 'Dev.to',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchDevToNews,
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchAnthropicNews,
  },
  {
    id: 'gdelt',
    label: 'GDELT',
    enabled: true,
    requiresApiKey: false,
    hasApiKey: true,
    productionAllowed: true,
    fetch: fetchGdeltNews,
  },
  // New Commercial APIs with Strict Gating
  {
    id: 'newsapi',
    label: 'NewsAPI (Developer)',
    enabled: checkEnv('NEWSAPI_ENABLED'),
    requiresApiKey: true,
    hasApiKey: hasKey('NEWS_API_KEY'),
    productionAllowed: false, // Developer plan limits to non-commercial
    fetch: fetchNewsApiNews,
  },
  {
    id: 'gnews',
    label: 'GNews',
    enabled: checkEnv('GNEWS_ENABLED'),
    requiresApiKey: true,
    hasApiKey: hasKey('GNEWS_API_KEY'),
    productionAllowed: false, // Free tier non-commercial only
    fetch: fetchGNews,
  },
  {
    id: 'currents',
    label: 'Currents',
    enabled: checkEnv('CURRENTS_ENABLED'),
    requiresApiKey: true,
    hasApiKey: hasKey('CURRENTS_API_KEY'),
    productionAllowed: false, // Usage tracking needed
    fetch: fetchCurrentsNews,
  }
];

export function getActiveProviders(): IngestProvider[] {
  const isDev = process.env.NODE_ENV === 'development';
  return PROVIDERS.filter(p => {
    if (!p.enabled) return false;
    if (p.requiresApiKey && !p.hasApiKey) return false;
    if (!isDev && !p.productionAllowed) return false;
    return true;
  });
}
