import { MetadataRoute } from 'next';
import { siteMetadata } from '@/lib/seo/siteMetadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/latest',
    '/briefing',
    '/search',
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

  return [...routes];
}
