import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['packages', 'estimator', 'visit'];

export default async function ConstructionSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [overview, estimate] = await Promise.all([
    ssrFetch<any>('/public/construction/overview', {}),
    section === 'estimator' ? ssrFetch<any>('/public/construction/estimate?builtUpAreaSqFt=1500&floorsCount=2', {}) : Promise.resolve(null),
  ]);
  return <VerticalSubPagesClient vertical="construction" section={section} data={{ overview, estimate }} />;
}
