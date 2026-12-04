'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Scissors,
  Calendar,
  Tv,
  LayoutGrid,
  X,
  User,
  PartyPopper,
  Compass,
  Building2,
  Code2,
  Info,
  Phone,
  Mail,
  MapPin,
  Search,
  ChevronDown,
  Facebook,
  Youtube,
  Linkedin,
  Instagram,
  Sparkles,
  ArrowRight,
  Menu,
} from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';
import { MobileBottomNav, type MobileTabItem } from '@/components/shell/MobileBottomNav';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Kashi Service',
  '/explore': 'All Services',
  '/about': 'About Kashi',
  '/contact': 'Contact Desk',
  '/golden-beauty': 'Beauty Parlour',
  '/events': 'Jay Gurudev Events',
  '/plotting': 'KashiPlot Realty',
  '/rent': 'Rent Service',
  '/software': 'Software Service',
  '/book': 'Book Appointment',
  '/live-queue': 'Live Queue',
  '/login': 'Customer Sign In',
  '/customer': 'My Account',
};

// Strictly the 5 core services (Wellness & Spa removed per request)
const CORE_SERVICES = [
  { href: '/golden-beauty', label: 'Beauty Parlour', sub: 'Bridal Makeup, Hair & Skin Care', icon: Scissors },
  { href: '/events', label: 'Event Decoration', sub: 'Jay Gurudev Weddings & Stage', icon: PartyPopper },
  { href: '/plotting', label: 'Plotting & Lands', sub: 'VDA Approved Plots & Colonies', icon: Compass },
  { href: '/rent', label: 'Rent Service', sub: 'Offices, Showrooms & Halls', icon: Building2 },
  { href: '/software', label: 'Software Service', sub: 'Web, Apps & Business Solutions', icon: Code2 },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, openCustomerAuthModal } = useAuth();
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Internal workspaces render their own adaptive Mobile App / Web Desktop Shell
  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/staff') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  const isServiceSection =
    pathname === '/explore' ||
    ['/golden-beauty', '/events', '/plotting', '/rent', '/software'].includes(pathname || '');

  const mobileTabs: MobileTabItem[] = [
    { id: 'home', label: 'Home', icon: Home, href: '/', active: pathname === '/' },
    { id: 'book', label: 'Book', icon: Calendar, href: '/book', active: pathname === '/book', featured: true },
    { id: 'services', label: 'Services', icon: LayoutGrid, href: '/explore', active: isServiceSection },
    { id: 'contact', label: 'Contact', icon: Phone, href: '/contact', active: pathname === '/contact' },
    { id: 'menu', label: 'Menu', icon: Menu, onClick: () => setMobileMenuOpen(true), active: mobileMenuOpen },
  ];

  const currentScreenTitle = ROUTE_TITLES[pathname || '/'] || 'Kashi Service';

  function handleQuickSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim().toLowerCase();
    setSearchOpen(false);
    setSearchTerm('');
    if (!q) {
      router.push('/explore');
      return;
    }
    if (q.includes('salon') || q.includes('beauty') || q.includes('bridal') || q.includes('makeup')) {
      router.push('/golden-beauty');
    } else if (q.includes('event') || q.includes('wedding') || q.includes('decor')) {
      router.push('/events');
    } else if (q.includes('plot') || q.includes('land') || q.includes('colony')) {
      router.push('/plotting');
    } else if (q.includes('rent') || q.includes('office') || q.includes('hall')) {
      router.push('/rent');
    } else if (q.includes('soft') || q.includes('app') || q.includes('web')) {
      router.push('/software');
    } else if (q.startsWith('b-') || /^\d{6,12}$/.test(q)) {
      router.push(`/live-queue?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/explore');
    }
  }

  return (
    <>
      {/* Slim Luxury Emerald Utility Strip (Desktop >= 1024px) */}
      <div className="hide-on-tablet-down bg-[#064E3B] text-emerald-50/90 text-[11px] tracking-wide">
        <div className="kashi-container flex h-8 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1.5 text-emerald-50/90 hover:text-white no-underline transition"
            >
              <Phone size={11} className="text-emerald-300" />
              <span>+91 98765 43210</span>
            </a>
            <span className="text-emerald-700">|</span>
            <a
              href="mailto:info@kashi-service.com"
              className="inline-flex items-center gap-1.5 text-emerald-50/90 hover:text-white no-underline transition"
            >
              <Mail size={11} className="text-emerald-300" />
              <span>info@kashi-service.com</span>
            </a>
            <span className="text-emerald-700">|</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-50/90">
              <MapPin size={11} className="text-emerald-300" />
              <span>Varanasi, Uttar Pradesh</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-emerald-200/80 text-[10.5px]">Connect:</span>
            <div className="flex items-center gap-1">
              {[
                { label: 'Facebook', icon: Facebook, href: '/contact' },
                { label: 'YouTube', icon: Youtube, href: '/contact' },
                { label: 'LinkedIn', icon: Linkedin, href: '/contact' },
                { label: 'Instagram', icon: Instagram, href: '/contact' },
              ].map((soc) => {
                const SocIcon = soc.icon;
                return (
                  <Link
                    key={soc.label}
                    href={soc.href}
                    aria-label={soc.label}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-emerald-100 transition hover:bg-white hover:text-[#064E3B]"
                  >
                    <SocIcon size={10} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Crisp Executive White Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex h-14 sm:h-[68px] items-center justify-between gap-4">
          {/* Brand Logo + Mobile Screen Title */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 no-underline">
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              className="h-9 sm:h-11 w-auto max-w-[136px] object-contain block"
            />
            <span className="mobile-app-only items-center border-l border-slate-200 pl-2.5 text-xs font-semibold text-[#065F46]">
              {currentScreenTitle}
            </span>
          </Link>

          {/* Clean Editorial Desktop Navigation */}
          <nav className="hide-on-tablet-down flex items-center gap-6" ref={dropdownRef}>
            <Link
              href="/"
              className={`relative py-2 text-[13.5px] font-semibold transition no-underline ${
                pathname === '/'
                  ? 'text-[#065F46] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#059669]'
                  : 'text-slate-600 hover:text-[#065F46]'
              }`}
            >
              Home
            </Link>

            {/* Services Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setServicesDropdownOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 py-2 text-[13.5px] font-semibold transition bg-transparent border-0 cursor-pointer ${
                  isServiceSection || servicesDropdownOpen
                    ? 'text-[#065F46] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#059669]'
                    : 'text-slate-600 hover:text-[#065F46]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform ${servicesDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {servicesDropdownOpen && (
                <div className="absolute left-0 top-full mt-3 w-76 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_20px_50px_-12px_rgba(6,78,59,0.18)] z-50">
                  <Link
                    href="/explore"
                    onClick={() => setServicesDropdownOpen(false)}
                    className="mb-1.5 flex items-center justify-between rounded-xl bg-emerald-50/80 px-3 py-2 text-xs font-bold text-[#065F46] no-underline hover:bg-emerald-100/70"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles size={13} className="text-emerald-600" /> Overview: All 5 Businesses
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  {CORE_SERVICES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setServicesDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 no-underline"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#065F46]">
                          <Icon size={15} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-slate-900">{item.label}</span>
                          <span className="block truncate text-[10.5px] text-slate-500">{item.sub}</span>
                        </span>
                      </Link>
                    );
                  })}
                  <div className="mt-1.5 border-t border-slate-100 pt-1.5">
                    <Link
                      href="/live-queue"
                      onClick={() => setServicesDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#065F46] hover:bg-emerald-50/60 no-underline"
                    >
                      <Tv size={14} /> Track Booking / Live Queue
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`relative py-2 text-[13.5px] font-semibold transition no-underline ${
                pathname === '/about'
                  ? 'text-[#065F46] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#059669]'
                  : 'text-slate-600 hover:text-[#065F46]'
              }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={`relative py-2 text-[13.5px] font-semibold transition no-underline ${
                pathname === '/contact'
                  ? 'text-[#065F46] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#059669]'
                  : 'text-slate-600 hover:text-[#065F46]'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search Services or Track Token"
              className="hide-on-tablet-down flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-600 hover:text-[#065F46] cursor-pointer"
            >
              <Search size={15} />
            </button>

            <Link
              href="/book"
              className="hide-on-tablet-down inline-flex items-center gap-1.5 rounded-lg bg-[#065F46] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#064E3B] no-underline"
            >
              <Calendar size={14} />
              <span>Book Slot</span>
            </Link>

            {user ? (
              <Link
                href={resolvePortalHome(user)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 py-1 pl-1.5 pr-3 text-xs font-semibold text-[#065F46] no-underline"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#065F46] text-white">
                  <User size={13} />
                </span>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openCustomerAuthModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-700 hover:text-[#065F46] cursor-pointer"
              >
                <User size={14} className="text-[#065F46]" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Top Header Menu Trigger (< 1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
              className="mobile-app-only inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-[#065F46] cursor-pointer"
            >
              <Menu size={16} />
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Inline Quick Search / Booking Token Bar */}
        {searchOpen && (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-2.5">
            <form onSubmit={handleQuickSearchSubmit} className="kashi-container flex items-center gap-2">
              <Search size={15} className="text-[#6B7280] shrink-0" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search services (Beauty, Events, Plotting, Rent, Software) or enter Token/Phone..."
                className="w-full bg-transparent text-xs text-[#1F2937] placeholder:text-[#6B7280] outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#15803D] px-4 py-1.5 text-xs font-semibold text-white border-0 cursor-pointer"
              >
                Go
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="shrink-0 rounded-full p-1 text-[#6B7280] hover:bg-white border-0 cursor-pointer"
              >
                <X size={15} />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Native Bottom App Navigation (< 1024px) */}
      <MobileBottomNav items={mobileTabs} />

      {/* Mobile Menu Drawer / Slide-Up Sheet (< 1024px) */}
      {mobileMenuOpen && (
        <div
          className="mobile-app-only fixed inset-0 z-[70] flex-col justify-end bg-[#111827]/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="max-h-[86vh] w-full overflow-y-auto rounded-t-3xl border-t border-[#D1FAE5] bg-white px-5 pt-3 pb-7 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D1FAE5]" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#14532D] m-0">Kashi Service Menu</h2>
                <p className="text-[11.5px] text-[#6B7280] m-0">All Services &amp; Quick Navigation</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#14532D] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] py-2.5 text-xs font-bold text-white no-underline"
              >
                <Calendar size={14} /> Book Appointment
              </Link>
              <Link
                href="/live-queue"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] py-2.5 text-xs font-bold text-[#14532D] no-underline"
              >
                <Tv size={14} /> Track Queue
              </Link>
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
              Our 5 Services
            </p>
            <div className="grid grid-cols-1 gap-2">
              {CORE_SERVICES.map((entry) => {
                const Icon = entry.icon;
                return (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 no-underline active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-[#1F2937]">{entry.label}</div>
                        <div className="truncate text-[10.5px] text-[#6B7280]">{entry.sub}</div>
                      </div>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-[#15803D]" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E2E8F0] pt-3">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-[#E2E8F0] bg-white py-2 text-center text-xs font-bold text-[#1F2937] no-underline"
              >
                Home
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-[#E2E8F0] bg-white py-2 text-center text-xs font-bold text-[#1F2937] no-underline"
              >
                About
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] py-2 text-center text-xs font-bold text-[#14532D] no-underline"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
