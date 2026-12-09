import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED = ['projects', 'services', 'courses', 'quote'];

export default async function SoftwareSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [overview, site] = await Promise.all([
    ssrFetch<any>('/software/overview', {}),
    ssrFetch<PlatformWebsiteData>('/public/website', {}),
  ]);

  return (
    <VerticalSubPagesClient
      vertical="software"
      section={section}
      data={{ overview, courses: site?.courses || [] }}
    />
  );
}
