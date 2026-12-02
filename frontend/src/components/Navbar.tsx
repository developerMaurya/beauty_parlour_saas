'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogIn, User } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';

export function Navbar() {
  const pathname = usePathname();
  const { user, openCustomerAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hide global marketing navbar inside internal/portal login & dashboard routes
  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/staff') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/golden-beauty', label: 'Beauty Salon' },
    { href: '/events', label: 'Events & Decor' },
    { href: '/plotting', label: 'Plotting' },
    { href: '/rent', label: 'Office Rent' },
    { href: '/software', label: 'RB Software' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#ede5f0] bg-white/95 backdrop-blur-md">
      <div className="kashi-container flex items-center justify-between gap-3 py-2.5">
        {/* Official Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/kashi-logo.png"
            alt="Kashi Service Logo"
            className="h-9 sm:h-11 w-auto max-w-[148px] object-contain block"
          />
          <span className="hide-on-mobile rounded-full border border-[#e9d5ff] bg-[#fdf4ff] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3a034e]">
            Services Portal
          </span>
        </Link>

        {/* Centered Desktop Navigation (>= 1024px) */}
        <nav className="hide-on-tablet-down flex items-center gap-1">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-[13.5px] transition ${
                  isActive
                    ? 'border border-[#e9d5ff] bg-[#fdf4ff] font-bold text-[#3a034e]'
                    : 'font-semibold text-slate-600 hover:bg-slate-50 hover:text-[#3a034e]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Top Right: Book Slot + Home Page Customer Login Modal Pill + Mobile Drawer */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/book"
            className="hide-on-mobile rounded-full bg-gradient-to-r from-[#3a034e] via-[#831843] to-[#c9820f] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            Book Slot
          </Link>

          {user ? (
            <Link
              href={resolvePortalHome(user)}
              className="customer-header-chip inline-flex items-center gap-2 rounded-full border border-[#e9d5ff] bg-[#fdf4ff] py-1 pl-1 pr-3 text-xs font-bold text-[#3a034e]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#3a034e] to-[#be185d] text-white">
                <User size={14} />
              </span>
              <span className="customer-chip-text">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={openCustomerAuthModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e9d5ff] bg-[#fdf4ff] px-3.5 py-2 text-xs font-bold text-[#3a034e] transition hover:bg-[#fae8ff]"
            >
              <LogIn size={14} />
              <span>Customer Login</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            className="show-on-tablet-down-inline h-9 w-9 items-center justify-center rounded-xl border border-[#e9d5ff] bg-[#fdf4ff] text-[#3a034e]"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer (< 1024px) */}
      {mobileMenuOpen && (
        <div className="show-on-tablet-down flex-col gap-1.5 border-t border-[#ede5f0] bg-white px-4 py-3">
          {[...navLinks, { href: '/book', label: 'Book Appointment' }, { href: '/live-queue', label: 'Live Queue TV' }].map(
            (item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'border-transparent bg-gradient-to-r from-[#3a034e] to-[#831843] text-white'
                      : 'border-[#ede5f0] bg-[#fffdfa] text-slate-800'
                  }`}
                >
                  {item.label}
                </Link>
              );
            },
          )}
        </div>
      )}
    </header>
  );
}
