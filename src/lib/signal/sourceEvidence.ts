import { AiNewsArticle, VerificationStatus } from '../types/ai-news';
import { HOMEPAGE_AI_RELEVANCE_THRESHOLD } from './aiRelevance';

export function isRenderableArticle(article: AiNewsArticle) {
  const sourceUrl = article.sourceUrl ?? article.url;

  if (process.env.NODE_ENV === 'production' && !sourceUrl) {
    return false;
  }

  return true;
}

export type HomepageRenderDecision = {
  canRender: boolean;
  reason: string;
};

const LEGACY_RELEVANCE_REASON = 'Legacy article backfill:';
const STALE_WINDOW_HOURS = 24 * 14;

const GENERIC_NON_AI_TERMS = [
  'spacex',
  'tesla stock',
  'stock market',
  'billionaire',
  'ipo',
  'valuation',
  'earnings',
];

const DIRECT_AI_TERMS = [
  'ai',
  'artificial intelligence',
  'llm',
  'model',
  'claude',
  'chatgpt',
  'openai',
  'anthropic',
  'deepmind',
  'gemini',
  'mistral',
  'perplexity',
  'nvidia',
  'agent',
  'inference',
  'benchmark',
  'research',
  'neural',
  'machine learning',
  'copyright',
];

function hasSpecificRelevanceReason(article: AiNewsArticle) {
  const reason = article.aiRelevanceReason || '';

  return Boolean(reason)
    && !reason.startsWith(LEGACY_RELEVANCE_REASON)
    && !reason.includes('Strong AI-first classification')
    && !reason.includes('source, category, and story context')
    && reason.length >= 48;
}

function isStale(article: AiNewsArticle) {
  const checkedAt = article.lastCheckedAt || article.fetchedAt || article.updatedAt;
  if (!checkedAt) return false;

  const checkedTime = new Date(checkedAt).getTime();
  if (Number.isNaN(checkedTime)) return false;

  return Date.now() - checkedTime > STALE_WINDOW_HOURS * 60 * 60 * 1000;
}

function isGenericBusinessWithoutDirectAi(article: AiNewsArticle) {
  const text = [
    article.title,
    article.dek,
    article.summary,
    article.aiRelevanceReason,
    article.company,
    article.modelName,
    ...(article.signalTags || []),
    ...(article.relatedCompanies || []),
    ...(article.relatedModels || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const hasGenericTerm = GENERIC_NON_AI_TERMS.some((term) => text.includes(term));
  const hasDirectAiTerm = DIRECT_AI_TERMS.some((term) => text.includes(term));

  return hasGenericTerm && !hasDirectAiTerm;
}

export function canRenderOnHomepage(article: AiNewsArticle): HomepageRenderDecision {
  if (!hasSourceEvidence(article)) {
    return { canRender: false, reason: 'Hidden: missing source URL or source name.' };
  }

  if (article.rawProvider === 'fallback' || article.contentOrigin === 'fallback') {
    return { canRender: false, reason: 'Hidden: fallback content is not eligible for the production homepage.' };
  }

  if ((article.aiRelevanceScore || 0) < HOMEPAGE_AI_RELEVANCE_THRESHOLD) {
    return { canRender: false, reason: `Hidden: AI relevance score below ${HOMEPAGE_AI_RELEVANCE_THRESHOLD}.` };
  }

  if ((article.contentOrigin === 'legacy-backfill' || article.aiRelevanceReason?.startsWith(LEGACY_RELEVANCE_REASON)) && !hasSpecificRelevanceReason(article)) {
    return { canRender: false, reason: 'Hidden: legacy backfill needs refreshed AI relevance evidence before homepage rendering.' };
  }

  if (isStale(article) && article.verificationStatus !== 'verified' && article.verificationStatus !== 'corroborated') {
    return { canRender: false, reason: 'Hidden: stale story needs a fresh verification check.' };
  }

  if (article.verificationStatus === 'verified' && !article.isOfficialSource && !article.isPrimarySource && article.sourceCount < 3) {
    return { canRender: false, reason: 'Hidden: verified label requires an official/primary source or strong corroboration.' };
  }

  if (isGenericBusinessWithoutDirectAi(article)) {
    return { canRender: false, reason: 'Hidden: broad business/tech story without a direct AI angle.' };
  }

  if (!hasSpecificRelevanceReason(article)) {
    return { canRender: false, reason: 'Hidden: missing a specific AI relevance explanation.' };
  }

  return { canRender: true, reason: 'Rendered: source-backed AI story with sufficient relevance evidence.' };
}

export function hasSourceEvidence(article: AiNewsArticle) {
  return Boolean(
    article.sourceUrl || article.url
  ) && Boolean(article.sourceName);
}

export function getVerificationStatusLabel(status: VerificationStatus | undefined): string {
  switch (status) {
    case 'verified': return 'Verified';
    case 'corroborated': return 'Corroborated';
    case 'single-source': return 'Single Source';
    case 'community-signal': return 'Community Signal';
    case 'developing': return 'Developing';
    case 'low-confidence': return 'Low Confidence';
    case 'stale': return 'Stale';
    default: return 'Unverified';
  }
}
