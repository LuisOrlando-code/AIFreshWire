export type AiNewsCategory =
  | 'latest'
  | 'models'
  | 'companies'
  | 'research'
  | 'tools'
  | 'policy'
  | 'funding'
  | 'infrastructure'
  | 'open-source'
  | 'chips'
  | 'safety';

export type SourceType =
  | 'official'
  | 'research'
  | 'newsroom'
  | 'developer'
  | 'community'
  | 'regulatory';

export type RawProvider =
  | 'arxiv'
  | 'anthropic'
  | 'hackernews'
  | 'github'
  | 'gdelt'
  | 'devto'
  | 'guardian'
  | 'newsapi'
  | 'rss'
  | 'fallback';

export type ContentOrigin =
  | 'live-ingest'
  | 'legacy-backfill'
  | 'manual-seed'
  | 'fallback';

export type VerificationStatus =
  | 'verified'
  | 'corroborated'
  | 'single-source'
  | 'community-signal'
  | 'developing'
  | 'low-confidence'
  | 'stale';

export type AiNewsArticle = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  summary?: string;
  url: string;
  sourceName: string;
  sourceDomain?: string;
  sourceType: SourceType;
  sourceUrl?: string;
  category: AiNewsCategory;
  company?: string;
  modelName?: string;
  publishedAt: string;
  fetchedAt?: string;
  lastCheckedAt?: string;
  updatedAt?: string;
  verificationStatus?: VerificationStatus;
  isOfficialSource?: boolean;
  isPrimarySource?: boolean;
  isCorroborated?: boolean;
  isSpeculative?: boolean;
  isSponsored?: boolean;
  isFeatured?: boolean;
  isAiFirst?: boolean;
  contentOrigin: ContentOrigin;
  sponsorName?: string;
  sponsorUrl?: string;
  sponsorshipDisclosure?: string;
  aiRelevanceScore: number;
  aiRelevanceReason?: string;
  homepageVisibilityReason?: string;
  impactScore: number;
  confidenceScore: number;
  signalScore: number;
  sourceCount: number;
  signalTags: string[];
  whyItMatters: string[];
  keyTakeaways: string[];
  relatedCompanies: string[];
  relatedModels: string[];
  rawProvider: RawProvider;
};

export type StoryCluster = {
  id: string; // uuid
  clusterSlug: string;
  primaryArticleId: string | null;
  clusterTitle: string;
  normalizedKey: string;
  category: AiNewsCategory;
  company?: string;
  modelName?: string;
  sourceCount: number;
  highestSignalScore: number;
  confidenceScore: number;
  lastSeenAt: string;
  createdAt: string;
  updatedAt: string;
  // Hydrated fields
  primaryArticle?: AiNewsArticle;
  relatedArticles?: AiNewsArticle[];
};

export type RawNewsItem = {
  id: string;
  title: string;
  url: string;
  summary?: string;
  author?: string;
  publishedAt: string;
  sourceName: string;
  sourceDomain?: string;
  sourceType: SourceType;
  sourceUrl?: string;
  isOfficialSource?: boolean;
  isPrimarySource?: boolean;
  category?: AiNewsCategory;
  rawProvider: RawProvider;
  tags?: string[];
  engagement?: number;
};

export type FetchResult = {
  provider: RawProvider;
  fetchedAt: string;
  items: RawNewsItem[];
  error?: string;
};
