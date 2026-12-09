import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { PlatformHubClient } from '@/components/PlatformHubClient';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kashi Service Ecosystem — Our Businesses & Partner Companies',
  description:
    'Visit Golden Beauty Parlour, Jay Gurudev Events, Real Estate Plotting, Office Rent, RB Software Hub & Verified Partner Services.',
};

export default async function PlatformHubPage() {
  const site = await ssrFetch<PlatformWebsiteData>('/public/website', {});
  const servicesCount = site?.services?.length ?? 5;
  const packagesCount = site?.packages?.length ?? 3;
  const otherCompanies = site?.otherCompanies || [];

  return (
    <PlatformHubClient
      servicesCount={servicesCount}
      packagesCount={packagesCount}
      otherCompanies={otherCompanies}
    />
  );
}
