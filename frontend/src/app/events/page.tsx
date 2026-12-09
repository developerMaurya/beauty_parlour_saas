import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { EventsWebsiteClient } from '@/components/VerticalShowcaseClients';
import type { EventCatalogRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jay Gurudev Event Decoration & Combo Packages',
  description: 'Book grand royal wedding stages, Vedic crystal mandaps, Dolby JBL DJ & lighting setups.',
};

export default async function EventsPage() {
  const [catalog, media] = await Promise.all([
    ssrFetch<EventCatalogRecord[]>('/events/catalog', []),
    ssrFetch<any[]>('/events/media', []),
  ]);
  return <EventsWebsiteClient catalog={catalog} eventMedia={media} />;
}
