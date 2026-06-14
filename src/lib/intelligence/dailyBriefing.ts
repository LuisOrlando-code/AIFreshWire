import { AiNewsArticle, VerificationStatus } from "@/lib/types/ai-news";

export type DailyBriefItem = {
  id: string;
  articleId: string;
  rank: number;
  title: string;
  summary: string;
  whyItMatters: string;
  whatChanged: string;
  whoIsAffected: string[];
  whatToWatchNext: string[];
  verificationStatus: VerificationStatus;
  signalScore: number;
  sourceConfidence: number;
  claimConfidence?: number;
  sourceCount: number;
  primarySourceName: string;
  primarySourceUrl: string;
  relatedCompanies: string[];
  relatedModels: string[];
  relatedTopics: string[];
  article: AiNewsArticle;
};

export type ArticleIntelligence = {
  whyItMatters: string;
  whatChanged: string;
  whoIsAffected: string[];
  whatToWatchNext: string[];
  stillDeveloping: string[];
  relatedTopics: string[];
};

const CATEGORY_CONTEXT: Record<string, { why: string; watch: string; topic: string }> = {
  models: {
    why: "Model capability and access changes can shift product roadmaps, developer choices, and competitive pressure across the AI stack.",
    watch: "Watch for benchmark validation, API availability, pricing, limits, and early customer adoption.",
    topic: "model releases",
  },
  research: {
    why: "Research movement often signals where model capability, evaluation practice, and lab priorities are heading before products arrive.",
    watch: "Watch for independent replications, benchmark scrutiny, and whether labs turn this work into shipped systems.",
    topic: "AI research",
  },
  tools: {
    why: "Developer tools and agent platforms can quickly change how teams build, deploy, and operate AI workflows.",
    watch: "Watch for adoption signals, repository momentum, enterprise integrations, and security limitations.",
    topic: "AI tools",
  },
  policy: {
    why: "Policy, legal, and copyright movement can change what AI companies can train on, sell, disclose, or deploy.",
    watch: "Watch for regulator follow-through, court filings, compliance deadlines, and company policy changes.",
    topic: "AI policy",
  },
  safety: {
    why: "Safety and evaluation updates influence release timing, trust, procurement, and regulatory scrutiny.",
    watch: "Watch for third-party evaluations, incident reports, and whether safeguards affect product availability.",
    topic: "AI safety",
  },
  funding: {
    why: "Capital allocation shows which AI infrastructure, application, and lab bets investors expect to compound.",
    watch: "Watch for hiring, compute purchases, customer traction, and whether valuation narratives match shipped progress.",
    topic: "AI funding",
  },
  companies: {
    why: "Company moves can reshape model access, platform strategy, distribution, and the AI vendor landscape.",
    watch: "Watch for customer impact, partner changes, hiring, pricing, and follow-up product announcements.",
    topic: "AI company moves",
  },
  chips: {
    why: "AI compute supply affects training capacity, inference cost, enterprise deployment, and who can ship frontier systems.",
    watch: "Watch for availability, cloud support, benchmark claims, and production timelines.",
    topic: "AI chips",
  },
  infrastructure: {
    why: "Infrastructure changes determine how cheaply and reliably AI systems can be trained, served, monitored, and scaled.",
    watch: "Watch for latency, cost, developer adoption, and integration into major AI platforms.",
    topic: "AI infrastructure",
  },
  "open-source": {
    why: "Open-source AI releases can widen access, accelerate experimentation, and pressure closed model providers.",
    watch: "Watch for license terms, safety constraints, benchmark validation, and community fine-tunes.",
    topic: "open-source AI",
  },
};

function uniq(values: Array<string | undefined>) {
  return Array.from(new Set(values.filter(Boolean) as string[]));
}

function sentence(value: string | undefined, fallback: string) {
  const trimmed = value?.trim();
  if (!trimmed) return fallback;
  return trimmed.endsWith(".") || trimmed.endsWith("!") || trimmed.endsWith("?") ? trimmed : `${trimmed}.`;
}

function getCategoryContext(article: AiNewsArticle) {
  return CATEGORY_CONTEXT[article.category] || CATEGORY_CONTEXT.companies;
}

function getPrimaryEntity(article: AiNewsArticle) {
  return article.company || article.modelName || article.relatedCompanies?.[0] || article.relatedModels?.[0] || article.sourceName;
}

export function getRelatedTopics(article: AiNewsArticle) {
  const context = getCategoryContext(article);
  return uniq([
    context.topic,
    article.category.replace("-", " "),
    ...(article.signalTags || []).slice(0, 4),
  ]).slice(0, 6);
}

export function buildArticleIntelligence(article: AiNewsArticle): ArticleIntelligence {
  const context = getCategoryContext(article);
  const entity = getPrimaryEntity(article);
  const summary = article.dek || article.summary || article.title;

  const weakWhyPatterns = ["important development", "signifies a strategic move", "impacts the broader ai ecosystem", "general ai industry update"];
  const whyFromData = article.whyItMatters?.find((point) => {
    const normalized = point.toLowerCase();
    return point && !weakWhyPatterns.some((pattern) => normalized.includes(pattern));
  });
  const whyItMatters = sentence(
    whyFromData,
    `${entity} is tied to ${context.topic}; ${context.why.charAt(0).toLowerCase()}${context.why.slice(1)}`,
  );

  const whatChanged = sentence(
    summary,
    `${article.sourceName} published a ${context.topic} signal with ${Math.round(article.signalScore)} Signal Score and ${Math.round(article.confidenceScore)}% source confidence`,
  );

  const whoIsAffected = uniq([
    article.company,
    ...article.relatedCompanies,
    ...article.relatedModels,
    article.category === "tools" ? "AI developers" : undefined,
    article.category === "policy" || article.category === "safety" ? "AI governance teams" : undefined,
    article.category === "funding" ? "AI investors" : undefined,
    article.category === "chips" || article.category === "infrastructure" ? "AI infrastructure teams" : undefined,
    "AI product teams",
  ]).slice(0, 6);

  const whatToWatchNext = uniq([
    context.watch,
    article.verificationStatus === "developing" || article.verificationStatus === "single-source"
      ? "Look for corroboration from an official source or a second reliable report."
      : undefined,
    article.sourceCount <= 1 ? "Watch whether additional sources confirm the same claim." : undefined,
    article.modelName ? `Track follow-up availability and benchmarks for ${article.modelName}.` : undefined,
  ]).slice(0, 4);

  const stillDeveloping = uniq([
    article.verificationStatus === "developing" ? "The claim is plausible but still developing." : undefined,
    article.verificationStatus === "single-source" ? "This is currently a single-source signal." : undefined,
    article.confidenceScore < 75 ? "Source confidence is below the high-confidence threshold." : undefined,
    article.isSpeculative ? "The language or source context includes speculative signals." : undefined,
  ]);

  return {
    whyItMatters,
    whatChanged: `What changed: ${whatChanged}`,
    whoIsAffected,
    whatToWatchNext,
    stillDeveloping,
    relatedTopics: getRelatedTopics(article),
  };
}

export function buildDailyBriefing(articles: AiNewsArticle[], limit = 5): DailyBriefItem[] {
  const selected = [...articles]
    .filter((article) => article.sourceUrl || article.url)
    .sort((a, b) => {
      const statusBoost = (article: AiNewsArticle) =>
        article.verificationStatus === "verified" ? 18 : article.verificationStatus === "corroborated" ? 12 : 0;
      
      const now = Date.now();
      const hoursSinceA = Math.max(0, (now - new Date(a.publishedAt).getTime()) / (1000 * 60 * 60));
      const hoursSinceB = Math.max(0, (now - new Date(b.publishedAt).getTime()) / (1000 * 60 * 60));
      
      // Decay penalty: lose 1.5 points per hour old, capped at -80 points
      const recencyPenaltyA = Math.min(hoursSinceA * 1.5, 80);
      const recencyPenaltyB = Math.min(hoursSinceB * 1.5, 80);

      const scoreA = a.signalScore * 1.4 + a.confidenceScore + (a.aiRelevanceScore || 0) * 0.4 + statusBoost(a) - recencyPenaltyA;
      const scoreB = b.signalScore * 1.4 + b.confidenceScore + (b.aiRelevanceScore || 0) * 0.4 + statusBoost(b) - recencyPenaltyB;
      
      return scoreB - scoreA;
    })
    .slice(0, limit);

  return selected.map((article, index) => {
    const intelligence = buildArticleIntelligence(article);

    return {
      id: `${article.id}:brief:${index + 1}`,
      articleId: article.id,
      rank: index + 1,
      title: article.title,
      summary: article.dek || article.summary || article.title,
      whyItMatters: intelligence.whyItMatters,
      whatChanged: intelligence.whatChanged,
      whoIsAffected: intelligence.whoIsAffected,
      whatToWatchNext: intelligence.whatToWatchNext,
      verificationStatus: article.verificationStatus || "single-source",
      signalScore: article.signalScore,
      sourceConfidence: article.confidenceScore,
      claimConfidence: article.verificationStatus === "verified" || article.verificationStatus === "corroborated" ? article.confidenceScore : undefined,
      sourceCount: article.sourceCount,
      primarySourceName: article.sourceName,
      primarySourceUrl: article.sourceUrl || article.url,
      relatedCompanies: article.relatedCompanies,
      relatedModels: article.relatedModels,
      relatedTopics: intelligence.relatedTopics,
      article,
    };
  });
}
