import { AiNewsCategory } from '../types/ai-news';

const KEYWORD_MAP: Record<AiNewsCategory, string[]> = {
  models: [
    'model release', 'model weights', 'model api', 'model card', 'model checkpoint',
    'gpt-4', 'gpt-5', 'claude', 'gemini', 'llama', 'mistral', 'deepseek', 'qwen',
    'fable 5', 'claude fable', 'mythos 5', 'claude mythos', 'mythos-class',
    'fine-tuning', 'fine-tune', 'inference engine', 'foundation model', 'open weights',
    'multimodal model', 'reasoning model', 'parameter count', 'context window',
  ],
  companies: ['openai', 'anthropic', 'google deepmind', 'meta ai', 'microsoft', 'xai', 'hugging face', 'nvidia'],
  research: ['arxiv', 'research paper', 'study', 'benchmark', 'state-of-the-art', 'sota', 'transformer architecture', 'diffusion model'],
  tools: [
    'sdk', 'developer framework', 'langchain', 'llamaindex', 'vllm', 'ai tool',
    'agent framework', 'rag pipeline', 'vector database', 'open-source ai tool',
    'developer platform', 'ai playground', 'inference api', 'ai library',
  ],
  policy: ['regulation', 'lawsuit', 'copyright', 'eu ai act', 'government', 'compliance', 'ban', 'executive order', 'export control', 'government directive', 'foreign access'],
  safety: ['safety', 'alignment', 'ethics', 'bias', 'jailbreak', 'red teaming', 'guardrail', 'guardrails', 'harm'],
  funding: ['raise', 'funding', 'series a', 'series b', 'seed', 'valuation', 'acquired', 'investment', 'venture capital'],
  infrastructure: ['datacenter', 'compute cluster', 'cooling', 'energy', 'power consumption', 'training cluster'],
  chips: ['gpu', 'h100', 'b200', 'tpu', 'npu', 'silicon', 'nvidia chip', 'amd', 'tsmc', 'wafer'],
  'open-source': ['open source model', 'open-weights', 'apache 2.0', 'mit license'],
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
