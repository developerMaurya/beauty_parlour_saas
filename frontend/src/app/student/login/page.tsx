import type { Metadata } from 'next';
import { PortalLoginShell } from '@/components/PortalLoginShell';

export const metadata: Metadata = {
  title: 'Student Login — Beauty Academy & RB Software Interns',
  description: 'Sign in to Golden Beauty Academy or RB Software Industrial Training & Internship LMS portal.',
};

export default function StudentLoginPage() {
  return (
    <PortalLoginShell
      config={{
        portal: 'student',
        portalBadge: 'Student & Intern LMS',
        title: 'Academy & Internship Portal',
        subtitle:
          'Choose your learning track below to access batch schedules, syllabus modules, fee installments, attendance, and certificates.',
        heroGradient: 'linear-gradient(135deg, #312e81 0%, #4338ca 55%, #0284c7 100%)',
        allowGoogle: true,
        tabs: [
          {
            id: 'parlour-student',
            shortLabel: 'Beauty Academy Student',
            label: 'Golden Beauty Academy Portal',
            verticalCode: 'PARLOUR',
            badge: 'Beauty Academy',
            description:
              'Access bridal makeup & cosmetology curriculum, practical batch timings, attendance history, and fee receipts.',
            demoEmail: 'neha.student@goldenbeauty.in',
            accentGradient: 'linear-gradient(135deg, #581c87 0%, #9d174d 60%, #db2777 100%)',
            redirectTo: '/student',
            highlights: [
              'Bridal artistry & cosmetology syllabus tracker',
              'Live attendance logs & practical batch schedule',
              'Installments, receipts & certification status',
            ],
          },
          {
            id: 'software-intern',
            shortLabel: 'RB Software Intern',
            label: 'RB Software Tech Internships',
            verticalCode: 'SOFTWARE',
            badge: 'Tech Internship',
            description:
              'Track Full-Stack / Cloud / AI sprint assignments, code mentor feedback, attendance logs, and project evaluations.',
            demoEmail: 'aarav.intern@rbsoftware.in',
            accentGradient: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 60%, #0284c7 100%)',
            redirectTo: '/student',
            highlights: [
              'MERN / Next.js / NestJS curriculum & daily topics',
              'Assigned mentor updates & project milestone tracking',
              'Internship attendance, stipend & completion certificate',
            ],
          },
        ],
      }}
    />
  );
}

