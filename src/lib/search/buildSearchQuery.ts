/**
 * Converts a raw user search query into a sanitized lexical query.
 * The database RPC applies prefix tsquery matching from this raw text.
 */
export function buildSearchQuery(rawQuery: string): string {
  // Sanitize: trim, max length 80, replace everything that is not alphanumeric with space
  let sanitized = rawQuery.trim().substring(0, 80);
  
  // Replace anything that is not a word character or whitespace with space
  sanitized = sanitized.replace(/[^\w\s]/gi, ' ');

  const terms = sanitized.split(/\s+/).filter(Boolean);
  
  if (terms.length === 0) return '';

  return terms.join(' ');
}
