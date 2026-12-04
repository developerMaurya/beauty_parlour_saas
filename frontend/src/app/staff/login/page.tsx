import type { Metadata } from 'next';
import { PortalLoginShell } from '@/components/PortalLoginShell';

export const metadata: Metadata = {
  title: 'Staff Login — Golden Beauty Parlour & RB Software',
  description: 'Dedicated staff workspace sign-in for Golden Beauty Parlour specialists and RB Software engineers.',
};

export default function StaffLoginPage() {
  return (
    <PortalLoginShell
      config={{
        portal: 'staff',
        portalBadge: 'Staff Workspace',
        title: 'Employee & Specialist Portal',
        subtitle:
          'Dedicated sign-in exclusively for Golden Beauty Parlour specialists and RB Software & Tech Hub engineers.',
        heroGradient: 'linear-gradient(135deg, #14532D 0%, #15803D 62%, #14532D 100%)',
        allowGoogle: true,
        tabs: [
          {
            id: 'parlour-staff',
            shortLabel: 'Beauty Parlour Staff',
            label: 'Golden Beauty Parlour Desk',
            verticalCode: 'BEAUTY',
            badge: 'Golden Beauty',
            description:
              'Manage daily client appointments, beauty product retail sales & bills, student plan limits & live practical deductions.',
            demoEmail: 'priya@blossomsalon.com',
            accentGradient: 'linear-gradient(135deg, #15803D 0%, #581c87 100%)',
            redirectTo: '/staff/parlour-dashboard',
            highlights: [
              'Assigned salon & bridal appointments live floor queue',
              'Beauty product retail POS billing & student service limits',
              'Daily clock-in attendance, salary & leave portal',
            ],
          },
          {
            id: 'software-staff',
            shortLabel: 'RB Software Employee',
            label: 'RB Software Engineering Hub',
            verticalCode: 'SOFTWARE',
            badge: 'RB Software',
            description:
              'Track daily shift check-in/out, sprint tasks, software interns & computer training syllabus, leave, salary, and birthdays.',
            demoEmail: 'aman@rbsoftware.in',
            accentGradient: 'linear-gradient(135deg, #14532D 0%, #3730a3 100%)',
            redirectTo: '/staff/software-dashboard',
            highlights: [
              'Check-in / check-out attendance & monthly salary slips',
              'Training & internship students syllabus management',
              'Sprint board, PR workflow & team birthday alerts',
            ],
          },
        ],
      }}
    />
  );
}

