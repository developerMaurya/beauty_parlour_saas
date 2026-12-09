import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['colonies', 'calculator', 'visit'];

export default async function PlottingSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const colonies = await ssrFetch<any[]>('/plotting/colonies', []);
  return (
    <VerticalSubPagesClient
      vertical="plotting"
      section={section}
      data={{ colonies: Array.isArray(colonies) ? colonies : [] }}
    />
  );
}
