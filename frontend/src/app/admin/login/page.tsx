import type { Metadata } from 'next';
import { PortalLoginShell } from '@/components/PortalLoginShell';

export const metadata: Metadata = {
  title: 'Admin Login — Kashi Service Command Center',
  description: 'Owner and business administrator sign-in across all 5 Kashi Service verticals.',
};

export default function AdminLoginPage() {
  return (
    <PortalLoginShell
      config={{
        portal: 'admin',
        portalBadge: 'Owner & Admin Portal',
        title: 'Kashi Service Command Center',
        subtitle:
          'Manage Golden Beauty Parlour, Jay Gurudev Events, Real Estate Plotting, Office Rent, and RB Software from one unified executive workspace.',
        heroGradient: 'linear-gradient(135deg, #09090B 0%, #09090B 62%, #09090B 100%)',
        allowGoogle: true,
        autoLoginOnDemoFill: true,
        singleDemo: {
          label: 'Seeded Owner Admin',
          email: 'admin@blossomsalon.com',
          redirectTo: '/admin',
          highlights: [
            'Full access across all 5 Kashi business verticals',
            'Staff, student & appointment CRUD with RBAC control',
            'Live billing, invoices, payroll & branch analytics',
          ],
        },
      }}
    />
  );
}

