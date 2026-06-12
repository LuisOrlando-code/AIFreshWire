import { AiNewsArticle } from '../types/ai-news';

/**
 * Deduplicates a list of articles based on title similarity and URLs.
 * Merges sourceCounts and updates scores if duplicates are found.
 */
export function dedupeArticles(articles: AiNewsArticle[]): AiNewsArticle[] {
  const unique: AiNewsArticle[] = [];
  
  // Basic normalization for comparison
  const normalizeText = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const article of articles) {
    const normalizedTitle = normalizeText(article.title);
    
    const existingIndex = unique.findIndex(u => 
      normalizeText(u.title) === normalizedTitle || 
      (u.url === article.url && u.url !== '')
    );

    if (existingIndex >= 0) {
      // Merge
      const existing = unique[existingIndex];
      existing.sourceCount = (existing.sourceCount || 1) + 1;
      
      // Keep the most official source
      if (article.sourceType === 'official' && existing.sourceType !== 'official') {
        existing.sourceType = 'official';
        existing.sourceName = article.sourceName;
        existing.url = article.url;
      }
      
      // Bump confidence slightly for corroboration
      existing.confidenceScore = Math.min(100, existing.confidenceScore + 10);
      existing.signalScore = Math.min(100, existing.signalScore + 5);
      existing.impactScore = existing.signalScore; // sync legacy alias
      
    } else {
      unique.push(article);
    }
  }

  return unique.sort((a, b) => b.signalScore - a.signalScore);
}
