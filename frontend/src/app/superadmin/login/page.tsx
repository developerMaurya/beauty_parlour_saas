import type { Metadata } from 'next';
import { PortalLoginShell } from '@/components/PortalLoginShell';

export const metadata: Metadata = {
  title: 'SuperAdmin Login — Kashi Service Platform',
  description: 'Platform SuperAdmin sign-in for SaaS tenant and subscription control.',
};

export default function SuperAdminLoginPage() {
  return (
    <PortalLoginShell
      config={{
        portal: 'superadmin',
        portalBadge: 'Platform SaaS Control',
        title: 'SuperAdmin Governance',
        subtitle:
          'Root platform control plane for tenant provisioning, subscription plans, and global platform health.',
        heroGradient: 'linear-gradient(135deg, #09090b 0%, #1e293b 65%, #334155 100%)',
        allowGoogle: false,
        singleDemo: {
          label: 'Platform SuperAdmin',
          email: 'superadmin@kashiservice.in',
          redirectTo: '/superadmin',
          highlights: [
            'Tenant registry & branch status governance',
            'SaaS subscription plans & limit controls',
            'Platform security & audit visibility',
          ],
        },
      }}
    />
  );
}

