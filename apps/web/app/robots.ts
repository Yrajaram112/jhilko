import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'https://jhilko.com.np';
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/partner/', '/api/'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
