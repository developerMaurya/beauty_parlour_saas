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
        heroGradient: 'linear-gradient(135deg, #4c0519 0%, #831843 60%, #9d174d 100%)',
        allowGoogle: true,
        tabs: [
          {
            id: 'parlour-staff',
            shortLabel: 'Beauty Parlour Staff',
            label: 'Golden Beauty Parlour Desk',
            verticalCode: 'BEAUTY',
            badge: 'Golden Beauty',
            description:
              'Manage daily client appointments, service desk, salon products, attendance, leave requests, and beauty academy students.',
            demoEmail: 'priya@blossomsalon.com',
            accentGradient: 'linear-gradient(135deg, #500724 0%, #831843 60%, #be185d 100%)',
            redirectTo: '/staff/parlour-dashboard',
            highlights: [
              'Assigned salon & bridal appointments checklist',
              'Parlour services, retail products & beauty students',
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
              'Track daily shift check-in/out, sprint tasks, training & tech interns ("kya padhana hai"), leave, salary, and birthdays.',
            demoEmail: 'aman@rbsoftware.in',
            accentGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0369a1 100%)',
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

