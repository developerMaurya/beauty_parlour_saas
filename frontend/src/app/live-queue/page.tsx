import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { LiveQueueClient } from '@/components/LiveQueueClient';
import type { AppointmentRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Live Token Queue Display',
  description: 'Real-time TV waiting queue board for salon appointments.',
};

export default async function LiveQueuePage() {
  const res = await ssrFetch<{ queue?: AppointmentRecord[] } | AppointmentRecord[]>('/public/live-queue', []);
  const queue = Array.isArray(res) ? res : Array.isArray(res?.queue) ? res.queue : [];
  return <LiveQueueClient initialQueue={queue} />;
}
