import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { RentWebsiteClient } from '@/components/VerticalShowcaseClients';
import type { RentalFloorRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Commercial Floor & Office Rent',
  description: 'Lease flagship showroom halls, co-working IT suites, and automated electricity sub-meter spaces.',
};

export default async function RentPage() {
  const [floors, rentConfig] = await Promise.all([
    ssrFetch<RentalFloorRecord[]>('/rent/floors', []),
    ssrFetch<any>('/rent/config', { defaultRatePerUnit: 10, defaultFixedCharge: 250, houseOwners: [] }),
  ]);
  return <RentWebsiteClient floors={floors} rentConfig={rentConfig} />;
}
