import type { Metadata } from 'next';
import { CustomerPortalClient } from '@/components/CustomerPortalClient';

export const metadata: Metadata = {
  title: 'Customer Portal',
  description: 'Manage your salon appointments, active bridal packages, loyalty points and invoices.',
};

export default function CustomerPage() {
  return <CustomerPortalClient />;
}

