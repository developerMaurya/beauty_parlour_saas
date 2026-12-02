import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Console',
  description: 'Multi-vertical owner administration console across Beauty Parlour, Events, Plotting, Rent and Software Hub.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}

