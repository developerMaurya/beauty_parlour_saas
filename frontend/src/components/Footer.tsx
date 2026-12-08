'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone, Facebook, Youtube, Linkedin, Instagram } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();

  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  return (
    <footer className="desktop-web-only relative overflow-hidden border-t border-zinc-800 bg-[#09090B] text-white">
      <div className="kashi-container relative grid gap-8 py-9 md:grid-cols-12 md:items-start">
        <div className="md:col-span-3">
          <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
            <img
              src="/kashi-logo.png"
              alt="Kashi Service"
              className="h-10 w-auto rounded-lg bg-white p-1 object-contain"
            />
          </Link>
          <p className="mt-2.5 text-xs text-zinc-400 m-0">
            Four Dedicated Portals — Public, Customer, Student & Admin
          </p>
        </div>

        <div className="md:col-span-4">
          <h4 className="text-xs font-bold tracking-wide text-white m-0">Quick Links</h4>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-300">
            <Link href="/" className="text-zinc-300 hover:text-white no-underline">Home</Link>
            <span className="text-zinc-600">|</span>
            <Link href="/explore" className="text-zinc-300 hover:text-white no-underline">Services</Link>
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
          <h4 className="text-xs font-bold tracking-wide text-white m-0">Contact Us</h4>
          <ul className="mt-3 space-y-2 text-xs text-zinc-300 list-none p-0 m-0">
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-white shrink-0" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-white shrink-0" />
              <span>info@kashi-service.com</span>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-xs font-bold tracking-wide text-white m-0">Follow Us</h4>
          <div className="mt-3 flex items-center gap-2">
            {[
              { label: 'Facebook', icon: Facebook, href: '/contact' },
              { label: 'YouTube', icon: Youtube, href: '/contact' },
              { label: 'LinkedIn', icon: Linkedin, href: '/contact' },
              { label: 'Instagram', icon: Instagram, href: '/contact' },
            ].map((soc) => {
              const Icon = soc.icon;
              return (
                <Link
                  key={soc.label}
                  href={soc.href}
                  aria-label={soc.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-[#09090B]"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative border-t border-zinc-800 py-3.5">
        <div className="kashi-container flex flex-col gap-2 text-[11px] text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Kashi Service. All Rights Reserved.</span>
          <span>Monochrome Architectural Platform • Varanasi</span>
        </div>
      </div>
    </footer>
  );
}
