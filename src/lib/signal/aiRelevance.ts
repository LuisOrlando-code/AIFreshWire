import { AiNewsArticle, AiNewsCategory, RawNewsItem } from "../types/ai-news"

export const HOMEPAGE_AI_RELEVANCE_THRESHOLD = 70
export const ADJACENT_AI_RELEVANCE_THRESHOLD = 45

type RelevanceInput = Pick<
  Partial<AiNewsArticle>,
  | "title"
  | "summary"
  | "dek"
  | "company"
  | "modelName"
  | "category"
  | "sourceType"
  | "rawProvider"
  | "isOfficialSource"
  | "isPrimarySource"
  | "signalTags"
  | "relatedCompanies"
  | "relatedModels"
>

type RelevanceAssessment = {
  score: number
  reason: string
  isAiFirst: boolean
  matchedSignals: string[]
}

const ENTITY_ALIASES: Record<string, string[]> = {
  OpenAI: ["openai", "chatgpt", "gpt-4", "gpt-5", "gpt-5.5", "gpt-5.6", "sora"],
  Anthropic: ["anthropic", "claude"],
  "Google DeepMind": ["google deepmind", "deepmind", "gemini", "google ai"],
  "Meta AI": ["meta ai", "llama"],
  xAI: ["xai", "grok"],
  Mistral: ["mistral", "mixtral"],
  Perplexity: ["perplexity"],
  Nvidia: ["nvidia", "cuda", "blackwell", "h100", "h200", "b200"],
  "Hugging Face": ["hugging face", "transformers"],
  "Claude Fable": ["claude fable", "fable 5", "claude fable 5"],
  "Claude Mythos": ["claude mythos", "mythos 5", "claude mythos 5", "project glasswing"],
  Fable: ["fable"],
  DeepSeek: ["deepseek"],
}

const CATEGORY_WEIGHTS: Partial<Record<AiNewsCategory, number>> = {
  models: 32,
  research: 28,
  tools: 24,
  policy: 22,
  chips: 22,
  infrastructure: 18,
  "open-source": 22,
  safety: 22,
  companies: 14,
  funding: 12,
}

const DIRECT_AI_SIGNALS = [
  "ai",
  "artificial intelligence",
  "generative ai",
  "large language model",
  "llm",
  "model release",
  "model availability",
  "model access",
  "foundation model",
  "frontier model",
  "mythos-class",
  "fable 5",
  "mythos 5",
  "claude fable",
  "claude mythos",
  "multimodal",
  "reasoning model",
  "inference",
  "fine-tuning",
  "training data",
  "benchmark",
  "agentic",
  "ai agent",
  "autonomous agent",
  "machine learning",
  "deep learning",
  "neural",
  "transformer",
  "open weights",
  "open-source model",
  "safety eval",
  "alignment",
  "jailbreak",
  "guardrail",
  "ai regulation",
  "ai copyright",
  "export control",
  "government directive",
  "foreign access",
  "ai chip",
  "gpu cluster",
]

const WEAK_BUSINESS_SIGNALS = [
  "ipo",
  "valuation",
  "funding",
  "raise",
  "acquired",
  "partnership",
  "earnings",
  "stock",
  "lawsuit",
  "regulation",
]

function normalize(value: string) {
  return value.trim().toLowerCase()
}

export function normalizeEntityName(value: string) {
  const normalized = normalize(value)

  for (const [canonical, aliases] of Object.entries(ENTITY_ALIASES)) {
    if (aliases.some((alias) => normalized === alias)) {
      return canonical
    }
  }

  for (const [canonical, aliases] of Object.entries(ENTITY_ALIASES)) {
    if (aliases.some((alias) => normalized.includes(alias))) {
      return canonical
    }
  }

  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => (part.length <= 3 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()))
    .join(" ")
}

export function assessAiRelevance(article: RelevanceInput): RelevanceAssessment {
  const text = [
    article.title,
    article.dek,
    article.summary,
    article.company,
    article.modelName,
    ...(article.signalTags || []),
    ...(article.relatedCompanies || []),
    ...(article.relatedModels || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  const matchedEntities = Object.entries(ENTITY_ALIASES)
    .filter(([, aliases]) => aliases.some((alias) => text.includes(alias)))
    .map(([name]) => name)

  const matchedDirectSignals = DIRECT_AI_SIGNALS.filter((signal) => text.includes(signal))
  const matchedWeakSignals = WEAK_BUSINESS_SIGNALS.filter((signal) => text.includes(signal))
  const matchedSignals = [...matchedEntities, ...matchedDirectSignals].slice(0, 5)

  let score = 0
  score += Math.min(38, matchedDirectSignals.length * 12)
  score += Math.min(32, matchedEntities.length * 14)
  score += CATEGORY_WEIGHTS[article.category || "latest"] || 0

  if (article.modelName) score += 16
  if (article.sourceType === "research") score += 10
  if (article.sourceType === "official" || article.isOfficialSource || article.isPrimarySource) score += 8
  if (article.category === "funding" || article.category === "companies") {
    score += matchedDirectSignals.length > 0 ? 8 : -12
  }
  if (matchedWeakSignals.length > 0 && matchedDirectSignals.length === 0 && matchedEntities.length <= 1) {
    score -= 14
  }

  score = Math.max(0, Math.min(100, Math.round(score)))

  const reason = buildAiRelevanceReason({
    score,
    matchedEntities,
    matchedDirectSignals,
    matchedWeakSignals,
    category: article.category,
    sourceType: article.sourceType,
  })

  return {
    score,
    reason,
    isAiFirst: score >= HOMEPAGE_AI_RELEVANCE_THRESHOLD,
    matchedSignals,
  }
}

export function isHomepageRelevantArticle(article: AiNewsArticle) {
  return (article.aiRelevanceScore || 0) >= HOMEPAGE_AI_RELEVANCE_THRESHOLD
}

export function getHomepageVisibilityReason(article: AiNewsArticle) {
  if (isHomepageRelevantArticle(article)) return "Rendered on homepage"
  if ((article.aiRelevanceScore || 0) >= ADJACENT_AI_RELEVANCE_THRESHOLD) return "Adjacent signal: AI angle is present but not strong enough for the main homepage feed."
  return "Hidden: AI relevance score below homepage threshold."
}

export function isFreshAiRelevantRawItem(item: Pick<RawNewsItem, "title" | "summary">) {
  return assessAiRelevance({
    title: item.title,
    summary: item.summary,
  }).score >= ADJACENT_AI_RELEVANCE_THRESHOLD
}

function buildAiRelevanceReason({
  score,
  matchedEntities,
  matchedDirectSignals,
  matchedWeakSignals,
  category,
  sourceType,
}: {
  score: number
  matchedEntities: string[]
  matchedDirectSignals: string[]
  matchedWeakSignals: string[]
  category?: AiNewsCategory
  sourceType?: string
}) {
  const entityText = matchedEntities.slice(0, 2).join(" and ")
  const signalText = matchedDirectSignals.slice(0, 2).join(" and ")

  if (score >= HOMEPAGE_AI_RELEVANCE_THRESHOLD) {
    if (entityText && signalText) return `Why this is here: ${entityText} coverage with explicit ${signalText} relevance.`
    if (entityText) return `Why this is here: Direct coverage of ${entityText} in the AI ecosystem.`
    if (signalText) return `Why this is here: Explicit ${signalText} coverage in ${category || "AI"} news.`
    return `Why this is here: ${sourceType || "source-backed"} coverage categorized as ${category || "AI"} with enough direct AI context for the main feed.`
  }

  if (score >= ADJACENT_AI_RELEVANCE_THRESHOLD) {
    if (entityText) return `Why this is here: Mentions ${entityText}, but the AI angle needs stronger source context.`
    if (signalText) return `Why this is here: Contains ${signalText}, but appears broader than a primary AI story.`
    return "Why this is here: Adjacent tech/business signal with limited direct AI evidence."
  }

  if (matchedWeakSignals.length > 0) {
    return "Hidden from main feed: business or tech angle is present, but the AI connection is not explicit enough."
  }

  return "Hidden from main feed: no clear AI-first source evidence detected."
}
