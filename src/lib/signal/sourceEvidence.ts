import { AiNewsArticle, VerificationStatus } from '../types/ai-news';

export function isRenderableArticle(article: AiNewsArticle) {
  const sourceUrl = article.sourceUrl ?? article.url;

  if (process.env.NODE_ENV === 'production' && !sourceUrl) {
    return false;
  }

  return true;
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
