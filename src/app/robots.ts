import { MetadataRoute } from 'next';
import { siteMetadata } from '@/lib/seo/siteMetadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api'],
    },
    sitemap: `${siteMetadata.url}/sitemap.xml`,
  };
}
