import { AiNewsArticle, SourceType, RawProvider, VerificationStatus } from '../types/ai-news';
import { calculateSignalScore, calculateConfidenceScore } from '../signal/scoreArticle';
import { assessAiRelevance, normalizeEntityName } from '../signal/aiRelevance';
import { classifyTopic, detectCompany } from './classifyTopic';

/**
 * Normalizes raw data from various APIs into the standard AiNewsArticle schema.
 */
export function normalizeArticle({
  id,
  title,
  summary = '',
  url,
  sourceName,
  sourceDomain,
  sourceType,
  sourceUrl,
  isOfficialSource = false,
  isPrimarySource = false,
  publishedAt,
  rawProvider,
  author,
}: {
  id: string;
  title: string;
  summary?: string;
  url: string;
  sourceName: string;
  sourceDomain?: string;
  sourceType: SourceType;
  sourceUrl?: string;
  isOfficialSource?: boolean;
  isPrimarySource?: boolean;
  publishedAt: string;
  rawProvider: RawProvider;
  author?: string;
}): AiNewsArticle {
  const category = classifyTopic(title, summary);
  const detectedCompany = detectCompany(title, summary);
  const company = detectedCompany ? normalizeEntityName(detectedCompany) : undefined;
  const relevance = assessAiRelevance({
    title,
    summary,
    category,
    company,
    sourceType,
    rawProvider,
    isOfficialSource,
    isPrimarySource,
  });
  
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const finalId = id || `${rawProvider}-${slug.substring(0, 30)}-${Date.now()}`;

  // Generate basic dek
  const dek = summary.length > 120 ? summary.substring(0, 117) + '...' : summary || title;

  const partialArticle: Partial<AiNewsArticle> = {
    title,
    publishedAt,
    sourceType,
    sourceName,
    rawProvider,
    company,
    category,
    sourceCount: 1,
    aiRelevanceScore: relevance.score,
    isAiFirst: relevance.isAiFirst,
  };

  const signalScore = calculateSignalScore(partialArticle);
  const confidenceScore = calculateConfidenceScore(partialArticle);
  const verifiedSourceUrl = sourceUrl || url;
  const isSpeculative = hasSpeculativeLanguage(title, summary || '');

  const verificationStatus: VerificationStatus = getVerificationStatus({
    confidenceScore,
    sourceType,
    rawProvider,
    hasSourceUrl: Boolean(verifiedSourceUrl),
    isOfficialSource,
    isPrimarySource,
    sourceCount: 1, // At insertion time it's 1. Dedupe/cluster will increase it.
    isSpeculative,
    publishedAt,
  });
  const fetchedAt = new Date().toISOString();

  // Create a deterministic hash for the slug to avoid duplicates on re-ingest
  const hash = Math.abs(verifiedSourceUrl.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0)).toString(36).substring(0, 5);

  return {
    id: finalId,
    slug: `${slug.substring(0, 60)}-${hash}`,
    title,
    dek,
    summary,
    url,
    sourceUrl: verifiedSourceUrl,
    sourceName: author ? `${sourceName} (${author})` : sourceName,
    sourceDomain,
    sourceType,
    category,
    company,
    publishedAt,
    fetchedAt,
    lastCheckedAt: fetchedAt,
    verificationStatus,
    isOfficialSource,
    isPrimarySource,
    isCorroborated: false,
    isSpeculative: hasSpeculativeLanguage(title, summary),
    isAiFirst: relevance.isAiFirst,
    contentOrigin: rawProvider === 'fallback' ? 'fallback' : 'live-ingest',
    aiRelevanceScore: relevance.score,
    aiRelevanceReason: relevance.reason,
    homepageVisibilityReason: relevance.isAiFirst
      ? 'Rendered on homepage'
      : 'Hidden from homepage until stronger AI relevance appears.',
    impactScore: signalScore, // Alias for legacy components
    signalScore,
    confidenceScore,
    sourceCount: 1,
    signalTags: [category, ...(company ? [company] : []), ...relevance.matchedSignals].filter((tag, index, list) => list.indexOf(tag) === index),
    whyItMatters: [
      `Important development in the ${category} space.`,
      company ? `Signifies a strategic move for ${company}.` : 'Impacts the broader AI ecosystem.'
    ],
    keyTakeaways: [
      title,
      `Reported by ${sourceName}.`,
      company ? `Monitored activity for ${company}.` : 'General AI industry update.'
    ],
    relatedCompanies: company ? [company] : [],
    relatedModels: [],
    rawProvider,
  } as unknown as AiNewsArticle;
}

function getVerificationStatus({
  confidenceScore,
  sourceType,
  rawProvider,
  hasSourceUrl,
  isOfficialSource,
  isPrimarySource,
  sourceCount,
  isSpeculative,
  publishedAt
}: {
  confidenceScore: number;
  sourceType: SourceType;
  rawProvider: RawProvider;
  hasSourceUrl: boolean;
  isOfficialSource: boolean;
  isPrimarySource: boolean;
  sourceCount: number;
  isSpeculative: boolean;
  publishedAt: string;
}): VerificationStatus {
  const publishedTime = new Date(publishedAt).getTime();
  const ageHours = Number.isNaN(publishedTime) ? 0 : (Date.now() - publishedTime) / (1000 * 60 * 60);

  if (ageHours > 24 * 14) return 'stale';
  if (!hasSourceUrl || confidenceScore < 50) return 'low-confidence';
  if (isSpeculative) return 'developing';
  
  const isCommunity = sourceType === 'developer' || sourceType === 'community' || rawProvider === 'hackernews' || rawProvider === 'github' || rawProvider === 'devto';

  if ((isOfficialSource || isPrimarySource) && confidenceScore >= 70) return 'verified';
  if (sourceCount >= 3 && confidenceScore >= 75 && !isCommunity) return 'corroborated';
  if (sourceCount > 1 && !isCommunity) return 'corroborated';
  if (isCommunity) return 'community-signal';
  if (confidenceScore >= 50 && confidenceScore < 65) return 'developing';

  return 'single-source';
}

function hasSpeculativeLanguage(title: string, summary: string) {
  return /\b(rumou?r|reportedly|may|might|could|possibly|unconfirmed|leak|speculat)/i.test(`${title} ${summary}`);
}
