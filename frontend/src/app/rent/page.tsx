import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { RentWebsiteClient } from '@/components/VerticalShowcaseClients';
import type { RentalFloorRecord } from '@/types';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Commercial Floor & Office Rent',
  description: 'Lease flagship showroom halls, co-working IT suites, and automated electricity sub-meter spaces.',
};

export default async function RentPage() {
  const floors = await ssrFetch<RentalFloorRecord[]>('/rent/floors', []);
  return <RentWebsiteClient floors={floors} />;
}
