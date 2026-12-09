'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Phone, Facebook, Youtube, Linkedin, Instagram } from 'lucide-react';
import { KASHI_HQ } from '@/lib/format';
import { getVerticalTheme } from '@/lib/verticalThemes';

export function Footer() {
  const pathname = usePathname();
  const theme = getVerticalTheme(pathname);
  const isVertical = theme.id !== 'kashi';

  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/customer') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  return (
    <footer
      className="desktop-web-only relative overflow-hidden border-t text-white transition-colors"
      style={{ background: theme.headerBgHex, borderColor: 'rgba(255,255,255,0.12)' }}
    >
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${theme.accentHex}, ${theme.accentSecondaryHex})` }} />
      <div className="kashi-container relative grid gap-8 py-9 md:grid-cols-12 md:items-start">
        <div className="md:col-span-3">
          <Link href={isVertical ? theme.basePath : '/'} className="inline-flex items-center gap-2.5 no-underline">
            <img
              src="/kashi-logo.png"
              alt="Kashi Service"
              className="h-10 w-auto rounded-lg bg-white p-1 object-contain"
            />
          </Link>
          <p className="mt-2.5 text-xs font-bold text-white m-0">{theme.brandName}</p>
          <p className="mt-1 text-[11px] text-zinc-400 m-0">{theme.tagline}</p>
        </div>

        <div className="md:col-span-4">
          <h4 className="text-xs font-bold tracking-wide text-white m-0">
            {isVertical ? `${theme.brandName} Pages` : 'Quick Links'}
          </h4>
          {isVertical && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-zinc-200">
              {theme.menuItems.map((m, idx) => (
                <span key={m.href} className="inline-flex items-center gap-2.5">
                  <Link href={m.href} className="text-zinc-200 hover:text-white no-underline">{m.label}</Link>
                  {idx < theme.menuItems.length - 1 && <span className="text-zinc-600">|</span>}
                </span>
              ))}
            </div>
          )}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-300">
            <Link href="/" className="text-zinc-300 hover:text-white no-underline">Kashi Hub</Link>
            <span className="text-zinc-600">|</span>
            <Link href="/explore" className="text-zinc-300 hover:text-white no-underline">All 9 Divisions</Link>
            <span className="text-zinc-600">|</span>
            <Link href="/about" className="text-zinc-300 hover:text-white no-underline">About</Link>
            <span className="text-zinc-600">|</span>
            <Link href="/contact" className="text-zinc-300 hover:text-white no-underline">Contact</Link>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-400">
            <Link href="/golden-beauty" className="text-zinc-400 hover:text-white no-underline">Beauty Parlour</Link>
            <span>•</span>
            <Link href="/events" className="text-zinc-400 hover:text-white no-underline">Jay Gurudev Events</Link>
            <span>•</span>
            <Link href="/plotting" className="text-zinc-400 hover:text-white no-underline">Plotting</Link>
            <span>•</span>
            <Link href="/rent" className="text-zinc-400 hover:text-white no-underline">Rent</Link>
            <span>•</span>
            <Link href="/software" className="text-zinc-400 hover:text-white no-underline">Software</Link>
            <span>•</span>
            <Link href="/electronics" className="text-zinc-400 hover:text-white no-underline">Electronics</Link>
            <span>•</span>
            <Link href="/construction" className="text-zinc-400 hover:text-white no-underline">Construction</Link>
            <span>•</span>
            <Link href="/videography" className="text-zinc-400 hover:text-white no-underline">Videography</Link>
            <span>•</span>
            <Link href="/car-booking" className="text-zinc-400 hover:text-white no-underline">Car Fleet</Link>
          </div>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-xs font-bold tracking-wide text-white m-0">Head Office</h4>
          <ul className="mt-3 space-y-2 text-xs text-zinc-300 list-none p-0 m-0">
            <li className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-white shrink-0" />
              <span>{KASHI_HQ.shortAddress}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-white shrink-0" />
              <a href={KASHI_HQ.telHref} className="text-zinc-300 hover:text-white no-underline">{KASHI_HQ.phoneDisplay}</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-white shrink-0" />
              <a href={`mailto:${KASHI_HQ.email}`} className="text-zinc-300 hover:text-white no-underline">{KASHI_HQ.email}</a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-xs font-bold tracking-wide text-white m-0">Follow Kashi Service</h4>
          <div className="mt-3 flex items-center gap-2">
            {[
              { label: 'Facebook — Kashi Service', icon: Facebook, href: KASHI_HQ.socials.facebook },
              { label: 'YouTube — Kashi Service Blogs', icon: Youtube, href: KASHI_HQ.socials.youtube },
              { label: 'LinkedIn — Kashi Service', icon: Linkedin, href: KASHI_HQ.socials.linkedin },
              { label: 'Instagram — Kashi Service', icon: Instagram, href: KASHI_HQ.socials.instagram },
            ].map((soc) => {
              const Icon = soc.icon;
              return (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={soc.label}
                  aria-label={soc.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-[#09090B]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
          <a
            href={KASHI_HQ.socials.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-[11px] font-bold text-zinc-400 hover:text-white no-underline"
          >
            YouTube: {KASHI_HQ.socials.youtubeLabel} ↗
          </a>
        </div>
      </div>

      <div className="relative border-t border-zinc-800 py-3.5">
        <div className="kashi-container flex flex-col gap-2 text-[11px] text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Kashi Service ({KASHI_HQ.legacyLabel}) • Founder: {KASHI_HQ.founderName}</span>
          <span>Head Office: {KASHI_HQ.shortAddress} • {KASHI_HQ.email}</span>
        </div>
      </div>
    </footer>
  );
}
