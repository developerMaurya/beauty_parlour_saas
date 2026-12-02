import type { Metadata } from 'next';
import { SuperAdminClient } from '@/components/SuperAdminClient';

export const metadata: Metadata = {
  title: 'SaaS SuperAdmin Console',
  description: 'Manage multi-tenant organizations, subscription plans and cloud configuration.',
};

export default function SuperAdminPage() {
  return <SuperAdminClient />;
}

