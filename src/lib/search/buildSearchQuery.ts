/**
 * Converts a raw user search query into a Postgres tsquery string with prefix matching.
 * E.g., "open ai model" -> "open:* & ai:* & model:*"
 */
export function buildSearchQuery(rawQuery: string): string {
  // Sanitize: trim, max length 80, replace everything that is not alphanumeric with space
  let sanitized = rawQuery.trim().substring(0, 80);
  
  // Replace anything that is not a word character or whitespace with space
  sanitized = sanitized.replace(/[^\w\s]/gi, ' ');

  const terms = sanitized.split(/\s+/).filter(Boolean);
  
  if (terms.length === 0) return '';

  // Append :* to each term for prefix matching and join with &
  return terms.map(term => `${term}:*`).join(' & ');
}
