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
  ArrowLeft,
  Menu,
  Zap,
  HardHat,
  Camera,
  Car,
  KeyRound,
  LogOut,
  UserRound,
} from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { loadAuthSession, resolvePortalHome } from '@/lib/auth';
import { KASHI_HQ } from '@/lib/format';
import { getVerticalTheme } from '@/lib/verticalThemes';
import { MobileBottomNav, type MobileTabItem } from '@/components/shell/MobileBottomNav';
import { ModernModal } from '@/components/shell/ModernModal';
import { authService, customerService } from '@/services/apiServices';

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
  const { user, accessToken, setSession, logout, openCustomerAuthModal } = useAuth();
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountDialog, setAccountDialog] = useState<'profile' | 'password' | null>(null);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [accountError, setAccountError] = useState('');
  const [accountMessage, setAccountMessage] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Close dropdown cleanly on route change
  useEffect(() => {
    setServicesDropdownOpen(false);
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountMessage) return;
    const timeout = window.setTimeout(() => setAccountMessage(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [accountMessage]);

  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/customer') ||
    pathname?.startsWith('/superadmin')
  ) {
    return null;
  }

  const theme = getVerticalTheme(pathname);
  const isVerticalSite = theme.id !== 'kashi';

  const mobileTabs: MobileTabItem[] = isVerticalSite
    ? [
        { id: 'main', label: 'Main Hub', icon: Home, href: '/', active: false },
        {
          id: 'vhome',
          label: 'Home',
          icon: LayoutGrid,
          href: theme.basePath,
          active: pathname === theme.basePath,
        },
        { id: 'book', label: 'Book', icon: Calendar, href: theme.ctaHref, active: pathname === theme.ctaHref, featured: true },
        { id: 'vserv', label: 'Services', icon: Sparkles, href: theme.subServices[0]?.href || theme.basePath, active: pathname?.startsWith(`${theme.basePath}/`) },
        { id: 'menu', label: 'Menu', icon: Menu, onClick: () => setMobileMenuOpen(true), active: mobileMenuOpen },
      ]
    : [
        { id: 'home', label: 'Home', icon: Home, href: '/', active: pathname === '/' },
        { id: 'book', label: 'Book', icon: Calendar, href: '/book', active: pathname === '/book', featured: true },
        { id: 'services', label: 'Services', icon: LayoutGrid, href: '/explore', active: pathname === '/explore' },
        { id: 'contact', label: 'Contact', icon: Phone, href: '/contact', active: pathname === '/contact' },
        { id: 'menu', label: 'Menu', icon: Menu, onClick: () => setMobileMenuOpen(true), active: mobileMenuOpen },
      ];

  function handleQuickSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim().toLowerCase();
    setSearchOpen(false);
    setSearchTerm('');
    if (!q) {
      router.push(isVerticalSite ? theme.subServices[0]?.href || theme.basePath : '/explore');
      return;
    }
    if (q.includes('salon') || q.includes('beauty') || q.includes('bridal') || q.includes('makeup')) {
      router.push('/golden-beauty');
    } else if (q.includes('event') || q.includes('wedding') || q.includes('decor') || q.includes('jay')) {
      router.push('/events');
    } else if (q.includes('plot') || q.includes('land') || q.includes('colony')) {
      router.push('/plotting');
    } else if (q.includes('rent') || q.includes('office') || q.includes('hall') || q.includes('bijli')) {
      router.push('/rent');
    } else if (q.includes('soft') || q.includes('app') || q.includes('web') || q.includes('course')) {
      router.push('/software');
    } else if (q.includes('elect') || q.includes('solar') || q.includes('ac') || q.includes('repair')) {
      router.push('/electronics');
    } else if (q.includes('const') || q.includes('build') || q.includes('map') || q.includes('boq')) {
      router.push('/construction');
    } else if (q.includes('photo') || q.includes('video') || q.includes('drone') || q.includes('reel')) {
      router.push('/videography');
    } else if (q.includes('car') || q.includes('baraat') || q.includes('fleet') || q.includes('dulha')) {
      router.push('/car-booking');
    } else if (q.startsWith('b-') || /^\d{6,12}$/.test(q)) {
      router.push(`/live-queue?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/explore');
    }
  }

  function openAccountDialog(dialog: 'profile' | 'password') {
    setAccountMenuOpen(false);
    setAccountError('');
    setAccountMessage('');
    if (dialog === 'profile') {
      setProfileForm({ name: user?.name || '', email: user?.email || '' });
    } else {
      setPasswordForm({ currentPassword: '', newPassword: '' });
    }
    setAccountDialog(dialog);
  }

  async function saveAccountProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !accessToken) {
      setAccountError('Please sign in again before updating your profile.');
      return;
    }
    setAccountError('');
    setSavingAccount(true);
    try {
      const payload = {
        name: profileForm.name.trim(),
        ...(profileForm.email.trim() ? { email: profileForm.email.trim() } : {}),
      };
      const isCustomer =
        String(user.userType || '').toUpperCase() === 'CUSTOMER' ||
        String(user.role || '').toUpperCase() === 'CUSTOMER';
      if (isCustomer) {
        await customerService.updateProfile(payload);
      } else {
        await authService.updateAdminProfile(payload);
      }
      setSession({
        accessToken,
        refreshToken: loadAuthSession()?.refreshToken,
        user: { ...user, ...payload },
      });
      setAccountMessage('Profile updated successfully.');
      setAccountDialog(null);
    } catch (error: any) {
      setAccountError(error?.message || 'Unable to update your profile.');
    } finally {
      setSavingAccount(false);
    }
  }

  async function saveAccountPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAccountError('');
    setSavingAccount(true);
    try {
      await authService.changePassword(passwordForm);
      setAccountDialog(null);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setAccountMessage('Password changed successfully.');
    } catch (error: any) {
      setAccountError(error?.message || 'Unable to change your password.');
    } finally {
      setSavingAccount(false);
    }
  }

  function handleAccountLogout() {
    logout();
    setAccountMenuOpen(false);
    router.push('/');
  }

  return (
    <>
      {/* Context-Tinted Futuristic Top Utility Strip (Desktop >= 1024px) */}
      <div
        className="hide-on-tablet-down text-zinc-200 text-[11px] tracking-wide transition-colors"
        style={{ background: theme.headerBgHex }}
      >
        <div className="kashi-container flex h-8 items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href={KASHI_HQ.telHref}
              className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white no-underline transition shrink-0"
            >
              <Phone size={11} className="text-white" />
              <span>{KASHI_HQ.phoneDisplay}</span>
            </a>
            <span className="text-white/25">|</span>
            <a
              href={`mailto:${KASHI_HQ.email}`}
              className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white no-underline transition shrink-0"
            >
              <Mail size={11} className="text-white" />
              <span>{KASHI_HQ.email}</span>
            </a>
            <span className="text-white/25">|</span>
            <span className="inline-flex items-center gap-1.5 text-zinc-200 truncate">
              <MapPin size={11} className="text-white shrink-0" />
              <span className="truncate">{KASHI_HQ.shortAddress}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-zinc-300 text-[10.5px]">Follow:</span>
            <div className="flex items-center gap-1">
              {[
                { label: 'Facebook (Kashi Service)', icon: Facebook, href: KASHI_HQ.socials.facebook },
                { label: 'YouTube (Kashi Service Blogs)', icon: Youtube, href: KASHI_HQ.socials.youtube },
                { label: 'LinkedIn (Kashi Service)', icon: Linkedin, href: KASHI_HQ.socials.linkedin },
                { label: 'Instagram (Kashi Service)', icon: Instagram, href: KASHI_HQ.socials.instagram },
              ].map((soc) => {
                const SocIcon = soc.icon;
                return (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={soc.label}
                    aria-label={soc.label}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-[#09090B]"
                  >
                    <SocIcon size={10} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Independent Dynamic Sticky Header — scoped strictly to active division */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md transition-colors"
        style={{
          background: isVerticalSite ? `${theme.headerSurfaceHex}F5` : 'rgba(255,255,255,0.96)',
          borderBottom: `1px solid ${theme.borderTintHex}`,
        }}
      >
        <div className="kashi-container flex h-13 sm:h-15 items-center justify-between gap-3">
          {/* Clean Master Logo Only (no dynamic service name clutter next to logo) */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center shrink-0 no-underline" title="Kashi Service Home">
              <img
                src="/kashi-logo.png"
                alt="Kashi Service Logo"
                className="h-8 sm:h-9 w-auto max-w-[116px] object-contain block"
              />
            </Link>
          </div>

          {/* Desktop Navigation — SCOPED to active service + single Main Hub Home button */}
          <nav className="hide-on-tablet-down flex items-center gap-4 xl:gap-5" ref={dropdownRef}>
            {isVerticalSite && (
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11.5px] font-bold text-[#09090B] hover:bg-white no-underline transition shrink-0"
                style={{ borderColor: theme.borderTintHex, background: 'rgba(255,255,255,0.85)' }}
                title="Return to Main Kashi Service Hub (All 9 Businesses)"
              >
                <ArrowLeft size={12} /> Main Hub
              </Link>
            )}

            {/* Vertical Home or Main Home */}
            {theme.menuItems.slice(0, 1).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[13px] font-bold transition no-underline whitespace-nowrap ${
                    isActive ? 'text-[#09090B]' : 'text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[2.5px] rounded-full"
                      style={{ background: theme.accentHex }}
                    />
                  )}
                </Link>
              );
            })}

            {/* SCOPED Services Dropdown: Inside Parlour shows Parlour Services; On Main Hub shows All 9 Services */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setServicesDropdownOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 py-2 text-[13px] font-bold transition bg-transparent border-0 cursor-pointer whitespace-nowrap ${
                  servicesDropdownOpen ? 'text-[#09090B]' : 'text-zinc-700 hover:text-[#09090B]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform ${servicesDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {servicesDropdownOpen && (
                <div className="absolute left-0 top-full mt-2.5 w-80 rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.18)] z-50">
                  {isVerticalSite ? (
                    <>
                      <div
                        className="mb-1.5 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-white"
                        style={{ background: theme.headerBgHex }}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles size={13} /> {theme.brandName} Services
                        </span>
                      </div>
                      {theme.subServices.map((srv) => (
                        <Link
                          key={srv.label}
                          href={srv.href}
                          onClick={() => setServicesDropdownOpen(false)}
                          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-zinc-50 no-underline"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold text-[#09090B]">{srv.label}</span>
                            <span className="block truncate text-[10.5px] text-zinc-500">{srv.sub}</span>
                          </span>
                          <ArrowRight size={13} className="shrink-0" style={{ color: theme.accentHex }} />
                        </Link>
                      ))}
                      <div className="mt-1.5 border-t border-zinc-100 pt-1.5">
                        <Link
                          href="/"
                          onClick={() => setServicesDropdownOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100 no-underline"
                        >
                          <span>← Back to Kashi Main Hub</span>
                          <LayoutGrid size={13} />
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/explore"
                        onClick={() => setServicesDropdownOpen(false)}
                        className="mb-1.5 flex items-center justify-between rounded-xl bg-zinc-950 px-3 py-2 text-xs font-bold text-white no-underline hover:bg-zinc-800"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles size={13} /> All 9 Service Websites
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
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-zinc-50 no-underline"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-[#09090B]">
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
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Remaining Navigation Pages of Active Brand / Hub */}
            {theme.menuItems.slice(1).map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[13px] font-bold transition no-underline whitespace-nowrap ${
                    isActive ? 'text-[#09090B]' : 'text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[2.5px] rounded-full"
                      style={{ background: theme.accentHex }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search Services or Track Token"
              className="hide-on-tablet-down flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-[#09090B] transition hover:border-zinc-900 cursor-pointer"
            >
              <Search size={15} />
            </button>

            <Link
              href={theme.ctaHref}
              className="hide-on-tablet-down inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold shadow-xs transition hover:opacity-90 no-underline whitespace-nowrap"
              style={{ background: theme.ctaBgHex, color: theme.ctaTextHex }}
            >
              <Calendar size={14} />
              <span>{theme.ctaLabel}</span>
            </Link>

            {user ? (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-zinc-900 text-xs font-bold text-white shadow-sm ring-1 ring-zinc-300 transition hover:ring-zinc-500"
                >
                  {user.profilePhoto ? (
                    <img src={user.profilePhoto} alt="" className="h-full w-full object-cover" />
                  ) : (
                    user.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase() || <UserRound size={17} />
                  )}
                </button>
                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-[80] mt-2 w-60 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl"
                  >
                    <div className="border-b border-zinc-100 px-3 py-2.5">
                      <p className="m-0 truncate text-sm font-bold text-zinc-900">{user.name}</p>
                      <p className="m-0 truncate text-xs text-zinc-500">{user.email || user.phone || 'Signed in'}</p>
                    </div>
                    <Link
                      role="menuitem"
                      href={resolvePortalHome(user)}
                      onClick={() => setAccountMenuOpen(false)}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-zinc-700 no-underline hover:bg-zinc-50"
                    >
                      <UserRound size={16} /> My dashboard
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openAccountDialog('profile')}
                      className="flex w-full items-center gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      <UserRound size={16} /> Update profile
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openAccountDialog('password')}
                      className="flex w-full items-center gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      <KeyRound size={16} /> Change password
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleAccountLogout}
                      className="flex w-full items-center gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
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
              className="mobile-app-only inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#09090B] cursor-pointer"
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
                placeholder="Search services (Bridal, Events, Plotting, Rent, Software, Solar) or Token..."
                className="w-full bg-transparent text-xs text-[#09090B] placeholder:text-zinc-500 outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg px-4 py-1.5 text-xs font-semibold text-white border-0 cursor-pointer"
                style={{ background: theme.ctaBgHex }}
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

      <ModernModal
        open={accountDialog !== null}
        onClose={() => {
          setAccountDialog(null);
          setAccountError('');
        }}
        title={accountDialog === 'profile' ? 'Update profile' : 'Change password'}
        subtitle={accountDialog === 'profile' ? 'Keep your account details up to date.' : 'Enter your current password and choose a new one.'}
        maxWidth="max-w-md"
      >
        {accountDialog === 'profile' ? (
          <form onSubmit={saveAccountProfile} className="grid gap-3">
            <label className="grid gap-1 text-xs font-semibold text-zinc-700">
              Full name
              <input
                required
                minLength={2}
                value={profileForm.name}
                onChange={(e) => setProfileForm((form) => ({ ...form, name: e.target.value }))}
                className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-zinc-700">
              Email
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((form) => ({ ...form, email: e.target.value }))}
                className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>
            {accountError && <p role="alert" className="m-0 rounded-lg bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{accountError}</p>}
            <button disabled={savingAccount} className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {savingAccount ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        ) : (
          <form onSubmit={saveAccountPassword} className="grid gap-3">
            <label className="grid gap-1 text-xs font-semibold text-zinc-700">
              Current password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm((form) => ({ ...form, currentPassword: e.target.value }))}
                className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-zinc-700">
              New password
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((form) => ({ ...form, newPassword: e.target.value }))}
                className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>
            {accountError && <p role="alert" className="m-0 rounded-lg bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{accountError}</p>}
            <button disabled={savingAccount} className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {savingAccount ? 'Updating...' : 'Change password'}
            </button>
          </form>
        )}
      </ModernModal>

      {accountMessage && (
        <div role="status" className="fixed bottom-5 right-5 z-[90] rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          {accountMessage}
        </div>
      )}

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
                <h2 className="text-base font-extrabold text-[#09090B] m-0">
                  {isVerticalSite ? theme.brandName : 'Kashi Service Menu'}
                </h2>
                <p className="text-[11.5px] text-zinc-500 m-0">{theme.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-[#09090B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {isVerticalSite ? (
              <div className="space-y-4">
                <div className="rounded-2xl border p-3.5" style={{ borderColor: theme.borderTintHex, background: theme.headerSurfaceHex }}>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[10.5px] font-extrabold uppercase tracking-wider" style={{ color: theme.badgeTextHex }}>
                      {theme.brandName} Navigation
                    </span>
                    <Link
                      href="/"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] no-underline"
                    >
                      ← Main Hub
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {theme.menuItems.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-[#09090B] no-underline"
                      >
                        {m.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    {theme.brandName} Services
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {theme.subServices.map((srv) => (
                      <Link
                        key={srv.label}
                        href={srv.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-3 no-underline"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#09090B]">{srv.label}</div>
                          <div className="truncate text-[10.5px] text-zinc-500">{srv.sub}</div>
                        </div>
                        <ArrowRight size={14} className="shrink-0" style={{ color: theme.accentHex }} />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/book"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] py-2.5 text-xs font-bold text-white no-underline"
                  >
                    <Calendar size={14} /> Book Slot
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
                  All 9 Kashi Service Websites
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
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-zinc-200 bg-white py-2 text-center text-xs font-bold text-[#09090B] no-underline"
              >
                Main Hub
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
                className="rounded-xl py-2 text-center text-xs font-bold text-white no-underline"
                style={{ background: theme.ctaBgHex }}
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
