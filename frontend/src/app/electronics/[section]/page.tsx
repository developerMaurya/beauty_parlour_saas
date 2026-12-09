import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['products', 'repairs', 'solar'];

export default async function ElectronicsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const overview = await ssrFetch<any>('/public/electronics/overview', {});
  return <VerticalSubPagesClient vertical="electronics" section={section} data={{ overview }} />;
}
