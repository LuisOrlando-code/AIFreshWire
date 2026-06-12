// Semantic Search Stub - Phase 8B

/**
 * Semantic search implementation (pgvector + OpenAI embeddings).
 * Currently disabled for Phase 8A. Do not activate until Phase 8B.
 */
export async function semanticSearchArticles(query: string): Promise<Record<string, unknown>[]> {
  if (process.env.ENABLE_SEMANTIC_SEARCH !== 'true' || !query) {
    return [];
  }

  console.warn("Semantic search is currently a stub.");
  return [];
}
