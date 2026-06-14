import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { siteMetadata } from '@/lib/seo/siteMetadata';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: 'Supabase configuration missing' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  // Fetch the top 20 most recent high-relevance articles (score >= 80)
  const { data: articles, error } = await supabase
    .from('ai_articles')
    .select('*')
    .gte('ai_relevance_score', 80)
    .order('published_at', { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 });
  }

  // Build the RSS XML string
  const rssItems = (articles || []).map((article) => {
    const title = article.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const link = `${siteMetadata.url}/news/${article.slug}`;
    
    // We use the Gemma-generated 'whyItMatters' as the description, or fallback to summary
    let descriptionText = '';
    if (article.why_it_matters && article.why_it_matters.length > 0) {
      descriptionText = article.why_it_matters[0];
    } else {
      descriptionText = article.summary || article.dek || 'New AI development tracked.';
    }

    const description = descriptionText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const pubDate = new Date(article.published_at).toUTCString();

    return `
    <item>
      <title>${title}</title>
      <link>${link}</link>
      <description>${description}</description>
      <pubDate>${pubDate}</pubDate>
      <guid>${link}</guid>
    </item>`;
  }).join('');

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteMetadata.name} - High Signal Intelligence</title>
    <link>${siteMetadata.url}</link>
    <description>The latest breaking AI news, research, and models.</description>
    <atom:link href="${siteMetadata.url}/api/rss" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
  </channel>
</rss>`;

  return new NextResponse(rssFeed, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=900, stale-while-revalidate',
    },
  });
}
