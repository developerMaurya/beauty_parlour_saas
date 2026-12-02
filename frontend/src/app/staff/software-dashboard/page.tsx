import type { Metadata } from 'next';
import { SoftwareStaffDashboardClient } from '@/components/SoftwareStaffDashboardClient';

export const metadata: Metadata = {
  title: 'RB Software Staff Workspace',
  description: 'Software engineer workspace with Sprint PR tasks, Training & Tech Interns, Attendance & Payslips.',
};

export default function SoftwareStaffDashboardPage() {
  return <SoftwareStaffDashboardClient />;
}

