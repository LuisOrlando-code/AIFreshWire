import { FetchResult, RawNewsItem } from '../types/ai-news';

export async function fetchGithubNews(): Promise<FetchResult> {
  const result: FetchResult = {
    provider: 'github',
    fetchedAt: new Date().toISOString(),
    items: [],
  };

  try {
    const query = 'llm OR generative-ai OR ai-agent OR machine-learning OR stable-diffusion';
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=5`;
    
    const headers: HeadersInit = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'AIFreshWire-App'
    };

    if (process.env.GITHUB_TOKEN) {
      headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(url, { headers, cache: 'no-store' });

    if (!response.ok) {
      result.error = `GitHub fetch failed: ${response.statusText}`;
      return result;
    }

    const data = await response.json();
    
    const items: RawNewsItem[] = (data.items || []).map((repo: { id: number; full_name: string; description: string | null; html_url: string; updated_at: string; owner?: { login: string } }) => {
      return {
        id: `gh-${repo.id}`,
        title: `${repo.full_name} released an update`,
        summary: repo.description || 'Trending open-source AI repository.',
        url: repo.html_url,
        sourceName: 'GitHub',
        sourceDomain: 'github.com',
        author: repo.owner?.login,
        sourceType: 'developer',
        sourceUrl: repo.html_url,
        isPrimarySource: true,
        publishedAt: repo.updated_at,
        rawProvider: 'github'
      };
    });

    result.items = items;
    return result;
  } catch (error: unknown) {
    console.error('Error fetching GitHub:', error);
    result.error = (error instanceof Error ? error.message : String(error));
    return result;
  }
}
