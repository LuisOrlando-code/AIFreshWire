import { AiNewsArticle } from "../types/ai-news";

const COMMON_TITLE_FIXES: Array<[RegExp, string]> = [
  [/\bgorvernment\b/gi, "government"],
  [/\bgoverment\b/gi, "government"],
  [/\bAntrhopic\b/gi, "Anthropic"],
  [/\bOpen AI\b/g, "OpenAI"],
];

const TOP_PLACEMENT_MIN_CONFIDENCE = 50;
const LOW_CONFIDENCE_TOP_PLACEMENT_MIN_SCORE = 90;

const ENTITY_KEYWORDS = [
  "anthropic",
  "claude",
  "fable",
  "mythos",
  "openai",
  "chatgpt",
  "google",
  "gemini",
  "deepmind",
  "nvidia",
  "blackwell",
  "mistral",
  "meta",
  "llama",
  "perplexity",
  "hugging face",
  "xai",
];

const GENERIC_CLUSTER_TERMS = new Set([
  "about",
  "after",
  "agent",
  "agents",
  "artificial",
  "because",
  "before",
  "breaking",
  "could",
  "from",
  "into",
  "latest",
  "model",
  "models",
  "news",
  "over",
  "says",
  "shift",
  "that",
  "this",
  "toward",
  "with",
]);

function nonLatinRatio(value: string) {
  const letters = Array.from(value).filter((char) => /\p{L}/u.test(char));
  if (letters.length === 0) return 0;

  const nonLatin = letters.filter((char) => !/[a-z]/i.test(char)).length;
  return nonLatin / letters.length;
}

export function cleanStoryTitle(title: string) {
  return COMMON_TITLE_FIXES.reduce((current, [pattern, replacement]) => {
    return current.replace(pattern, replacement);
  }, title).replace(/\s+/g, " ").trim();
}

export function hasTitleQualityRisk(article: AiNewsArticle) {
  const title = article.title || "";
  const isNonEnglish = nonLatinRatio(title) > 0.35;
  const isVeryLongArtifact = title.length > 150 && /\/|…|\(|\)|released an update/i.test(title);
  const isRepoUpdate = article.signalType === "developer_repo" || /released an update/i.test(title);
  const isLowConfidence = article.confidenceScore < TOP_PLACEMENT_MIN_CONFIDENCE;

  return isNonEnglish || isVeryLongArtifact || (isRepoUpdate && isLowConfidence);
}

export function canLeadPublicFeed(article: AiNewsArticle) {
  if (article.isFeatured || article.verificationStatus === "verified" || article.verificationStatus === "corroborated") {
    return true;
  }

  if (hasTitleQualityRisk(article)) return false;
  if (article.contentLane === "developer_signal" || article.signalType === "developer_repo") return false;
  if (article.confidenceScore < TOP_PLACEMENT_MIN_CONFIDENCE && article.signalScore < LOW_CONFIDENCE_TOP_PLACEMENT_MIN_SCORE) return false;

  return true;
}

function titleTokens(article: AiNewsArticle) {
  return cleanStoryTitle(article.title)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 4 && !GENERIC_CLUSTER_TERMS.has(token));
}

export function storyClusterKey(article: AiNewsArticle) {
  const entity = [
    article.primaryEntity,
    article.company,
    article.modelName,
    ...(article.relatedCompanies || []),
    ...(article.relatedModels || []),
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase())
    .find((value) => ENTITY_KEYWORDS.some((keyword) => value.includes(keyword)));

  if (entity) {
    const topic = titleTokens(article)
      .filter((token) => !entity.includes(token))
      .slice(0, 3)
      .join("-");
    return `${entity.replace(/[^a-z0-9]+/g, "-")}:${topic || article.category}`;
  }

  return titleTokens(article).slice(0, 4).join("-") || article.slug;
}

export function clusterArticles(articles: AiNewsArticle[]) {
  const groups = new Map<string, AiNewsArticle[]>();

  for (const article of articles) {
    const key = storyClusterKey(article);
    groups.set(key, [...(groups.get(key) || []), article]);
  }

  return groups;
}
