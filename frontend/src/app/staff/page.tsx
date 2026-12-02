'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';

export default function StaffRedirectPage() {
  const router = useRouter();
  const { user, ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace('/staff/login');
      return;
    }
    const target = resolvePortalHome(user);
    router.replace(target.startsWith('/staff/') ? target : '/staff/parlour-dashboard');
  }, [ready, user, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center text-sm font-bold text-slate-500">
      Routing to your role workspace...
    </div>
  );
}

