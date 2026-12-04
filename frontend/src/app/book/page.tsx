import type { Metadata } from 'next';
import { ssrFetch } from '@/lib/api';
import { BookingClient } from '@/components/BookingClient';
import type { PlatformWebsiteData } from '@/types';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Book Appointment & Live Token',
  description: 'Reserve in-salon or home bridal appointments with instant live token generation and promo coupons.',
};

export default async function BookPage() {
  const site = await ssrFetch<PlatformWebsiteData>('/public/website', {});

  return (
    <div className="kashi-container py-10">
      <div className="mx-auto mb-6 max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[#15803D]">
          Instant Online Reservation
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#14532D]">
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

