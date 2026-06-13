/**
 * GitHub Repo Quality Scoring and Feed Gating
 *
 * This module determines whether a GitHub item can enter the main feed,
 * Official Updates, or Developer Signals, or should be suppressed entirely.
 */

/** Official GitHub org owners that are verified AI labs or major tech orgs. */
export const OFFICIAL_GITHUB_ORGS = new Set([
  'openai',
  'anthropics',
  'google-deepmind',
  'meta-llama',
  'microsoft',
  'nvidia',
  'huggingface',
  'mistralai',
  'google',
  'googleapis',
  'facebookresearch',
  'pytorch',
  'tensorflow',
  'apple',
  'alibaba-damo-academy',
  'deepseek-ai',
  'qwen-lm',
  'cohere-ai',
  'stabilityai',
  'LAION-AI',
  'EleutherAI',
  'allenai',
]);

export type RepoOwnerType = 'official_org' | 'known_org' | 'individual' | 'unknown';

export interface RepoQualityInput {
  repoOwner?: string;
  repoStars?: number;
  repoForks?: number;
  title: string;
  summary?: string;
  aiRelevanceScore: number;
  sourceConfidence: number;
}

export interface RepoQualityResult {
  repoQualityScore: number;
  repoOwnerType: RepoOwnerType;
  hasReleaseNotes: boolean;
  hasMeaningfulDescription: boolean;
  isAiRelevant: boolean;
  isSpamLikely: boolean;
  canRenderInMainFeed: boolean;
  canRenderInOfficialUpdates: boolean;
  canRenderInDeveloperSignals: boolean;
  suppressionReason?: string;
}

const SPAM_SIGNALS = [
  'star this repo',
  'give a star',
  'awesome list',
  'collection of',
  'curated list',
  'cheat sheet',
  'interview prep',
  'trading',
  'crypto',
  'nft',
  'forex',
  'earn money',
];

const RELEASE_NOTE_SIGNALS = [
  'v0.', 'v1.', 'v2.', 'v3.', 'v4.', 'v5.',
  'release', 'released', 'changelog', 'breaking change',
  'new feature', 'now supports', 'api update', 'upgrade',
];

const MEANINGFUL_DESCRIPTION_MIN_WORDS = 10;

function extractRepoOwner(title: string, summary: string): string | undefined {
  // GitHub titles often look like: "owner/repo-name released..."
  const match = title.match(/^([a-zA-Z0-9_.-]+)\/[a-zA-Z0-9_.-]+/);
  return match?.[1]?.toLowerCase();
}

function classifyOwnerType(owner: string | undefined): RepoOwnerType {
  if (!owner) return 'unknown';
  if (OFFICIAL_GITHUB_ORGS.has(owner) || OFFICIAL_GITHUB_ORGS.has(owner.toLowerCase())) {
    return 'official_org';
  }
  // Heuristic: orgs tend to have dashes or specific suffixes
  if (owner.includes('-') || owner.endsWith('ai') || owner.endsWith('ml')) {
    return 'known_org';
  }
  return 'individual';
}

export function scoreRepoQuality(input: RepoQualityInput): RepoQualityResult {
  const { repoStars = 0, repoForks = 0, title, summary = '', aiRelevanceScore, sourceConfidence } = input;
  const text = `${title} ${summary}`.toLowerCase();

  const repoOwner = input.repoOwner || extractRepoOwner(title, summary);
  const repoOwnerType = classifyOwnerType(repoOwner);

  const isSpamLikely = SPAM_SIGNALS.some((s) => text.includes(s));
  const hasReleaseNotes = RELEASE_NOTE_SIGNALS.some((s) => text.includes(s));
  const wordCount = summary.trim().split(/\s+/).filter(Boolean).length;
  const hasMeaningfulDescription = wordCount >= MEANINGFUL_DESCRIPTION_MIN_WORDS;
  const isAiRelevant = aiRelevanceScore >= 60;

  // Build a quality score 0–100
  let score = 0;

  // Owner type
  if (repoOwnerType === 'official_org') score += 40;
  else if (repoOwnerType === 'known_org') score += 20;
  // individual gets 0

  // Stars and forks (log-scaled to avoid huge repos dominating)
  if (repoStars >= 10000) score += 20;
  else if (repoStars >= 1000) score += 14;
  else if (repoStars >= 100) score += 8;
  else if (repoStars >= 10) score += 3;

  if (repoForks >= 1000) score += 8;
  else if (repoForks >= 100) score += 4;

  // Quality signals
  if (hasReleaseNotes) score += 12;
  if (hasMeaningfulDescription) score += 10;
  if (isAiRelevant) score += 10;
  if (isSpamLikely) score -= 30;

  score = Math.max(0, Math.min(100, score));

  // Gate checks
  const canRenderInOfficialUpdates =
    repoOwnerType === 'official_org' &&
    sourceConfidence >= 50 &&
    aiRelevanceScore >= 80;

  const canRenderInMainFeed =
    !isSpamLikely &&
    hasMeaningfulDescription &&
    aiRelevanceScore >= 85 &&
    score >= 65 &&
    sourceConfidence >= 45;

  const canRenderInDeveloperSignals =
    !isSpamLikely &&
    aiRelevanceScore >= 60;

  let suppressionReason: string | undefined;
  if (isSpamLikely) suppressionReason = 'spam_likely';
  else if (!hasMeaningfulDescription) suppressionReason = 'no_meaningful_description';
  else if (!isAiRelevant) suppressionReason = 'low_ai_relevance';
  else if (!canRenderInMainFeed && !canRenderInDeveloperSignals) suppressionReason = 'low_repo_quality';

  return {
    repoQualityScore: score,
    repoOwnerType,
    hasReleaseNotes,
    hasMeaningfulDescription,
    isAiRelevant,
    isSpamLikely,
    canRenderInMainFeed,
    canRenderInOfficialUpdates,
    canRenderInDeveloperSignals,
    suppressionReason,
  };
}
