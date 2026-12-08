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
  Zap,
  HardHat,
  Camera,
  Car,
} from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';
import { MobileBottomNav, type MobileTabItem } from '@/components/shell/MobileBottomNav';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Kashi Service',
  '/explore': 'All Services',
  '/about': 'About Kashi',
  '/contact': 'Contact Desk',
  '/golden-beauty': 'Golden Beauty',
  '/events': 'Jay Gurudev Events',
  '/plotting': 'KashiPlot Realty',
  '/rent': 'Commercial Rent',
  '/software': 'RB Software',
  '/electronics': 'Electronics & Solar',
  '/construction': 'Building Construction',
  '/videography': 'Photo & Videography',
  '/car-booking': 'Car & Fleet Booking',
  '/book': 'Book Appointment',
  '/live-queue': 'Live Queue',
  '/login': 'Sign In',
  '/customer': 'My Account',
};

const CORE_SERVICES = [
  { href: '/golden-beauty', label: 'Beauty Parlour', sub: 'Bridal Studio, Hair & Skin Care', icon: Scissors },
  { href: '/events', label: 'Jay Gurudev Events', sub: 'Stage Decor, Mandaps & Sound', icon: PartyPopper },
  { href: '/plotting', label: 'Plotting & Lands', sub: 'VDA Approved Freehold Colonies', icon: Compass },
  { href: '/rent', label: 'Commercial Rent', sub: 'Showrooms, Offices & Halls', icon: Building2 },
  { href: '/software', label: 'RB Software Hub', sub: 'Web SaaS, Apps & Solutions', icon: Code2 },
  { href: '/electronics', label: 'Electronics & Solar', sub: 'AC, Inverter, Repair & Solar Kits', icon: Zap },
  { href: '/construction', label: 'Building Construction', sub: '2D/3D Plans, BOQ & Site Visits', icon: HardHat },
  { href: '/videography', label: 'Photo & Videography', sub: 'Wedding 4K Films & Drone', icon: Camera },
  { href: '/car-booking', label: 'Car & Fleet Booking', sub: 'Dulha Cars & Baraat SUVs', icon: Car },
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

  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  const isServiceSection =
    pathname === '/explore' ||
    ['/golden-beauty', '/events', '/plotting', '/rent', '/software', '/electronics', '/construction', '/videography', '/car-booking'].includes(pathname || '');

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
    } else if (q.includes('event') || q.includes('wedding') || q.includes('decor') || q.includes('jay')) {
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
      {/* Sleek Black Top Utility Strip (Desktop >= 1024px) */}
      <div className="hide-on-tablet-down bg-[#09090B] text-zinc-200 text-[11px] tracking-wide">
        <div className="kashi-container flex h-8 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white no-underline transition"
            >
              <Phone size={11} className="text-white" />
              <span>+91 98765 43210</span>
            </a>
            <span className="text-zinc-700">|</span>
            <a
              href="mailto:info@kashi-service.com"
              className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white no-underline transition"
            >
              <Mail size={11} className="text-white" />
              <span>info@kashi-service.com</span>
            </a>
            <span className="text-zinc-700">|</span>
            <span className="inline-flex items-center gap-1.5 text-zinc-200">
              <MapPin size={11} className="text-white" />
              <span>Varanasi, Uttar Pradesh</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-zinc-400 text-[10.5px]">Follow:</span>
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
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-[#09090B]"
                  >
                    <SocIcon size={10} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Crisp Monochrome White Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex h-14 sm:h-[68px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 no-underline">
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              className="h-9 sm:h-11 w-auto max-w-[136px] object-contain block"
            />
            <span className="mobile-app-only items-center border-l border-zinc-200 pl-2.5 text-xs font-bold text-[#09090B]">
              {currentScreenTitle}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hide-on-tablet-down flex items-center gap-6" ref={dropdownRef}>
            <Link
              href="/"
              className={`relative py-2 text-[13.5px] font-semibold transition no-underline ${
                pathname === '/'
                  ? 'text-[#09090B] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#09090B]'
                  : 'text-zinc-600 hover:text-[#09090B]'
              }`}
            >
              Home
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setServicesDropdownOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 py-2 text-[13.5px] font-semibold transition bg-transparent border-0 cursor-pointer ${
                  isServiceSection || servicesDropdownOpen
                    ? 'text-[#09090B] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#09090B]'
                    : 'text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform ${servicesDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {servicesDropdownOpen && (
                <div className="absolute left-0 top-full mt-3 w-80 rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.16)] z-50">
                  <Link
                    href="/explore"
                    onClick={() => setServicesDropdownOpen(false)}
                    className="mb-1.5 flex items-center justify-between rounded-xl bg-zinc-950 px-3 py-2 text-xs font-bold text-white no-underline hover:bg-zinc-800"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles size={13} /> All 9 Business Websites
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
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-zinc-100 no-underline"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[#09090B]">
                          <Icon size={15} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-[#09090B]">{item.label}</span>
                          <span className="block truncate text-[10.5px] text-zinc-500">{item.sub}</span>
                        </span>
                      </Link>
                    );
                  })}
                  <div className="mt-1.5 border-t border-zinc-100 pt-1.5">
                    <Link
                      href="/live-queue"
                      onClick={() => setServicesDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#09090B] hover:bg-zinc-100 no-underline"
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
                  ? 'text-[#09090B] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#09090B]'
                  : 'text-zinc-600 hover:text-[#09090B]'
              }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={`relative py-2 text-[13.5px] font-semibold transition no-underline ${
                pathname === '/contact'
                  ? 'text-[#09090B] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#09090B]'
                  : 'text-zinc-600 hover:text-[#09090B]'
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
              className="hide-on-tablet-down flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-[#09090B] transition hover:border-zinc-900 cursor-pointer"
            >
              <Search size={15} />
            </button>

            <Link
              href="/book"
              className="hide-on-tablet-down inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 no-underline"
            >
              <Calendar size={14} />
              <span>Book Slot</span>
            </Link>

            {user ? (
              <Link
                href={resolvePortalHome(user)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 py-1 pl-1.5 pr-3 text-xs font-semibold text-[#09090B] no-underline"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B] text-white">
                  <User size={13} />
                </span>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openCustomerAuthModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#09090B] transition hover:border-[#09090B] hover:bg-zinc-50 cursor-pointer"
              >
                <User size={14} />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
              className="mobile-app-only inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs font-bold text-[#09090B] cursor-pointer"
            >
              <Menu size={16} />
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Inline Quick Search Bar */}
        {searchOpen && (
          <div className="border-t border-zinc-200 bg-zinc-50 py-2.5">
            <form onSubmit={handleQuickSearchSubmit} className="kashi-container flex items-center gap-2">
              <Search size={15} className="text-zinc-500 shrink-0" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search services (Beauty, Events, Plotting, Rent, Software) or enter Token/Phone..."
                className="w-full bg-transparent text-xs text-[#09090B] placeholder:text-zinc-500 outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#09090B] px-4 py-1.5 text-xs font-semibold text-white border-0 cursor-pointer"
              >
                Go
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="shrink-0 rounded-lg p-1 text-zinc-500 hover:bg-white border-0 cursor-pointer"
              >
                <X size={15} />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Native Bottom Navigation */}
      <MobileBottomNav items={mobileTabs} />

      {/* Mobile Slide-Up Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-app-only fixed inset-0 z-[70] flex-col justify-end bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="max-h-[86vh] w-full overflow-y-auto rounded-t-3xl border-t border-zinc-200 bg-white px-5 pt-3 pb-7 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-300" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#09090B] m-0">Kashi Service Menu</h2>
                <p className="text-[11.5px] text-zinc-500 m-0">Dedicated Websites &amp; Direct Booking</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-[#09090B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] py-2.5 text-xs font-bold text-white no-underline"
              >
                <Calendar size={14} /> Book Appointment
              </Link>
              <Link
                href="/live-queue"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white py-2.5 text-xs font-bold text-[#09090B] no-underline"
              >
                <Tv size={14} /> Track Queue
              </Link>
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Our 5 Websites
            </p>
            <div className="grid grid-cols-1 gap-2">
              {CORE_SERVICES.map((entry) => {
                const Icon = entry.icon;
                return (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-3 no-underline active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#09090B] text-white">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#09090B]">{entry.label}</div>
                        <div className="truncate text-[10.5px] text-zinc-500">{entry.sub}</div>
                      </div>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-[#09090B]" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-zinc-200 bg-white py-2 text-center text-xs font-bold text-[#09090B] no-underline"
              >
                Home
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-zinc-200 bg-white py-2 text-center text-xs font-bold text-[#09090B] no-underline"
              >
                About
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-[#09090B] py-2 text-center text-xs font-bold text-white no-underline"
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
