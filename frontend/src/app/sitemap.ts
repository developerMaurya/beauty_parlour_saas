import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const routes = [
    '',
    '/golden-beauty',
    '/events',
    '/plotting',
    '/rent',
    '/software',
    '/electronics',
    '/construction',
    '/videography',
    '/car-booking',
    '/book',
    '/live-queue',
    '/login',
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/live-queue' ? 'always' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}

