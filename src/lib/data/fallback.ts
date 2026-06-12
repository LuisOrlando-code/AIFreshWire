import { AiNewsArticle } from '../types/ai-news';
import { normalizeArticle } from '../normalize/normalizeArticle';

export async function getFallbackData(): Promise<AiNewsArticle[]> {
  const fallbacks = [
    {
      id: 'fallback-1',
      title: 'OpenAI Releases GPT-5.5 with Native Autonomous Agent Architecture',
      summary: 'GPT-5.5 introduces a new paradigm in LLMs, acting not just as a conversational agent but as an autonomous system manager out of the box.',
      url: 'https://openai.com/news',
      sourceName: 'OpenAI',
      sourceType: 'official' as const,
      publishedAt: new Date().toISOString(),
      rawProvider: 'fallback' as const
    },
    {
      id: 'fallback-2',
      title: 'DeepMind\'s Fable Model Sets New State-of-the-Art in Multi-Modal Reasoning',
      summary: 'Fable drastically outperforms existing models on complex visual-spatial reasoning tasks, signaling a massive leap for DeepMind.',
      url: 'https://deepmind.google/discover',
      sourceName: 'Google DeepMind',
      sourceType: 'official' as const,
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      rawProvider: 'fallback' as const
    },
    {
      id: 'fallback-3',
      title: 'Anthropic Unveils "Mythos" - A 5 Trillion Parameter Titan',
      summary: 'Anthropic officially announced Mythos, their next-generation frontier model, claiming unprecedented interpretability mechanisms at scale.',
      url: 'https://anthropic.com/news',
      sourceName: 'Anthropic Blog',
      sourceType: 'official' as const,
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      rawProvider: 'fallback' as const
    },
    {
      id: 'fallback-4',
      title: 'Codex 3.0 Integrates Directly into IDEs with Zero-Latency Execution',
      summary: 'The new iteration of Codex doesn\'t just write code; it executes, debugs, and deploys it autonomously within a sandboxed environment.',
      url: 'https://github.blog',
      sourceName: 'GitHub Blog',
      sourceType: 'official' as const,
      author: 'GitHub',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      rawProvider: 'fallback' as const
    },
    {
      id: 'fallback-5',
      title: 'Fable-Lite Leaked: Open-Weights Community Reacts',
      summary: 'A smaller variant of DeepMind\'s Fable model appeared on Hugging Face, sparking debates around open-source capabilities versus safety.',
      url: 'https://news.ycombinator.com',
      sourceName: 'Hacker News',
      sourceType: 'community' as const,
      publishedAt: new Date(Date.now() - 28800000).toISOString(),
      rawProvider: 'fallback' as const
    }
  ];

  return fallbacks.map(f => normalizeArticle(f));
}
