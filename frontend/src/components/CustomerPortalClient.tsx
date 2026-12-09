'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  GraduationCap,
  LogOut,
  MapPin,
  MessageSquarePlus,
  PackageCheck,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  Tv,
  UserCheck,
  UserCog,
} from 'lucide-react';
import { customerService, publicService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { ALL_SERVICE_VERTICALS } from '@/lib/format';

type CustomerTab = 'bookings' | 'orders' | 'packages' | 'training' | 'requests';

export function CustomerPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'COMPUTER' | 'SOFTWARE'>('ALL');
  const [tab, setTab] = useState<CustomerTab>('bookings');
  const [liveTokenInfo, setLiveTokenInfo] = useState<{ currentServing: string | null } | null>(null);

  const [modalOpen, setModalOpen] = useState<null | 'ticket' | 'inquiry' | 'address' | 'profile'>(null);
  const [reqForm, setReqForm] = useState({ subject: '', description: '' });
  const [inqForm, setInqForm] = useState({ serviceType: 'parlour', serviceName: '', notes: '' });
  const [addrForm, setAddrForm] = useState({ label: 'Home', street: '', city: 'Varanasi', pincode: '221007' });
  const [profForm, setProfForm] = useState({ name: '', email: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/login');
      return;
    }
    loadPortal();
  }, [ready, user, router]);

  async function loadPortal() {
    const [res, crs, pkgRes, addrRes, reqRes] = await Promise.allSettled([
      customerService.getDashboard(),
      publicService.getCourses(),
      customerService.getPackages(),
      customerService.getAddresses(),
      customerService.getRequests(),
    ]);
    if (crs.status === 'fulfilled' && crs.value?.data?.courses) {
      setCourses(Array.isArray(crs.value.data.courses) ? crs.value.data.courses : []);
    }
    if (pkgRes.status === 'fulfilled') setPackages(Array.isArray(pkgRes.value?.data) ? pkgRes.value.data : []);
    if (addrRes.status === 'fulfilled') setAddresses(Array.isArray(addrRes.value?.data) ? addrRes.value.data : []);
    if (reqRes.status === 'fulfilled') setRequests(Array.isArray(reqRes.value?.data) ? reqRes.value.data : []);
    if (res.status === 'fulfilled' && res.value?.data) {
      setDash(res.value.data);
      setProfForm({
        name: res.value.data?.customer?.name || user?.name || '',
        email: res.value.data?.customer?.email || user?.email || '',
      });
      const phone = res.value.data?.customer?.phone;
      if (phone) {
        publicService
          .trackBooking(phone)
          .then((tr) => setLiveTokenInfo({ currentServing: tr.data?.currentServing || null }))
          .catch(() => undefined);
      }
    }
  }

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    if (!reqForm.subject.trim()) return;
    await customerService.createRequest({ subject: reqForm.subject, description: reqForm.description });
    setReqForm({ subject: '', description: '' });
    setModalOpen(null);
    setMsg('Support / customization request submitted!');
    loadPortal();
  }

  async function submitServiceCallback(e: React.FormEvent) {
    e.preventDefault();
    await publicService.createInquiry({
      customerName: dash?.customer?.name || user?.name || 'Registered Customer',
      customerPhone: dash?.customer?.phone || user?.phone || '',
      customerEmail: dash?.customer?.email || user?.email || '',
      serviceType: inqForm.serviceType,
      serviceName: inqForm.serviceName || inqForm.serviceType,
      notes: inqForm.notes,
    });
    setInqForm({ serviceType: 'parlour', serviceName: '', notes: '' });
    setModalOpen(null);
    setMsg('Service booking / callback request synced to Kashi Admin Desk!');
    loadPortal();
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!addrForm.street.trim()) return;
    await customerService.addAddress(addrForm);
    setAddrForm({ label: 'Home', street: '', city: 'Varanasi', pincode: '221007' });
    setModalOpen(null);
    setMsg('Saved address updated!');
    loadPortal();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await customerService.updateProfile(profForm);
    setModalOpen(null);
    setMsg('Profile updated!');
    loadPortal();
  }

  const appointments: any[] = Array.isArray(dash?.appointments) ? dash.appointments : [];
  const bills: any[] = Array.isArray(dash?.bills) ? dash.bills : [];
  const electronicsOrders: any[] = Array.isArray(dash?.electronicsOrders) ? dash.electronicsOrders : [];
  const verticalBookings: any[] = Array.isArray(dash?.verticalBookings) ? dash.verticalBookings : [];
  const inquiries: any[] = Array.isArray(dash?.inquiries) ? dash.inquiries : [];

  const totalPaid =
    bills.reduce((sum: number, b: any) => sum + Number(b.paidAmount || 0), 0) +
    electronicsOrders.reduce((sum: number, o: any) => sum + Number(o.paidAmount || 0), 0);

  const navTabs: Array<{ id: CustomerTab; label: string; icon: React.ElementType }> = [
    { id: 'bookings', label: `Appointments (${appointments.length})`, icon: Calendar },
    { id: 'orders', label: `Orders & Bills (${verticalBookings.length + electronicsOrders.length + bills.length})`, icon: Receipt },
    { id: 'packages', label: `Packages & Addresses (${packages.length + addresses.length})`, icon: PackageCheck },
    { id: 'training', label: `Academy Courses (${courses.length})`, icon: GraduationCap },
    { id: 'requests', label: `Requests & Inquiries (${requests.length + inquiries.length})`, icon: MessageSquarePlus },
  ];

  return (
    <div className="kashi-admin-shell min-h-screen bg-[#F4F7FB] pb-12 text-[#1E293B]">
      {/* Unified Header Across Desktop & Mobile */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <img
              src="/kashi-logo.png"
              alt="Kashi"
              className="h-9 w-auto rounded-lg border border-[#E2E8F0] bg-white p-0.5 object-contain"
            />
            <div className="leading-tight">
              <p className="text-xs font-semibold text-[#1E293B] m-0">Kashi Client Lounge</p>
              <p className="text-[11px] text-[#64748B] m-0">{user?.name || 'Registered Customer'}</p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen('inquiry')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-medium text-white border-0 cursor-pointer"
            >
              <Plus size={13} /> New Request / Service
            </button>
            <Link
              href="/book"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#1E293B] no-underline hover:bg-slate-100"
            >
              Book Parlour Slot
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen('profile')}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] cursor-pointer"
              title="Edit Profile"
            >
              <UserCog size={14} /> Profile
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="kashi-container app-scroll-pills py-2">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer transition whitespace-nowrap ${
                    active
                      ? 'border-0 bg-[#4F46E5] text-white shadow-xs'
                      : 'border border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="kashi-container py-6 space-y-5">
        {/* Clean Midnight Slate Client Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-sm"
          style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-semibold text-white m-0">
                {dash?.customer?.name || user?.name || 'VIP Client Lounge'}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/25 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-medium text-indigo-100">
                <UserCheck className="h-3 w-3" /> {dash?.customer?.loyaltyPoints ?? 0} Loyalty Pts
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300 m-0">
              Now Serving Queue: <strong className="text-white">{liveTokenInfo?.currentServing || 'Next Available'}</strong> • All-in-One Kashi Bookings, Orders &amp; Invoices
            </p>
          </div>
          <Link
            href="/live-queue"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] no-underline hover:bg-slate-100"
          >
            <Tv className="h-3.5 w-3.5" /> Track Live Queue
          </Link>
        </div>

        {/* Client KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Parlour Appointments', value: appointments.length },
            { label: 'Orders & Bookings', value: electronicsOrders.length + verticalBookings.length },
            { label: 'Total Paid Volume', value: `₹${totalPaid.toLocaleString('en-IN')}` },
            { label: 'Requests & Tickets', value: requests.length + inquiries.length },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase text-[#64748B] m-0">{k.label}</p>
              <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{k.value}</p>
            </div>
          ))}
        </div>

        {msg && (
          <div className="rounded-xl bg-[#4F46E5] px-4 py-3 text-xs font-medium text-white flex justify-between items-center">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-semibold cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: APPOINTMENTS & TOKENS */}
        {tab === 'bookings' && (
          <ModernDataList
            title="My Parlour Appointments & Live Queue Tokens"
            rows={appointments}
            getRowId={(a) => a.id}
            searchKeys={(a) => `${a.tokenDisplay || ''} ${a.appointmentNumber || ''} ${a.date || ''}`}
            headerRight={
              <Link
                href="/book"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white no-underline"
              >
                <Plus size={13} /> Book Appointment
              </Link>
            }
            columns={[
              {
                key: 'token',
                label: 'Token & Schedule',
                render: (a) => (
                  <div>
                    <p className="font-semibold text-[#1E293B] m-0">
                      {a.tokenDisplay || a.appointmentNumber} • {a.branch?.name || 'Flagship Salon'}
                    </p>
                    <p className="text-[11px] text-[#64748B] m-0">
                      {a.date} {a.scheduledStartTime} • Stylist: {a.staff?.name || 'Assigned Senior Artist'}
                    </p>
                  </div>
                ),
              },
              {
                key: 'amt',
                label: 'Amount',
                render: (a) => <span className="mono-num font-semibold">₹{Number(a.totalAmount || 0).toLocaleString('en-IN')}</span>,
              },
              {
                key: 'status',
                label: 'Status',
                render: (a) => (
                  <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                    {(a.queueStatus || a.status || 'CONFIRMED').replace(/_/g, ' ')}
                  </span>
                ),
              },
            ]}
          />
        )}

        {/* TAB 2: MULTI-VERTICAL BOOKINGS, ELECTRONICS ORDERS & GST INVOICES */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <ModernDataList
              title="Electronics Shop Orders"
              rows={electronicsOrders}
              getRowId={(o) => o.id}
              searchKeys={(o) => `${o.orderNumber || ''} ${o.shippingAddress || ''}`}
              headerRight={
                <Link
                  href="/electronics"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white no-underline"
                >
                  <ShoppingBag size={13} /> Shop Electronics
                </Link>
              }
              columns={[
                {
                  key: 'order',
                  label: 'Order & Delivery Address',
                  render: (o) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{o.orderNumber} ({o.orderSource})</p>
                      <p className="text-[11px] text-[#64748B] m-0">{o.shippingAddress || 'Counter Pickup'}</p>
                    </div>
                  ),
                },
                {
                  key: 'total',
                  label: 'Grand Total',
                  render: (o) => <span className="mono-num font-semibold">₹{Number(o.grandTotal || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (o) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      {o.orderStatus || 'CONFIRMED'}
                    </span>
                  ),
                },
              ]}
            />

            <ModernDataList
              title="Events, Car Fleet & Videography Bookings"
              rows={verticalBookings}
              getRowId={(vb) => vb.id}
              searchKeys={(vb) => `${vb.division || ''} ${vb.ref || ''} ${vb.title || ''}`}
              columns={[
                {
                  key: 'item',
                  label: 'Division & Booking',
                  render: (vb) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{vb.ref} • {vb.title}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{vb.division} • Date: {vb.date}</p>
                    </div>
                  ),
                },
                {
                  key: 'amount',
                  label: 'Amount',
                  render: (vb) => <span className="mono-num font-semibold">₹{Number(vb.amount || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (vb) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {vb.status}
                    </span>
                  ),
                },
              ]}
            />

            <ModernDataList
              title="Salon & Product GST Invoices"
              rows={bills}
              getRowId={(b) => b.id}
              searchKeys={(b) => `${b.billNumber || ''} ${b.billType || ''}`}
              columns={[
                {
                  key: 'bill',
                  label: 'Invoice & Items',
                  render: (b) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{b.billNumber} • {b.billType}</p>
                      <p className="text-[11px] text-[#64748B] m-0">
                        {(b.items || []).map((i: any) => `${i.name} x${i.quantity}`).join(', ') || 'Salon Invoice'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'paid',
                  label: 'Paid',
                  render: (b) => <span className="mono-num font-semibold text-emerald-700">₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (b) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      {b.paymentStatus || 'PAID'}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* TAB 3: PACKAGES & SAVED ADDRESSES */}
        {tab === 'packages' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <ModernDataList
              title="Purchased Service Packages"
              rows={packages}
              getRowId={(p) => p.id}
              searchKeys={(p) => p.package?.name || ''}
              columns={[
                {
                  key: 'pkg',
                  label: 'Package Name',
                  render: (p) => <span className="font-semibold text-[#1E293B]">{p.package?.name || 'Service Package'}</span>,
                },
                {
                  key: 'status',
                  label: 'Remaining',
                  render: (p) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      {p.remainingServices ?? 'Active'}
                    </span>
                  ),
                },
              ]}
            />

            <ModernDataList
              title="Saved Delivery & Visit Addresses"
              rows={addresses}
              getRowId={(ad) => ad.id}
              searchKeys={(ad) => `${ad.label || ''} ${ad.street || ''} ${ad.pincode || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('address')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Add Address
                </button>
              }
              columns={[
                {
                  key: 'addr',
                  label: 'Address',
                  render: (ad) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{ad.label}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{ad.street}, {ad.city} {ad.pincode}</p>
                    </div>
                  ),
                },
                {
                  key: 'del',
                  label: 'Manage',
                  align: 'right',
                  render: (ad) => (
                    <button
                      type="button"
                      onClick={() => { customerService.deleteAddress(ad.id).then(loadPortal); }}
                      className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* TAB 4: ACADEMY COURSES */}
        {tab === 'training' && (
          <ModernDataList
            title="Skill & Career Training Programs"
            subtitle="Beauty Parlour Academy, Computer Institute & Software Internships"
            rows={courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)}
            getRowId={(c) => c.id}
            searchKeys={(c) => `${c.name || ''} ${c.vertical || ''}`}
            headerRight={
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'PARLOUR', 'COMPUTER', 'SOFTWARE'] as const).map((trk) => (
                  <button
                    key={trk}
                    type="button"
                    onClick={() => setCourseFilter(trk)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium border cursor-pointer ${
                      courseFilter === trk ? 'border-[#4F46E5] bg-[#4F46E5] text-white' : 'border-[#E2E8F0] bg-white text-[#64748B]'
                    }`}
                  >
                    {trk}
                  </button>
                ))}
              </div>
            }
            columns={[
              {
                key: 'course',
                label: 'Course & Track',
                render: (c) => (
                  <div>
                    <p className="font-semibold text-[#1E293B] m-0">{c.name}</p>
                    <p className="text-[11px] text-[#64748B] m-0">{c.vertical} • {c.duration} Months • {c.totalClasses} Sessions</p>
                  </div>
                ),
              },
              {
                key: 'fee',
                label: 'Course Fee',
                render: (c) => <span className="mono-num font-semibold">₹{Number(c.fee || 0).toLocaleString('en-IN')}</span>,
              },
              {
                key: 'act',
                label: 'Enroll',
                align: 'right',
                render: (c) => (
                  <button
                    type="button"
                    onClick={async () => {
                      await customerService.createRequest({
                        requestType: 'TRAINING_INQUIRY',
                        subject: `Course Inquiry: ${c.name}`,
                        description: `Interested in ${c.vertical} course "${c.name}" (₹${c.fee}).`,
                      });
                      setMsg(`Admission request sent for "${c.name}"!`);
                      loadPortal();
                    }}
                    className="rounded-lg bg-[#4F46E5] px-3 py-1.5 text-[11px] font-medium text-white border-0 cursor-pointer"
                  >
                    Apply Now
                  </button>
                ),
              },
            ]}
          />
        )}

        {/* TAB 5: SUPPORT TICKETS & SERVICE INQUIRIES */}
        {tab === 'requests' && (
          <div className="space-y-4">
            <ModernDataList
              title="All-Vertical Service Inquiries & Callback Requests"
              rows={inquiries}
              getRowId={(iq) => iq.id}
              searchKeys={(iq) => `${iq.serviceType || ''} ${iq.serviceName || ''} ${iq.inquiryNumber || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('inquiry')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Request Service Callback
                </button>
              }
              columns={[
                {
                  key: 'srv',
                  label: 'Service Division & Requirement',
                  render: (iq) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{iq.inquiryNumber || 'INQ'} • {iq.serviceName}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{iq.serviceType?.toUpperCase()} • {iq.notes || 'Callback requested'}</p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (iq) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {iq.status || 'NEW'}
                    </span>
                  ),
                },
              ]}
            />

            <ModernDataList
              title="Support & Customization Tickets"
              rows={requests}
              getRowId={(r) => r.id}
              searchKeys={(r) => `${r.ticketNumber || ''} ${r.subject || ''} ${r.status || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('ticket')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E293B] cursor-pointer"
                >
                  <Plus size={13} /> New Support Ticket
                </button>
              }
              columns={[
                {
                  key: 'ticket',
                  label: 'Ticket & Subject',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{r.ticketNumber || 'TICKET'} • {r.subject}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{r.description}</p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (r) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      {r.status || 'OPEN'}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <ModernModal open={modalOpen === 'inquiry'} onClose={() => setModalOpen(null)} title="Request Service or Callback Across All 9 Verticals">
        <form onSubmit={submitServiceCallback} className="space-y-3">
          <select
            value={inqForm.serviceType}
            onChange={(e) => setInqForm({ ...inqForm, serviceType: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          >
            {ALL_SERVICE_VERTICALS.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Specific Service / Product / Requirement *"
            value={inqForm.serviceName}
            onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Preferred date, address or custom questions..."
            value={inqForm.notes}
            onChange={(e) => setInqForm({ ...inqForm, notes: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Submit Request to Kashi Desk
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'ticket'} onClose={() => setModalOpen(null)} title="Submit Support Ticket">
        <form onSubmit={submitSupport} className="space-y-3">
          <input
            required
            placeholder="Subject (e.g. Reschedule bridal trial) *"
            value={reqForm.subject}
            onChange={(e) => setReqForm({ ...reqForm, subject: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Details..."
            value={reqForm.description}
            onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Send Ticket
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'address'} onClose={() => setModalOpen(null)} title="Add Saved Address">
        <form onSubmit={addAddress} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Label (Home/Office)"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
            <input
              placeholder="Pincode"
              value={addrForm.pincode}
              onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
          </div>
          <input
            required
            placeholder="Full Street / Locality Address *"
            value={addrForm.street}
            onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Save Address
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'profile'} onClose={() => setModalOpen(null)} title="Update Profile Details">
        <form onSubmit={saveProfile} className="space-y-3">
          <input
            required
            placeholder="Full Name *"
            value={profForm.name}
            onChange={(e) => setProfForm({ ...profForm, name: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={profForm.email}
            onChange={(e) => setProfForm({ ...profForm, email: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Save Profile
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
