import { AiNewsArticle } from "../types/ai-news"

export const SOFT_CATEGORY_FILTERS = new Set(["companies", "funding"])

const COMPANY_TAGS = new Set([
  "OpenAI",
  "Anthropic",
  "Google DeepMind",
  "Meta AI",
  "xAI",
  "Mistral",
  "Perplexity",
  "Nvidia",
  "Hugging Face",
])

const FUNDING_PATTERN = /\b(funding|fundraise|fundraising|raised|raise|valuation|ipo|acquisition|acquired|investment|investor|venture|series [a-z]|seed round)\b/i

export function articleMatchesCategoryIntent(article: AiNewsArticle, category?: string) {
  if (!category || category === "all" || category === "All") return true
  if (article.category === category) return true

  if (category === "companies") {
    return Boolean(
      article.company ||
      article.relatedCompanies.length > 0 ||
      article.signalTags.some((tag) => COMPANY_TAGS.has(tag)),
    )
  }

  if (category === "funding") {
    const text = [article.title, article.dek, article.summary, ...article.signalTags].filter(Boolean).join(" ")
    return FUNDING_PATTERN.test(text)
  }

  return false
}
