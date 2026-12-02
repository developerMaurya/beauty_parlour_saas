import type { Metadata } from 'next';
import { StudentPortalClient } from '@/components/StudentPortalClient';

export const metadata: Metadata = {
  title: 'Student & Intern Portal',
  description: 'Access academy syllabus, live courses, payments and digital certificates.',
};

export default function StudentPage() {
  return <StudentPortalClient />;
}

