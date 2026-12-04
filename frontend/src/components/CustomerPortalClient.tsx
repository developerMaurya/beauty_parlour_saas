'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, LogOut, Sparkles, UserCheck, Receipt, Tv, MessageSquarePlus, GraduationCap, CheckCircle2 } from 'lucide-react';
import { customerService, publicService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

export function CustomerPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'COMPUTER' | 'SOFTWARE'>('ALL');
  const [tab, setTab] = useState<'bookings' | 'bills' | 'training' | 'requests'>('bookings');
  const [liveTokenInfo, setLiveTokenInfo] = useState<{ currentServing: string | null } | null>(null);
  const [reqSubject, setReqSubject] = useState('');
  const [reqDesc, setReqDesc] = useState('');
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
    const [res, crs] = await Promise.all([
      customerService.getDashboard().catch(() => null),
      publicService.getCourses().catch(() => null),
    ]);
    if (crs?.data?.courses) {
      setCourses(Array.isArray(crs.data.courses) ? crs.data.courses : []);
    }
    if (res?.data) {
      setDash(res.data);
      const phone = res.data?.customer?.phone;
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

  const appointments = dash?.appointments || [];
  const bills = dash?.bills || [];

  return (
    <div className="kashi-container py-6 sm:py-10 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5E7EB] bg-gradient-to-br from-[#09090B] via-[#09090B] to-[#09090B] p-5 sm:p-6 text-white shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm">
            <img src="/kashi-logo.png" alt="Kashi" className="h-full w-auto object-contain" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white">{user?.name || 'VIP Client'}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAFAFA] px-2.5 py-0.5 text-[11px] font-bold text-[#9c6306]">
                <UserCheck className="h-3 w-3" /> {dash?.customer?.loyaltyPoints ?? 0} pts
              </span>
            </div>
            <p className="mt-0.5 text-xs text-white/75">
              Now Serving Token: <strong className="text-[#E4E4E7]">{liveTokenInfo?.currentServing || 'Next Ready'}</strong> • Bookings, Bills &amp; Live Tracking
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/live-queue"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white no-underline hover:bg-white/20"
          >
            <Tv className="h-3.5 w-3.5 text-[#E4E4E7]" /> Track Queue
          </Link>
          <Link
            href="/book"
            className="rounded-xl bg-[#18181B] px-4 py-2 text-xs font-extrabold text-white no-underline transition hover:bg-[#09090B]"
          >
            New Booking
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/');
            }}
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="mt-5 flex flex-wrap gap-2">
        {([
          { id: 'bookings', label: `Appointments & Tokens (${appointments.length})`, icon: Calendar },
          { id: 'bills', label: `My Bills & Purchases (${bills.length})`, icon: Receipt },
          { id: 'training', label: `Training & Courses (${courses.length})`, icon: GraduationCap },
          { id: 'requests', label: 'Help & Callback Request', icon: MessageSquarePlus },
        ] as const).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active ? 'bg-[#09090B] text-white' : 'border border-[#E5E7EB] bg-white text-[#09090B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {item.label}
            </button>
          );
        })}
      </div>

      {msg && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">{msg}</div>}

      {tab === 'bookings' && (
        <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
            <Calendar className="h-4 w-4 text-[#18181B]" /> My Appointments &amp; Live Tokens
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {appointments.map((a: any) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                <div>
                  <span className="rounded-md bg-[#09090B] px-2.5 py-0.5 font-extrabold text-white">
                    {a.tokenDisplay || a.appointmentNumber}
                  </span>
                  <span className="ml-2 font-semibold text-[#6B7280]">{a.branch?.name || 'Flagship Salon'}</span>
                  <p className="mt-1.5 font-bold text-[#1F2937]">{a.date} • {a.scheduledStartTime} • Stylist: {a.staff?.name || 'Assigned Senior Artist'}</p>
                </div>
                <div className="text-right">
                  <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 font-bold uppercase text-[#09090B]">
                    {(a.queueStatus || a.status || 'CONFIRMED').replace(/_/g, ' ')}
                  </span>
                  <p className="mt-1 font-extrabold text-[#09090B]">₹{Number(a.totalAmount || 0)}</p>
                </div>
              </div>
            ))}
            {appointments.length === 0 && (
              <p className="flex items-center gap-1.5 text-[#6B7280]">
                <Sparkles className="h-4 w-4 text-[#18181B]" /> No appointments yet. Book your first luxury session!
              </p>
            )}
          </div>
        </div>
      )}

      {tab === 'bills' && (
        <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
            <Receipt className="h-4 w-4 text-[#18181B]" /> My Product &amp; Service Invoices
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {bills.map((b: any) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                <div>
                  <strong className="text-[#09090B]">{b.billNumber}</strong> • <span className="uppercase">{b.billType}</span>
                  <p className="mt-1 text-[#6B7280]">{(b.items || []).map((i: any) => `${i.name} x${i.quantity}`).join(', ') || 'Salon Invoice'}</p>
                </div>
                <div className="text-right">
                  <strong className="text-sm text-[#09090B]">₹{Number(b.paidAmount)}</strong>
                  <p className="text-[11px] uppercase text-[#6B7280]">{b.paymentMethod} • {b.paymentStatus}</p>
                </div>
              </div>
            ))}
            {bills.length === 0 && <p className="text-[#6B7280]">No invoices recorded yet.</p>}
          </div>
        </div>
      )}

      {tab === 'training' && (
        <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
                <GraduationCap className="h-4 w-4 text-[#18181B]" /> Exclusive Skill &amp; Career Training Programs
              </h2>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Beauty Parlour Academy, Computer Training (CCC, Tally Prime GST, ADCA) &amp; Software Internships
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'PARLOUR', 'COMPUTER', 'SOFTWARE'] as const).map((trk) => (
                <button
                  key={trk}
                  type="button"
                  onClick={() => setCourseFilter(trk)}
                  className={`rounded-lg px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    courseFilter === trk ? 'bg-[#09090B] text-white border-0' : 'border border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280]'
                  }`}
                >
                  {trk === 'COMPUTER' ? 'Computer' : trk}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)).map((c) => (
              <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#F4F4F5] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#09090B]">
                      {c.vertical}
                    </span>
                    <span className="mono-num text-sm font-extrabold text-[#09090B]">₹{Number(c.fee).toLocaleString('en-IN')}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold text-[#1F2937]">{c.name}</h3>
                  <p className="mt-1 text-xs text-[#6B7280]">{c.duration} Months • {c.totalClasses} Sessions</p>
                  {Array.isArray(c.skills) && c.skills.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {c.skills.map((sk: string) => (
                        <span key={sk} className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#1F2937]">
                          <CheckCircle2 className="h-3 w-3 text-[#18181B]" /> {sk}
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
                      description: `Interested in ${c.vertical} training program "${c.name}" (Fee ₹${c.fee}). Please share batch timing.`,
                    });
                    setMsg(`Admission request sent for "${c.name}"! Our coordinator will call you.`);
                    loadPortal();
                  }}
                  className="kashi-btn-primary mt-4 border-0 py-2 text-xs font-bold cursor-pointer"
                >
                  Request Training Admission
                </button>
              </div>
            ))}
            {courses.length === 0 && <p className="text-xs text-[#6B7280]">No training courses loaded yet.</p>}
          </div>
        </div>
      )}

      {tab === 'requests' && (
        <form onSubmit={submitSupport} className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm space-y-3">
          <h2 className="text-base font-extrabold text-[#1F2937]">Submit Feedback or Booking Change Request</h2>
          <input required placeholder="Subject (e.g. Reschedule bridal trial)" value={reqSubject} onChange={(e) => setReqSubject(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <textarea rows={3} placeholder="Details..." value={reqDesc} onChange={(e) => setReqDesc(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <button type="submit" className="kashi-btn-primary border-0 px-5 py-2.5 text-xs cursor-pointer">Send Request</button>
        </form>
      )}
    </div>
  );
}

