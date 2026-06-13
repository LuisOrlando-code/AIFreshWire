import { AiNewsArticle } from "@/lib/types/ai-news";

function textOf(article: AiNewsArticle) {
  return [
    article.title,
    article.dek,
    article.summary,
    article.company,
    article.modelName,
    ...article.signalTags,
    ...article.relatedCompanies,
    ...article.relatedModels,
  ]
    .join(" ")
    .toLowerCase();
}

function hasAny(article: AiNewsArticle, terms: string[]) {
  const text = textOf(article);
  return terms.some((term) => text.includes(term));
}

export function isModelReleaseSignal(article: AiNewsArticle) {
  return Boolean(article.modelName)
    || article.category === "models"
    || (article.category === "open-source" && hasAny(article, ["model", "weights", "benchmark", "llm", "multimodal", "inference"]))
    || hasAny(article, ["model release", "new model", "api availability", "benchmark", "open weights", "llm"]);
}

export function isCompanyWatchSignal(article: AiNewsArticle) {
  return Boolean(article.company)
    && (
      article.category === "companies"
      || article.category === "funding"
      || article.category === "policy"
      || hasAny(article, ["announced", "partner", "partnership", "funding", "acquisition", "lawsuit", "launch", "release", "research"])
    );
}

export function isResearchSignal(article: AiNewsArticle) {
  return article.rawProvider === "arxiv"
    || article.sourceType === "research"
    || article.category === "research"
    || hasAny(article, ["paper", "research", "technical report", "benchmark", "evaluation", "arxiv"]);
}

export function isToolSignal(article: AiNewsArticle) {
  return article.category === "tools"
    || article.rawProvider === "github"
    || hasAny(article, ["tool", "repo", "github", "developer platform", "agent framework", "rag", "sdk", "api", "open-source launch"]);
}

export function isPolicySignal(article: AiNewsArticle) {
  return article.category === "policy"
    || article.category === "safety"
    || hasAny(article, ["regulation", "lawsuit", "copyright", "labor", "privacy", "safety", "government", "compliance", "policy"]);
}
