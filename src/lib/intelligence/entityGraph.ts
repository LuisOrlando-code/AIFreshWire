import { AiNewsArticle } from "@/lib/types/ai-news";
import { getRelatedTopics, buildArticleIntelligence } from "./dailyBriefing";

export type EntityKind = "company" | "model" | "topic";

export type EntityDefinition = {
  slug: string;
  name: string;
  kind: EntityKind;
  aliases: string[];
  summary: string;
  watchNext: string[];
};

export const ENTITY_DEFINITIONS: EntityDefinition[] = [
  { slug: "openai", name: "OpenAI", kind: "company", aliases: ["openai", "chatgpt", "gpt", "sora"], summary: "OpenAI coverage across model releases, platform moves, policy signals, and developer access.", watchNext: ["Model release cadence", "Enterprise deployment", "Policy and safety disclosures"] },
  { slug: "anthropic", name: "Anthropic", kind: "company", aliases: ["anthropic", "claude"], summary: "Anthropic coverage across Claude releases, safety positioning, partnerships, and enterprise AI deployment.", watchNext: ["Claude model updates", "Enterprise partnerships", "Safety and policy movement"] },
  { slug: "google-deepmind", name: "Google DeepMind", kind: "company", aliases: ["google deepmind", "deepmind", "gemini", "google ai"], summary: "Google DeepMind coverage across Gemini, research releases, model infrastructure, and AI product integration.", watchNext: ["Gemini updates", "Research-to-product movement", "Cloud and Android integration"] },
  { slug: "nvidia", name: "Nvidia", kind: "company", aliases: ["nvidia", "blackwell", "cuda", "gpu"], summary: "Nvidia coverage across AI chips, developer infrastructure, inference performance, and enterprise agent workloads.", watchNext: ["Blackwell availability", "Inference economics", "Developer platform traction"] },
  { slug: "mistral", name: "Mistral", kind: "company", aliases: ["mistral", "mixtral"], summary: "Mistral coverage across open models, frontier model releases, funding, and European AI infrastructure.", watchNext: ["Model availability", "Open-weight strategy", "Enterprise adoption"] },
  { slug: "perplexity", name: "Perplexity", kind: "company", aliases: ["perplexity"], summary: "Perplexity coverage across AI search, publishing conflicts, product launches, and distribution strategy.", watchNext: ["Search product expansion", "Publisher/legal response", "Revenue model signals"] },
  { slug: "claude", name: "Claude", kind: "model", aliases: ["claude", "anthropic"], summary: "Claude model coverage across capability changes, availability, safety posture, and enterprise deployments.", watchNext: ["New Claude releases", "API behavior", "Regulated industry adoption"] },
  { slug: "gpt", name: "GPT", kind: "model", aliases: ["gpt", "chatgpt", "openai"], summary: "GPT coverage across OpenAI model releases, ChatGPT features, API changes, and benchmark movement.", watchNext: ["Model release timing", "API pricing", "Benchmark validation"] },
  { slug: "gemini", name: "Gemini", kind: "model", aliases: ["gemini", "google deepmind", "google ai"], summary: "Gemini coverage across Google model releases, research, product integration, and developer APIs.", watchNext: ["Workspace/Android integration", "Model benchmarks", "Developer availability"] },
  { slug: "llama", name: "Llama", kind: "model", aliases: ["llama", "meta ai"], summary: "Llama coverage across Meta AI releases, open-source model strategy, licensing, and community adoption.", watchNext: ["Open model releases", "License changes", "Fine-tune ecosystem"] },
  { slug: "grok", name: "Grok", kind: "model", aliases: ["grok", "xai"], summary: "Grok coverage across xAI model releases, distribution, benchmarks, and product integrations.", watchNext: ["xAI release cadence", "Benchmark claims", "Platform integration"] },
  { slug: "qwen", name: "Qwen", kind: "model", aliases: ["qwen", "alibaba"], summary: "Qwen coverage across open models, multilingual benchmarks, and developer ecosystem adoption.", watchNext: ["Open model releases", "Benchmark validation", "Regional adoption"] },
  { slug: "deepseek", name: "DeepSeek", kind: "model", aliases: ["deepseek"], summary: "DeepSeek coverage across model releases, inference efficiency, open-weight strategy, and research impact.", watchNext: ["Efficiency claims", "Community adoption", "Benchmark replication"] },
  { slug: "ai-agents", name: "AI Agents", kind: "topic", aliases: ["agent", "agentic", "ai agents", "autonomous agent"], summary: "Signals about AI systems that can plan, use tools, complete workflows, and operate across software environments.", watchNext: ["Enterprise agent deployment", "Benchmark quality", "Security and reliability constraints"] },
  { slug: "ai-policy", name: "AI Policy", kind: "topic", aliases: ["policy", "regulation", "government", "compliance"], summary: "Policy and regulatory movement affecting AI training, deployment, safety, transparency, and market access.", watchNext: ["Regulatory deadlines", "Company compliance changes", "Court and agency follow-through"] },
  { slug: "inference", name: "Inference", kind: "topic", aliases: ["inference", "serving", "latency", "tokens"], summary: "Signals about AI serving cost, latency, throughput, and the infrastructure needed to run models at scale.", watchNext: ["Cost per token", "Latency benchmarks", "Cloud and chip support"] },
  { slug: "ai-safety", name: "AI Safety", kind: "topic", aliases: ["safety", "alignment", "eval", "evaluation"], summary: "Signals about safety evaluations, alignment, safeguards, incidents, and governance around advanced AI systems.", watchNext: ["Independent evaluations", "Incident reporting", "Release policy changes"] },
  { slug: "ai-copyright", name: "AI Copyright", kind: "topic", aliases: ["copyright", "lawsuit", "training data", "licensing"], summary: "Legal signals around training data, model outputs, licensing, publishers, artists, and AI platform liability.", watchNext: ["Court filings", "Licensing deals", "Training data disclosures"] },
  { slug: "open-source-ai", name: "Open-Source AI", kind: "topic", aliases: ["open source", "open-source", "open weights", "hugging face"], summary: "Open-source and open-weight AI releases, community adoption, licensing, and safety constraints.", watchNext: ["License terms", "Benchmark replication", "Community fine-tunes"] },
  { slug: "ai-chips", name: "AI Chips", kind: "topic", aliases: ["chips", "gpu", "blackwell", "h100", "h200", "b200"], summary: "AI accelerator, GPU, and compute supply signals shaping training and inference economics.", watchNext: ["Supply availability", "Benchmark claims", "Cloud deployment"] },
];

export function getEntityDefinition(kind: EntityKind, slug: string) {
  return ENTITY_DEFINITIONS.find((entity) => entity.kind === kind && entity.slug === slug);
}

function matchesEntity(article: AiNewsArticle, entity: EntityDefinition) {
  const haystack = [
    article.title,
    article.dek,
    article.summary,
    article.company,
    article.modelName,
    article.sourceName,
    ...article.relatedCompanies,
    ...article.relatedModels,
    ...article.signalTags,
    ...getRelatedTopics(article),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return entity.aliases.some((alias) => haystack.includes(alias.toLowerCase()));
}

export function buildEntityPageData(entity: EntityDefinition, articles: AiNewsArticle[]) {
  const latestStories = articles.filter((article) => matchesEntity(article, entity)).slice(0, 24);
  const topStory = [...latestStories].sort((a, b) => b.signalScore + b.confidenceScore - (a.signalScore + a.confidenceScore))[0];
  const last24h = latestStories.filter((article) => Date.now() - new Date(article.publishedAt).getTime() <= 24 * 60 * 60 * 1000);
  const officialUpdates = latestStories.filter((article) => article.isOfficialSource || article.isPrimarySource);
  const related = ENTITY_DEFINITIONS
    .filter((candidate) => candidate.slug !== entity.slug)
    .filter((candidate) => latestStories.some((article) => matchesEntity(article, candidate)))
    .slice(0, 8);

  return {
    entity,
    latestStories,
    topStory,
    topStoryIntelligence: topStory ? buildArticleIntelligence(topStory) : null,
    signalTrend: {
      stories24h: last24h.length,
      officialUpdates: officialUpdates.length,
      averageSignal: latestStories.length
        ? Math.round(latestStories.reduce((sum, article) => sum + article.signalScore, 0) / latestStories.length)
        : 0,
    },
    related,
  };
}
