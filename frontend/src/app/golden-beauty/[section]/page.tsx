import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED = ['services', 'packages', 'academy', 'gallery'];

export default async function GoldenBeautySectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [site, queue] = await Promise.all([
    ssrFetch<PlatformWebsiteData>('/public/website', {}),
    section === 'gallery' ? ssrFetch<any[]>('/public/live-queue', []) : Promise.resolve([]),
  ]);

  return (
    <VerticalSubPagesClient
      vertical="golden-beauty"
      section={section}
      data={{
        services: site?.services || [],
        packages: site?.packages || [],
        offers: site?.offers || [],
        courses: (site?.courses || []).filter((c: any) => c.vertical === 'PARLOUR' || !c.vertical),
        media: [],
        queue: Array.isArray(queue) ? queue : [],
      }}
    />
  );
}
