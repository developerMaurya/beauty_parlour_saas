import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['spaces', 'bijli-meter', 'apply'];

export default async function RentSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [floors, rentConfig] = await Promise.all([
    ssrFetch<any[]>('/rent/floors', []),
    ssrFetch<any>('/rent/config', { defaultRatePerUnit: 10, defaultFixedCharge: 250 }),
  ]);

  return (
    <VerticalSubPagesClient
      vertical="rent"
      section={section}
      data={{ floors: Array.isArray(floors) ? floors : [], rentConfig }}
    />
  );
}
