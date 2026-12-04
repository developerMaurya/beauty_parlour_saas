import type { Metadata } from 'next';
import { PortalLoginShell } from '@/components/PortalLoginShell';

export const metadata: Metadata = {
  title: 'Student Login — Beauty Academy, RB Software Interns & Computer Training',
  description: 'Sign in to Golden Beauty Academy, RB Software Internship, or Kashi Computer Training LMS portal.',
};

export default function StudentLoginPage() {
  return (
    <PortalLoginShell
      config={{
        portal: 'student',
        portalBadge: 'Student & Training LMS',
        title: 'Academy, Intern & Computer Portal',
        subtitle:
          'Choose your learning track below to access batch schedules, syllabus modules, fee receipts, attendance, and certificates.',
        heroGradient: 'linear-gradient(135deg, #14532D 0%, #15803D 62%, #14532D 100%)',
        allowGoogle: true,
        tabs: [
          {
            id: 'parlour-student',
            shortLabel: 'Beauty Parlour',
            label: 'Golden Beauty Academy Portal',
            verticalCode: 'PARLOUR',
            badge: 'Beauty Academy',
            description:
              'Access bridal makeup & cosmetology curriculum, service practice quota limits, batch timings, and receipts.',
            demoEmail: 'neha.student@goldenbeauty.in',
            accentGradient: 'linear-gradient(135deg, #15803D 0%, #581c87 100%)',
            redirectTo: '/student',
            highlights: [
              'Bridal artistry, facial & hair practical quotas',
              'Live class deductions & kit product inventory',
              'Fee receipts & verified academy certificates',
            ],
          },
          {
            id: 'software-intern',
            shortLabel: 'Software Intern',
            label: 'RB Software Tech Internships',
            verticalCode: 'SOFTWARE',
            badge: 'Tech Internship',
            description:
              'Track Full-Stack / Cloud / Mobile sprint assignments, code mentor feedback, GitHub repos, and evaluations.',
            demoEmail: 'aarav.intern@rbsoftware.in',
            accentGradient: 'linear-gradient(135deg, #14532D 0%, #3730a3 100%)',
            redirectTo: '/student',
            highlights: [
              'Next.js / NestJS / PostgreSQL project milestones',
              'Mentor code reviews & sprint progress tracking',
              'Attendance, stipend & completion certificate',
            ],
          },
          {
            id: 'computer-student',
            shortLabel: 'Computer Course',
            label: 'Kashi Computer Training Center',
            verticalCode: 'COMPUTER',
            badge: 'CCC • Tally • ADCA',
            description:
              'Learn CCC, MS Office Automation, Tally Prime with GST, E-Invoicing, and ADCA diploma courses with lab practice.',
            demoEmail: 'rohan.computer@kashiservice.in',
            accentGradient: 'linear-gradient(135deg, #15803D 0%, #14532D 100%)',
            redirectTo: '/student',
            highlights: [
              'CCC, MS Word, Excel Pivot & PowerPoint labs',
              'Tally Prime GST filing & commercial billing',
              'ADCA certification, exams & lab attendance',
            ],
          },
        ],
      }}
    />
  );
}

