import { MetadataRoute } from 'next';
import { siteMetadata } from '@/lib/seo/siteMetadata';
import { supabaseAdmin } from '@/lib/supabase/client';
import { ENTITY_DEFINITIONS } from '@/lib/intelligence/entityGraph';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static Routes
  const routes = [
    '',
    '/latest',
    '/analysis',
    '/briefing',
    '/newsletter',
    '/advertise',
    '/pro',
    '/intelligence-brief',
    '/submit-tool',
    '/disclosure',
  ].map((route) => ({
    url: `${siteMetadata.url}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // Dynamic News Routes
  const { data: newsArticles } = await supabaseAdmin
    .from('ai_articles')
    .select('slug, published_at')
    .order('published_at', { ascending: false })
    .limit(1000);

  const newsRoutes = (newsArticles || []).map((article: { slug: string; published_at: string }) => ({
    url: `${siteMetadata.url}/news/${article.slug}`,
    lastModified: article.published_at || new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Dynamic Analysis Routes (Published Drafts only)
  const { data: analysisArticles } = await supabaseAdmin
    .from('blog_drafts')
    .select('slug, updated_at')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })
    .limit(500);

  const analysisRoutes = (analysisArticles || []).map((article: { slug: string; updated_at: string | null }) => ({
    url: `${siteMetadata.url}/analysis/${article.slug}`,
    lastModified: article.updated_at || new Date().toISOString(),
    changeFrequency: 'monthly' as const,
    priority: 0.9, // Higher priority for editorial content
  }));

  // Dynamic Entity Routes
  const entityRoutes = ENTITY_DEFINITIONS.map(entity => {
    let basePath = 'companies';
    if (entity.kind === 'model') basePath = 'models';
    if (entity.kind === 'topic') basePath = 'topics';

    return {
      url: `${siteMetadata.url}/${basePath}/${entity.slug}`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    };
  });

  return [...routes, ...entityRoutes, ...newsRoutes, ...analysisRoutes];
}
