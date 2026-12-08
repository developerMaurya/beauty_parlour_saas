'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle2,
  GraduationCap,
  LogOut,
  MapPin,
  MessageSquarePlus,
  PackageCheck,
  Receipt,
  Sparkles,
  Trash2,
  Tv,
  UserCheck,
} from 'lucide-react';
import { customerService, publicService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

export function CustomerPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'COMPUTER' | 'SOFTWARE'>('ALL');
  const [tab, setTab] = useState<'bookings' | 'bills' | 'packages' | 'training' | 'requests'>('bookings');
  const [liveTokenInfo, setLiveTokenInfo] = useState<{ currentServing: string | null } | null>(null);
  const [reqSubject, setReqSubject] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [addrForm, setAddrForm] = useState({ label: 'Home', street: '', city: 'Varanasi', pincode: '221005' });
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
    if (!reqSubject.trim()) return;
    await customerService.createRequest({ subject: reqSubject, description: reqDesc });
    setReqSubject('');
    setReqDesc('');
    setMsg('Support / customization request submitted!');
    loadPortal();
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!addrForm.street.trim()) return;
    await customerService.addAddress(addrForm);
    setAddrForm({ label: 'Home', street: '', city: 'Varanasi', pincode: '221005' });
    setMsg('Saved address updated!');
    loadPortal();
  }

  const appointments = dash?.appointments || [];
  const bills = dash?.bills || [];
  const totalPaid = bills.reduce((sum: number, b: any) => sum + Number(b.paidAmount || 0), 0);

  return (
    <div style={{ minHeight: '100vh', background: '#F8F5F0' }} className="pb-24 lg:pb-12">
      <div className="kashi-container py-6 sm:py-10 space-y-5">
        {/* Executive Noir Client Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#09090B] p-6 text-white shadow-xl">
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm">
              <img src="/kashi-logo.png" alt="Kashi" className="h-full w-auto object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black text-white m-0">{user?.name || 'VIP Client Lounge'}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <UserCheck className="h-3 w-3" /> {dash?.customer?.loyaltyPoints ?? 0} Loyalty Pts
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-300 m-0">
                Now Serving Queue: <strong className="text-white">{liveTokenInfo?.currentServing || 'Next Available'}</strong> • Appointments, GST Invoices &amp; Support
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/live-queue"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white no-underline hover:bg-white/20"
            >
              <Tv className="h-3.5 w-3.5" /> Live Queue
            </Link>
            <Link
              href="/book"
              className="rounded-xl bg-white px-4 py-2 text-xs font-black text-[#09090B] no-underline transition hover:bg-zinc-100"
            >
              + Book Slot
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white cursor-pointer hover:bg-white/20"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Client KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'My Bookings', value: appointments.length },
            { label: 'Total Billed Paid', value: `₹${totalPaid.toLocaleString('en-IN')}` },
            { label: 'Active Packages', value: packages.length },
            { label: 'Support Tickets', value: requests.length },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
              <p className="text-[11px] font-bold uppercase text-zinc-500 m-0">{k.label}</p>
              <p className="mt-1 text-2xl font-black text-[#09090B] m-0">{k.value}</p>
            </div>
          ))}
        </div>

        {/* 5-Tab Client Navigation */}
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'bookings', label: `Appointments & Tokens (${appointments.length})`, icon: Calendar },
            { id: 'bills', label: `GST Invoices (${bills.length})`, icon: Receipt },
            { id: 'packages', label: `Packages & Addresses (${addresses.length})`, icon: PackageCheck },
            { id: 'training', label: `Academy & Career (${courses.length})`, icon: GraduationCap },
            { id: 'requests', label: `Support & Tickets (${requests.length})`, icon: MessageSquarePlus },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer transition ${
                  active ? 'bg-[#09090B] text-white border-0' : 'border border-[#E6E0D5] bg-white text-[#09090B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        {msg && (
          <div className="rounded-xl bg-[#09090B] px-4 py-3 text-xs font-bold text-white flex justify-between items-center">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-black cursor-pointer">✕</button>
          </div>
        )}

        {tab === 'bookings' && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
              <Calendar className="h-4 w-4" /> My Appointments &amp; Live Tokens
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              {appointments.map((a: any) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5">
                  <div>
                    <span className="rounded-md bg-[#09090B] px-2.5 py-0.5 font-extrabold text-white">
                      {a.tokenDisplay || a.appointmentNumber}
                    </span>
                    <span className="ml-2 font-semibold text-zinc-500">{a.branch?.name || 'Flagship Salon'}</span>
                    <p className="mt-1.5 font-bold text-[#09090B] m-0">{a.date} • {a.scheduledStartTime} • Stylist: {a.staff?.name || 'Senior Artist'}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full border border-[#E6E0D5] bg-white px-3 py-1 font-bold uppercase text-[#09090B]">
                      {(a.queueStatus || a.status || 'CONFIRMED').replace(/_/g, ' ')}
                    </span>
                    <p className="mt-1 font-black text-[#09090B] m-0">₹{Number(a.totalAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
              {appointments.length === 0 && (
                <p className="flex items-center gap-1.5 text-zinc-500">
                  <Sparkles className="h-4 w-4" /> No appointments yet. Book your first luxury session!
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'bills' && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
              <Receipt className="h-4 w-4" /> My Product &amp; Service GST Invoices
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              {bills.map((b: any) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5">
                  <div>
                    <strong className="text-[#09090B]">{b.billNumber}</strong> • <span className="uppercase">{b.billType}</span>
                    <p className="mt-1 text-zinc-500 m-0">{(b.items || []).map((i: any) => `${i.name} x${i.quantity}`).join(', ') || 'Salon Invoice'}</p>
                  </div>
                  <div className="text-right">
                    <strong className="text-sm text-[#09090B]">₹{Number(b.paidAmount).toLocaleString('en-IN')}</strong>
                    <p className="text-[11px] uppercase text-zinc-500 m-0">{b.paymentMethod} • {b.paymentStatus}</p>
                  </div>
                </div>
              ))}
              {bills.length === 0 && <p className="text-xs text-zinc-500">No invoices recorded yet.</p>}
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h2 className="text-base font-black text-[#09090B] m-0">Purchased Salon Packages ({packages.length})</h2>
              {packages.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3 text-xs">
                  <strong>{p.package?.name || 'Service Package'}</strong> • Remaining Sessions: {p.remainingServices ?? 'Active'}
                </div>
              ))}
              {packages.length === 0 && <p className="text-xs text-zinc-500">No active packages yet.</p>}
            </div>

            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
                <MapPin className="h-4 w-4" /> Saved Addresses ({addresses.length})
              </h2>
              <form onSubmit={addAddress} className="grid grid-cols-2 gap-2">
                <input placeholder="Label (Home/Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
                <input placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
                <input required placeholder="Full Street / Locality Address" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="col-span-2 rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
                <button type="submit" className="col-span-2 rounded-xl bg-[#09090B] border-0 py-2 text-xs font-extrabold text-white cursor-pointer">+ Save Address</button>
              </form>
              {addresses.map((ad) => (
                <div key={ad.id} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3 text-xs flex justify-between items-center">
                  <span><strong>{ad.label}:</strong> {ad.street}, {ad.city} {ad.pincode}</span>
                  <button type="button" onClick={() => { customerService.deleteAddress(ad.id).then(loadPortal); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'training' && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
                  <GraduationCap className="h-4 w-4" /> Skill &amp; Career Training Programs
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 m-0">
                  Beauty Parlour Academy, Computer Training &amp; Software Internships
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'PARLOUR', 'COMPUTER', 'SOFTWARE'] as const).map((trk) => (
                  <button
                    key={trk}
                    type="button"
                    onClick={() => setCourseFilter(trk)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold border-0 cursor-pointer ${
                      courseFilter === trk ? 'bg-[#09090B] text-white' : 'bg-[#F8F5F0] text-zinc-600'
                    }`}
                  >
                    {trk === 'COMPUTER' ? 'Computer' : trk}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {(courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)).map((c) => (
                <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">{c.vertical}</span>
                      <span className="mono-num text-sm font-black text-[#09090B]">₹{Number(c.fee).toLocaleString('en-IN')}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-[#09090B] m-0">{c.name}</h3>
                    <p className="mt-1 text-xs text-zinc-500 m-0">{c.duration} Months • {c.totalClasses} Sessions</p>
                    {Array.isArray(c.skills) && c.skills.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {c.skills.map((sk: string) => (
                          <span key={sk} className="inline-flex items-center gap-1 rounded-md border border-[#E6E0D5] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#09090B]">
                            <CheckCircle2 className="h-3 w-3" /> {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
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
                    className="rounded-xl bg-[#09090B] text-white mt-4 border-0 py-2.5 text-xs font-extrabold cursor-pointer"
                  >
                    Request Training Admission
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'requests' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <form onSubmit={submitSupport} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit">
              <h2 className="text-base font-black text-[#09090B] m-0">Submit Support or Callback Request</h2>
              <input required placeholder="Subject (e.g. Reschedule bridal trial)" value={reqSubject} onChange={(e) => setReqSubject(e.target.value)} className="w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3.5 py-2.5 text-xs" />
              <textarea rows={3} placeholder="Details..." value={reqDesc} onChange={(e) => setReqDesc(e.target.value)} className="w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3.5 py-2.5 text-xs" />
              <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer">Send Request</button>
            </form>

            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h2 className="text-base font-black text-[#09090B] m-0">My Submitted Tickets ({requests.length})</h2>
              {requests.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3 text-xs flex justify-between items-center">
                  <div>
                    <strong className="text-[#09090B]">{r.ticketNumber || 'TICKET'} • {r.subject}</strong>
                    <div className="text-zinc-500 mt-0.5">{r.description}</div>
                  </div>
                  <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">{r.status}</span>
                </div>
              ))}
              {requests.length === 0 && <p className="text-xs text-zinc-500">No support requests submitted yet.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
