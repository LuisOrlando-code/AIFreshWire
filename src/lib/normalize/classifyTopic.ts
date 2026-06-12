import { AiNewsCategory } from '../types/ai-news';

const KEYWORD_MAP: Record<AiNewsCategory, string[]> = {
  models: ['gpt-4', 'gpt', 'claude', 'gemini', 'llama', 'mistral', 'deepseek', 'qwen', 'model release', 'parameter', 'weights'],
  companies: ['openai', 'anthropic', 'google deepmind', 'meta ai', 'microsoft', 'xai', 'hugging face', 'nvidia'],
  research: ['arxiv', 'paper', 'research', 'study', 'benchmark', 'state-of-the-art', 'sota', 'transformers', 'diffusion'],
  tools: ['github', 'repo', 'framework', 'library', 'langchain', 'llamaindex', 'vllm', 'sdk', 'api'],
  policy: ['regulation', 'lawsuit', 'copyright', 'eu ai act', 'government', 'compliance', 'ban'],
  safety: ['safety', 'alignment', 'ethics', 'bias', 'jailbreak', 'red teaming', 'guardrails'],
  funding: ['raise', 'funding', 'series a', 'series b', 'seed', 'valuation', 'acquired', 'investment', 'venture'],
  infrastructure: ['datacenter', 'compute', 'cluster', 'cooling', 'power', 'energy'],
  chips: ['gpu', 'h100', 'b200', 'tpu', 'npu', 'silicon', 'nvidia', 'amd', 'tsmc', 'wafer'],
  'open-source': ['open source', 'open-weights', 'apache 2.0', 'mit license', 'github release'],
  latest: [], // Fallback
};

/**
 * Classifies an article into an AiNewsCategory based on its title and summary.
 */
export function classifyTopic(title: string, summary: string = ''): AiNewsCategory {
  const content = `${title} ${summary}`.toLowerCase();
  
  let bestMatch: AiNewsCategory = 'latest';
  let maxScore = 0;

  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    let score = 0;
    for (const keyword of keywords) {
      if (content.includes(keyword)) {
        score += 1;
      }
    }
    
    if (score > maxScore) {
      maxScore = score;
      bestMatch = category as AiNewsCategory;
    }
  }

  return bestMatch;
}

export function detectCompany(title: string, summary: string = ''): string | undefined {
  const content = `${title} ${summary}`.toLowerCase();
  const companies = ['openai', 'anthropic', 'google', 'deepmind', 'meta', 'microsoft', 'xai', 'mistral', 'perplexity', 'nvidia', 'hugging face'];
  
  for (const company of companies) {
    if (content.includes(company)) return company;
  }
  return undefined;
}
