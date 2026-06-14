/**
 * A fast, regex-based utility to fetch the HTML from a source URL 
 * and extract the <meta property="og:image" content="..."> tag.
 */
export async function fetchOgImage(url: string): Promise<string | null> {
  if (!url) return null;
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'AIFreshWireBot/1.0 (+https://www.aifreshwire.com)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9',
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) return null;
    
    // We only need the first few KB typically, but to be safe we'll read up to 50KB 
    // where the <head> usually is. For simplicity, we get the text here.
    const html = await response.text();
    
    // Quick Regex to find og:image content
    // Looks for: <meta property="og:image" content="https://..."> 
    // or <meta name="twitter:image" content="...">
    const ogImageMatch = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i) || 
                         html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
                         
    if (ogImageMatch && ogImageMatch[1]) {
      // Sometimes URLs are relative. Ensure absolute.
      try {
        const absoluteUrl = new URL(ogImageMatch[1], url).toString();
        return absoluteUrl;
      } catch {
        return ogImageMatch[1];
      }
    }
    
    return null;
  } catch {
    // Silently fail on timeouts or network errors during metadata scraping
    return null;
  }
}
