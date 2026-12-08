import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const revalidate = 60;

const ALLOWED = ['fleet', 'convoy', 'book'];

export default async function CarBookingSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const overview = await ssrFetch<any>('/public/car-booking/overview', {});
  return <VerticalSubPagesClient vertical="car-booking" section={section} data={{ overview }} />;
}
