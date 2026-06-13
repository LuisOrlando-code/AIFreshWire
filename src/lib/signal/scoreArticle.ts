import { AiNewsArticle } from '../types/ai-news';
import { getSourceReliability } from './sourceReliability';

export function calculateSignalScore(article: Partial<AiNewsArticle>): number {
  let score = 0;

  // 1. Recency Score (max 30)
  if (article.publishedAt) {
    const pubDate = new Date(article.publishedAt).getTime();
    const now = Date.now();
    const ageHours = (now - pubDate) / (1000 * 60 * 60);
    
    if (ageHours < 2) score += 30;
    else if (ageHours < 6) score += 25;
    else if (ageHours < 12) score += 20;
    else if (ageHours < 24) score += 10;
    else if (ageHours < 48) score += 5;
  }

  // 2. Source Quality (max 30)
  const reliability = getSourceReliability(article.sourceName || '', article.sourceType || 'community', article.rawProvider || 'fallback');
  score += (reliability.baseScore * 0.3); // Scales 100 -> 30

  // 3. Company/Model Importance (max 20)
  const topTierCompanies = ['openai', 'anthropic', 'google', 'meta', 'microsoft', 'nvidia', 'mistral', 'deepmind', 'xai', 'perplexity'];
  if (article.company && topTierCompanies.includes(article.company.toLowerCase())) {
    score += 15;
  }
  if (article.modelName) {
    score += 5;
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
