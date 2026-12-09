import type { Metadata } from 'next';
import Link from 'next/link';
import { ssrFetch } from '@/lib/api';
import { OtherCompanyWebsiteClient } from '@/components/OtherCompanyWebsiteClient';
import type { OtherCompanyRecord } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = await ssrFetch<OtherCompanyRecord | null>(`/public/other-companies/${slug}`, null);
  return {
    title: company ? `${company.companyName} — Kashi Service Partner` : 'Partner Service — Kashi Service',
    description: company?.description || 'Verified Kashi Service partner website.',
  };
}

export default async function OtherCompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = await ssrFetch<OtherCompanyRecord | null>(`/public/other-companies/${slug}`, null);

  if (!company) {
    return (
      <div className="kashi-container py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#09090B]">Company Page Not Found</h1>
        <p className="mt-2 text-sm text-zinc-600">
          This partner company listing may have been deactivated or moved.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-xl bg-[#09090B] px-5 py-2.5 text-xs font-bold text-white no-underline"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return <OtherCompanyWebsiteClient company={company} />;
}
