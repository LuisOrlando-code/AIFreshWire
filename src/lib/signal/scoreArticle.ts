import { AiNewsArticle } from '../types/ai-news';
import { getSourceReliability } from './sourceReliability';

const HIGH_VALUE_ENTITIES = [
  'openai',
  'anthropic',
  'google',
  'deepmind',
  'meta',
  'microsoft',
  'nvidia',
  'mistral',
  'xai',
  'perplexity',
  'hugging face',
  'deepseek',
];

const BREAKING_AI_TERMS = [
  'launch',
  'release',
  'announces',
  'announced',
  'rolls out',
  'unveils',
  'introduces',
  'open weights',
  'frontier model',
  'reasoning model',
  'multimodal',
  'benchmark',
  'available',
  'api',
  'safety',
  'policy',
  'export control',
  'chip',
  'inference',
];

function ageHours(value?: string) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return null;
  return Math.max(0, (Date.now() - timestamp) / (1000 * 60 * 60));
}

function includesAny(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

export function calculateBreakingNewsScore(article: Partial<AiNewsArticle>): number {
  const age = ageHours(article.publishedAt);
  const reliability = getSourceReliability(article.sourceName || '', article.sourceType || 'community', article.rawProvider || 'fallback');
  const text = [
    article.title,
    article.summary,
    article.dek,
    article.company,
    article.modelName,
    ...(article.signalTags || []),
    ...(article.relatedCompanies || []),
    ...(article.relatedModels || []),
  ].filter(Boolean).join(' ').toLowerCase();

  let score = 0;

  if (age !== null) {
    if (age < 1) score += 40;
    else if (age < 3) score += 34;
    else if (age < 6) score += 28;
    else if (age < 12) score += 20;
    else if (age < 24) score += 12;
    else if (age < 48) score += 5;
  }

  score += Math.min(24, reliability.baseScore * 0.24);
  if (article.isOfficialSource || article.isPrimarySource || reliability.isOfficial) score += 14;
  if (typeof article.aiRelevanceScore === 'number') {
    if (article.aiRelevanceScore >= 90) score += 16;
    else if (article.aiRelevanceScore >= 75) score += 10;
    else if (article.aiRelevanceScore < 45) score -= 18;
  }

  if (includesAny(text, HIGH_VALUE_ENTITIES)) score += 12;
  if (includesAny(text, BREAKING_AI_TERMS)) score += 10;
  if (article.modelName) score += 8;
  if (article.category === 'models' || article.category === 'chips' || article.category === 'policy') score += 6;
  if (article.sourceCount && article.sourceCount > 1) score += Math.min(8, (article.sourceCount - 1) * 3);
  if (article.isSpeculative) score -= 8;

  return Math.min(100, Math.max(0, Math.round(score)));
}

export function calculateSignalScore(article: Partial<AiNewsArticle>): number {
  let score = 0;

  // 1. Recency Score (max 36). Breaking stories need to surface before
  // slower evergreen/source-confidence signals bury them.
  const age = ageHours(article.publishedAt);
  if (age !== null) {
    if (age < 1) score += 36;
    else if (age < 3) score += 32;
    else if (age < 6) score += 27;
    else if (age < 12) score += 21;
    else if (age < 24) score += 12;
    else if (age < 48) score += 5;
  }

  // 2. Source Quality (max 26)
  const reliability = getSourceReliability(article.sourceName || '', article.sourceType || 'community', article.rawProvider || 'fallback');
  score += (reliability.baseScore * 0.26);

  // 3. Company/Model Importance (max 23)
  const entityText = [
    article.company,
    article.modelName,
    ...(article.relatedCompanies || []),
    ...(article.relatedModels || []),
  ].filter(Boolean).join(' ').toLowerCase();
  if (includesAny(entityText, HIGH_VALUE_ENTITIES)) {
    score += 15;
  }
  if (article.modelName) {
    score += 8;
  }

  // 4. Topic Importance (max 10)
  if (article.category === 'models' || article.category === 'research' || article.category === 'chips') {
    score += 10;
  } else if (article.category === 'policy' || article.category === 'funding') {
    score += 5;
  }

  // 5. Corroboration / Source Count (max 10)
  if (article.sourceCount && article.sourceCount > 1) {
    score += Math.min(10, (article.sourceCount - 1) * 2);
  }

  // 6. AI specificity and breaking-news intent.
  if (typeof article.aiRelevanceScore === 'number') {
    if (article.aiRelevanceScore >= 90) score += 8;
    else if (article.aiRelevanceScore >= 75) score += 5;
    else if (article.aiRelevanceScore < 45) score -= 16;
  }
  const text = [article.title, article.summary, article.dek, ...(article.signalTags || [])].filter(Boolean).join(' ').toLowerCase();
  if (includesAny(text, BREAKING_AI_TERMS)) score += 6;

  return Math.min(100, Math.max(0, score));
}

export function calculateConfidenceScore(article: Partial<AiNewsArticle>): number {
  let score = 0;
  const reliability = getSourceReliability(article.sourceName || '', article.sourceType || 'community', article.rawProvider || 'fallback');

  // 1. Base Reliability Tier (max 70)
  score += (reliability.baseScore * 0.7);

  // 2. Official / Primary Source Bonus (max 20)
  if (reliability.isOfficial || article.sourceType === 'official') {
    score += 20;
  } else if (article.isPrimarySource) {
    score += 10;
  }

  // 3. Corroboration (max 30)
  if (article.sourceCount && article.sourceCount > 1) {
    score += Math.min(30, article.sourceCount * 5);
  }

  // 4. AI relevance variance. Strong source quality is not enough if the AI angle is weak.
  if (typeof article.aiRelevanceScore === 'number') {
    if (article.aiRelevanceScore >= 85) score += 6;
    else if (article.aiRelevanceScore >= 70) score += 2;
    else if (article.aiRelevanceScore >= 45) score -= 10;
    else score -= 24;
  }

  // 5. Article specificity variance.
  const specificityText = [article.title, article.summary, article.dek, article.modelName, article.company].filter(Boolean).join(' ');
  if (specificityText.length > 220) score += 4;
  if (!article.modelName && !article.company && article.sourceType !== 'research') score -= 6;

  // 6. Stale Data Penalty (negative)
  if (article.publishedAt) {
    const ageHours = (Date.now() - new Date(article.publishedAt).getTime()) / (1000 * 60 * 60);
    if (ageHours > 72) {
      score -= 20; // Confidence drops if old and unverified elsewhere
    }
  }

  return Math.min(100, Math.max(0, score));
}
