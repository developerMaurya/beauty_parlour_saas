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
        allowRegister: false,
        prefillCredentials: true,
        autoLoginOnDemoFill: true,
        singleDemo: {
          label: 'Seeded Owner Admin (DB Autofill)',
          email: 'admin@gmail.com',
          password: 'admin@123',
          redirectTo: '/admin',
          highlights: [
            'Autofilled seeded DB admin: admin@gmail.com / admin@123',
            'Full access across all 5 Kashi verticals + Dynamic Companies',
            'Staff, student, parlour POS, inventory, bills & analytics',
          ],
        },
      }}
    />
  );
}

