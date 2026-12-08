'use client';

import React from 'react';
import Link from 'next/link';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] p-6 text-[#09090B]">
      <div className="max-w-md w-full rounded-2xl border border-[#E6E0D5] bg-white p-6 text-center shadow-sm space-y-3">
        <div className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
          Admin Workspace Notice
        </div>
        <h2 className="text-lg font-black text-[#09090B] m-0">Unable to load dashboard view</h2>
        <p className="text-xs text-zinc-600 m-0">
          {error?.message || 'A network or session issue interrupted loading. Verify backend port 5000 is running and retry.'}
        </p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Retry Dashboard
          </button>
          <Link
            href="/admin/login"
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-[#09090B] no-underline"
          >
            Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
