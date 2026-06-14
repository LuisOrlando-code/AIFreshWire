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
  | 'regulatory'
  | 'policy';

export type RawProvider =
  | 'arxiv'
  | 'huggingface'
  | 'anthropic'
  | 'hackernews'
  | 'github'
  | 'gdelt'
  | 'devto'
  | 'guardian'
  | 'newsapi'
  | 'gnews'
  | 'currents'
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

export type ContentLane =
  | 'news'
  | 'developer_signal'
  | 'research'
  | 'policy'
  | 'tool'
  | 'funding'
  | 'infrastructure'
  | 'adjacent';

export type SignalType =
  | 'model_release'
  | 'benchmark'
  | 'research_paper'
  | 'company_move'
  | 'funding'
  | 'policy'
  | 'legal'
  | 'tool_launch'
  | 'open_source'
  | 'infrastructure'
  | 'safety'
  | 'developer_repo'
  | 'adjacent_signal';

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
  imageUrl?: string;
  
  // Entity Roles
  company?: string;
  modelName?: string;
  primaryEntity?: string;
  sourceEntity?: string;
  modelOwner?: string;
  infrastructureProvider?: string;
  mentionedEntities: string[];
  relatedCompanies: string[];
  relatedModels: string[];

  publishedAt: string;
  fetchedAt?: string;
  lastCheckedAt?: string;
  updatedAt?: string;

  // Verification & Source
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

  // Scoring
  aiRelevanceScore: number;
  aiRelevanceReason?: string;
  homepageVisibilityReason?: string;
  impactScore: number;
  confidenceScore: number;
  signalScore: number;
  sourceCount: number;

  // Intelligence Data
  signalTags: string[];
  whyItMatters: string[]; // Still arrays for backwards compat in UI if needed
  whatChanged?: string;
  whoIsAffected?: string[];
  whatToWatchNext?: string[];
  keyTakeaways: string[];

  // Pipeline Data
  rawProvider: RawProvider;
  contentLane: ContentLane;
  signalType: SignalType;
  homepageEligible: boolean;
  briefingEligible: boolean;
  searchIndexed: boolean;
  clusterId?: string;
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
  canonicalUrl?: string;
  summary?: string;
  description?: string;
  author?: string;
  language?: string;
  country?: string;
  publishedAt: string;
  sourceName: string;
  sourceDomain?: string;
  sourceType: SourceType;
  sourceUrl?: string;
  imageUrl?: string;
  isOfficialSource?: boolean;
  isPrimarySource?: boolean;
  category?: AiNewsCategory;
  rawProvider: RawProvider;
  tags?: string[];
  engagement?: number;
  raw?: unknown;
};

export type FetchResult = {
  provider: RawProvider;
  fetchedAt: string;
  items: RawNewsItem[];
  error?: string;
};
