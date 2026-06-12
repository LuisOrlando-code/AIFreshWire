import { AiNewsArticle, StoryCluster } from '../types/ai-news';

function generateNormalizedKey(title: string, company?: string): string {
  // Simple NLP-lite normalization: extract key nouns/verbs, ignore stop words.
  // For MVP, we'll just lowercase, remove punctuation, and use company + key terms.
  const cleanTitle = title.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const words = cleanTitle.split(' ').filter(w => w.length > 3);
  
  if (company) {
    return `${company.toLowerCase()}-${words.slice(0, 3).join('-')}`;
  }
  return words.slice(0, 4).join('-');
}

export function clusterStories(articles: AiNewsArticle[]): StoryCluster[] {
  const clustersMap = new Map<string, StoryCluster>();

  // Sort articles by signal score descending so the primary article is always the strongest
  const sortedArticles = [...articles].sort((a, b) => b.signalScore - a.signalScore);

  for (const article of sortedArticles) {
    const key = generateNormalizedKey(article.title, article.company);
    
    if (clustersMap.has(key)) {
      const existing = clustersMap.get(key)!;
      existing.sourceCount += 1;
      // Boost confidence score for corroboration
      existing.confidenceScore = Math.min(100, existing.confidenceScore + 10);
      
      // Update last seen
      if (new Date(article.publishedAt) > new Date(existing.lastSeenAt)) {
        existing.lastSeenAt = article.publishedAt;
      }
      
      if (!existing.relatedArticles) existing.relatedArticles = [];
      existing.relatedArticles.push(article);
      
    } else {
      const slug = `${key}-${Date.now().toString().slice(-6)}`;
      clustersMap.set(key, {
        id: crypto.randomUUID ? crypto.randomUUID() : slug, // Fallback if crypto not available
        clusterSlug: slug,
        primaryArticleId: article.id,
        clusterTitle: article.title,
        normalizedKey: key,
        category: article.category,
        company: article.company,
        modelName: article.modelName,
        sourceCount: 1,
        highestSignalScore: article.signalScore,
        confidenceScore: article.confidenceScore,
        lastSeenAt: article.publishedAt,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        primaryArticle: article,
        relatedArticles: []
      });
    }
  }

  return Array.from(clustersMap.values()).sort((a, b) => b.highestSignalScore - a.highestSignalScore);
}
