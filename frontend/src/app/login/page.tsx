import type { Metadata } from 'next';
import { LoginPortalClient } from '@/components/LoginPortalClient';

export const metadata: Metadata = {
  title: 'Customer Login',
  description: 'Sign in or create an account to manage your Kashi Service bookings and requests.',
};

export default function LoginPage() {
  return <LoginPortalClient />;
}

