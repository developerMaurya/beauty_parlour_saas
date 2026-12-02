import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { BookingClient } from '@/components/BookingClient';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Book Appointment & Live Token',
  description: 'Reserve in-salon or home bridal appointments with instant live token generation and promo coupons.',
};

export default async function BookPage() {
  const site = await ssrFetch<PlatformWebsiteData>('/public/website', {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          Instant Online Reservation
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Book Salon Studio or Home Visit
        </h1>
      </div>
      <BookingClient
        branches={site?.branches || []}
        services={site?.services || []}
        packages={site?.packages || []}
        staff={site?.staff || []}
      />
    </div>
  );
}

