export type ReliabilityTier = 'highest' | 'strong' | 'medium' | 'low';

export interface ReliabilityInfo {
  tier: ReliabilityTier;
  baseScore: number;
  isOfficial: boolean;
}

export function getSourceReliability(sourceName: string, sourceType: string, rawProvider: string): ReliabilityInfo {
  const normalizedName = sourceName.toLowerCase();

  // Official & Highest
  if (
    sourceType === 'official' ||
    sourceType === 'regulatory' ||
    rawProvider === 'arxiv' ||
    normalizedName.includes('openai') ||
    normalizedName.includes('anthropic') ||
    normalizedName.includes('deepmind') ||
    normalizedName.includes('meta') ||
    normalizedName.includes('microsoft') ||
    normalizedName.includes('nvidia') ||
    normalizedName.includes('mistral') ||
    normalizedName.includes('hugging face')
  ) {
    return { tier: 'highest', baseScore: 100, isOfficial: true };
  }

  // Strong
  if (
    sourceType === 'newsroom' ||
    rawProvider === 'guardian' ||
    normalizedName.includes('techcrunch') ||
    normalizedName.includes('the verge') ||
    normalizedName.includes('venturebeat') ||
    normalizedName.includes('mit technology review') ||
    normalizedName.includes('ars technica') ||
    normalizedName.includes('ieee spectrum')
  ) {
    return { tier: 'strong', baseScore: 75, isOfficial: false };
  }

  // Medium
  if (
    sourceType === 'developer' ||
    sourceType === 'community' ||
    rawProvider === 'hackernews' ||
    rawProvider === 'devto' ||
    rawProvider === 'github' // Note: Verified GitHub is highest, but generic is medium. Let's default to medium for general repos.
  ) {
    return { tier: 'medium', baseScore: 50, isOfficial: false };
  }

  // Low / Fallback
  return { tier: 'low', baseScore: 25, isOfficial: false };
}
