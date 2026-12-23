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
  const [site, dynamicSites] = await Promise.all([
    ssrFetch<PlatformWebsiteData>('/public/website', {}),
    ssrFetch<any[]>('/sites', []),
  ]);
  const servicesCount = site?.services?.length ?? 5;
  const packagesCount = site?.packages?.length ?? 3;
  const mappedSites = (Array.isArray(dynamicSites) ? dynamicSites : [])
    .filter((s) => String(s?.status || '').toUpperCase() === 'ACTIVE')
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      companyName: s.businessName,
      name: s.businessName,
      category: 'Dynamic Website',
      description: s.homeContent || s.aboutContent || 'Visit our official website for details & inquiries.',
      linkUrl: `/sites/${s.slug}`,
      address: s.address || 'Nai Bazzar, Sarnath, Varanasi',
      state: 'UP',
      logoUrl: s.logoUrl || '',
      bannerUrl: s.heroImageUrl || '',
      photos: s.heroImageUrl ? [s.heroImageUrl] : [],
      showInDefaultServices: false,
    }));
  const otherCompanies = [...(site?.otherCompanies || []), ...mappedSites];

  return (
    <PlatformHubClient
      servicesCount={servicesCount}
      packagesCount={packagesCount}
      otherCompanies={otherCompanies}
    />
  );
}
