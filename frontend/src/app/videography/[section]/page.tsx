import { notFound } from 'next/navigation';
import { ssrFetch } from '@/lib/api';
import { VerticalSubPagesClient } from '@/components/VerticalSubPagesClient';

export const dynamic = 'force-dynamic';

const ALLOWED = ['packages', 'portfolio', 'book'];

export default async function VideographySectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!ALLOWED.includes(section)) notFound();

  const [overview, media] = await Promise.all([
    ssrFetch<any>('/public/videography/overview', {}),
    ssrFetch<any[]>('/events/media', []),
  ]);
  return (
    <VerticalSubPagesClient
      vertical="videography"
      section={section}
      data={{ overview, media: Array.isArray(media) ? media : [] }}
    />
  );
}
