import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { SoftwareWebsiteClient } from '@/components/VerticalShowcaseClients';

import type { SoftwareProjectRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'RB Software & Tech Solutions | Next.js, NestJS SaaS & Apps',
  description: 'Custom enterprise SaaS development, billing software, Parlour SaaS, mobile apps, and cloud engineering.',
};

export default async function SoftwarePage() {
  const overview = await ssrFetch<{
    projects?: SoftwareProjectRecord[];
    services?: Array<{
      id: string;
      name: string;
      priceRange: string;
      description: string;
      imageUrl?: string;
      features?: string[];
      approxTime?: string;
      techStack?: string;
    }>;
  }>('/software/overview', {});

  return (
    <SoftwareWebsiteClient
      projects={overview?.projects || []}
      services={overview?.services || []}
    />
  );
}
