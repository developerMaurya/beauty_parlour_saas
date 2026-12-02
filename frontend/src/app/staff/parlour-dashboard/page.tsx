import type { Metadata } from 'next';
import { ParlourStaffDashboardClient } from '@/components/ParlourStaffDashboardClient';

export const metadata: Metadata = {
  title: 'Golden Beauty Parlour Staff Workspace',
  description: 'Parlour staff dashboard for salon appointments, clients, beauty products POS and academy students.',
};

export default function ParlourStaffDashboardPage() {
  return <ParlourStaffDashboardClient />;
}

