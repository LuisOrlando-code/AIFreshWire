import { AiNewsArticle } from '../types/ai-news';
import { isRenderableArticle } from './sourceEvidence';

export type ArticleTruthAudit = {
  hasSourceUrl: boolean;
  hasSourceName: boolean;
  hasPublishedAt: boolean;
  hasSourceType: boolean;
  hasConfidenceScore: boolean;
  isLikelySynthetic: boolean;
  canRenderInProduction: boolean;
  warnings: string[];
};

export function auditArticleTruth(article: AiNewsArticle): ArticleTruthAudit {
  const warnings: string[] = [];
  const sourceUrl = article.sourceUrl || article.url;

  const hasSourceUrl = Boolean(sourceUrl);
  const hasSourceName = Boolean(article.sourceName);
  const hasPublishedAt = Boolean(article.publishedAt);
  const hasSourceType = Boolean(article.sourceType);
  const hasConfidenceScore = article.confidenceScore !== undefined && article.confidenceScore !== null;
  const canRenderInProduction = isRenderableArticle(article);

  if (!hasSourceUrl) warnings.push('Missing source URL.');
  if (!hasSourceName) warnings.push('Missing source name.');
  if (!hasPublishedAt) warnings.push('Missing published date.');
  if (!hasSourceType) warnings.push('Missing source type.');
  if (!hasConfidenceScore) warnings.push('Missing confidence score.');

  // Check for likely synthetic language (e.g. fake model releases)
  const syntheticPhrases = [
    'GPT-5.5 released',
    'GPT-6 announced',
    'OpenAI releases GPT-5',
    'Fable sets new state-of-the-art',
    'Mythos benchmarks'
  ];
  const isLikelySynthetic = syntheticPhrases.some(p => 
    article.title.toLowerCase().includes(p.toLowerCase())
  );

  if (isLikelySynthetic) {
    warnings.push('Title contains unsupported synthetic/placeholder phrasing.');
  }

  // Rules logic
  if (article.confidenceScore > 85 && article.sourceCount === 1 && article.sourceType !== 'official') {
    warnings.push('High confidence with only one non-official source.');
  }

  if (article.sourceType === 'community' && article.verificationStatus === 'verified') {
    warnings.push('Community source marked as verified.');
  }

  if (article.isSpeculative && article.verificationStatus === 'verified') {
    warnings.push('Speculative language marked as verified.');
  }

  if (article.verificationStatus === 'stale') {
    warnings.push('Stale article shown as latest.');
  }

  if (article.rawProvider === 'fallback' && process.env.NODE_ENV === 'production') {
    warnings.push('Fallback/demo content present in production environment.');
  }

  return {
    hasSourceUrl,
    hasSourceName,
    hasPublishedAt,
    hasSourceType,
    hasConfidenceScore,
    isLikelySynthetic,
    canRenderInProduction,
    warnings
  };
}
