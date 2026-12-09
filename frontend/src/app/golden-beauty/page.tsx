import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { GoldenBeautyClient } from '@/components/GoldenBeautyClient';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Golden Beauty Parlour & Academy',
  description: 'Bridal HD makeup, airbrush luxury artistry, hair studio rituals, packages, offers, and cosmetology courses.',
};

export default async function GoldenBeautyPage() {
  const site = await ssrFetch<PlatformWebsiteData>('/public/website', {});
  return (
    <GoldenBeautyClient
      services={site?.services || []}
      packages={site?.packages || []}
      offers={site?.offers || []}
      courses={(site?.courses || []).filter((c) => c.vertical === 'PARLOUR' || !c.vertical)}
      media={[]}
    />
  );
}
