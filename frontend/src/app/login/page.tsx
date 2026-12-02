import type { Metadata } from 'next';
import { LoginPortalClient } from '@/components/LoginPortalClient';

export const metadata: Metadata = {
  title: 'Portal Login',
  description: 'Sign in to Admin, Parlour Staff, RB Software Engineer, Student, Customer or SuperAdmin portals.',
};

export default function LoginPage() {
  return <LoginPortalClient />;
}

