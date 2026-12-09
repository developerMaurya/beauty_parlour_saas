import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { PlottingWebsiteClient } from '@/components/VerticalShowcaseClients';
import type { ColonyRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'KashiPlot Real Estate Colonies & Plots',
  description: 'Explore VDA-approved residential colonies, corner plots, road widths, and EMI plans.',
};

export default async function PlottingPage() {
  const colonies = await ssrFetch<ColonyRecord[]>('/plotting/colonies', []);
  return <PlottingWebsiteClient colonies={colonies} />;
}
