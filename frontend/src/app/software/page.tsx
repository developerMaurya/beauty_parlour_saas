import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { SoftwareWebsiteClient } from '@/components/VerticalShowcaseClients';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'RB Software & Tech Solutions | Next.js, NestJS SaaS & Apps',
  description: 'Custom enterprise SaaS development, mobile apps, and PostgreSQL cloud engineering.',
};

export default async function SoftwarePage() {
  const overview = await ssrFetch<{
    projects?: Array<{
      id: string;
      name: string;
      categoryName: string;
      description: string;
      services: string[];
      features: string[];
      price: number;
      redirectUrl?: string;
      status: string;
    }>;
    services?: Array<{ id: string; name: string; priceRange: string; description: string }>;
  }>('/software/overview', {});

  return (
    <SoftwareWebsiteClient
      projects={overview?.projects || []}
      services={overview?.services || []}
    />
  );
}
