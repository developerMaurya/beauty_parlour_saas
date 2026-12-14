import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Portal Redirect',
  description: 'The standalone SuperAdmin dashboard is no longer available.',
};

export default function SuperAdminLoginPage() {
  redirect('/admin/login');
}

