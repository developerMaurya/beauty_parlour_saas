import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/golden-beauty', '/events', '/plotting', '/rent', '/software', '/electronics', '/construction', '/videography', '/car-booking', '/book', '/live-queue'],
        disallow: ['/admin', '/student', '/customer', '/superadmin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

