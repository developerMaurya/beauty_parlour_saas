import type { Metadata } from 'next';
import { CustomerPortalClient } from '@/components/CustomerPortalClient';

export const metadata: Metadata = {
  title: 'Customer Portal',
  description: 'Manage bookings, bills, service requests, support and your wishlist across every service.',
};

export default function CustomerPage() {
  return <CustomerPortalClient />;
}

