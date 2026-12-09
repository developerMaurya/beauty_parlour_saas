import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['packages', 'services', 'gallery', 'book'];

export default async function EventsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [catalog, media] = await Promise.all([
    ssrFetch<any[]>('/events/catalog', []),
    ssrFetch<any[]>('/events/media', []),
  ]);

  return (
    <VerticalSubPagesClient
      vertical="events"
      section={section}
      data={{ catalog: Array.isArray(catalog) ? catalog : [], media: Array.isArray(media) ? media : [] }}
    />
  );
}
