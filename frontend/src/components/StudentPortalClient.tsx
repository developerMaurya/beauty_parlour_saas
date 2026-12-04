'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, GraduationCap, LogOut, Wallet, Award, LayoutDashboard } from 'lucide-react';
import { studentService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';

type StudentTab = 'overview' | 'courses' | 'certificates';

export function StudentPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'SOFTWARE' | 'COMPUTER'>('ALL');
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/student/login');
      return;
    }
    Promise.all([
      studentService.getDashboard(),
      studentService.getCourses(),
      studentService.getCertificates(),
    ])
      .then(([d, c, cert]) => {
        setDash(d.data);
        setCourses(Array.isArray(c.data) ? c.data : []);
        setCerts(Array.isArray(cert.data) ? cert.data : []);
      })
      .catch(() => undefined);
  }, [ready, user, router]);

  const handleLogout = () => {
    logout();
    router.push('/student/login');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC' }} className="pb-24 lg:pb-12">
      {/* Compact Sticky App Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex h-14 sm:h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/kashi-logo.png" alt="Kashi" className="h-8 w-auto object-contain" />
            <div className="leading-tight">
              <p className="text-xs font-extrabold text-[#15803D]">Kashi Academy &amp; Interns</p>
              <p className="text-[11px] font-medium text-[#6B7280]">{user?.name || 'Student Desk'}</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-1">
            {([
              { id: 'overview', label: 'Overview' },
              { id: 'courses', label: 'Curriculum' },
              { id: 'certificates', label: 'Certificates' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === item.id ? 'bg-[#15803D] text-white' : 'text-[#6B7280] hover:text-[#15803D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#15803D] transition hover:bg-[#ECFDF5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="kashi-container pt-5 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#1F2937]">
                {user?.name || 'Academy & Intern Portal'}
              </h1>
              <p className="text-xs text-[#6B7280]">
                {dash?.student?.course || 'Certification & Industrial Training'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#9c6306]">
            {dash?.student?.vertical === 'COMPUTER'
              ? 'Computer Course Learner'
              : dash?.student?.vertical === 'SOFTWARE'
                ? 'RB Software Intern'
                : 'Beauty Academy Learner'}
          </span>
        </div>

        {/* Service Quotas & Assigned Products (for Beauty Academy / Practical Tracks) */}
        {tab === 'overview' && Array.isArray(dash?.student?.serviceQuotas) && dash.student.serviceQuotas.length > 0 && (
          <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#15803D]">My Practice Service Limits ({dash.student.planName || 'Assigned Plan'})</h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {dash.student.serviceQuotas.map((q: any, idx: number) => (
                <div key={idx} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs">
                  <p className="font-bold text-[#1F2937]">{q.serviceName}</p>
                  <p className="mt-1 text-[#6B7280]">Remaining: <strong className="text-[#15803D]">{q.remainingLimit} / {q.totalLimit}</strong></p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(tab === 'overview' || tab === 'courses') && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-[#6B7280]">Available Courses</p>
              <p className="mt-1 text-2xl font-extrabold text-[#15803D]">{dash?.coursesCount ?? courses.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-[#6B7280]">
                <Wallet className="h-3.5 w-3.5 text-[#16A34A]" /> Fees Paid
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                ₹{Number(dash?.student?.paidAmount || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="col-span-2 md:col-span-1 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-[#6B7280]">
                <Award className="h-3.5 w-3.5 text-[#16A34A]" /> Certificates
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{certs.length}</p>
            </div>
          </div>
        )}

        {(tab === 'overview' || tab === 'courses') && (
          <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
                <BookOpen className="h-4 w-4 text-[#15803D]" /> Curriculum &amp; Modules
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'PARLOUR', 'SOFTWARE', 'COMPUTER'] as const).map((trk) => (
                  <button
                    key={trk}
                    type="button"
                    onClick={() => setCourseFilter(trk)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      courseFilter === trk ? 'bg-[#15803D] text-white' : 'border border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280]'
                    }`}
                  >
                    {trk === 'COMPUTER' ? 'Computer (CCC/Tally)' : trk}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2">
              {(courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)).map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                  <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold uppercase text-[#15803D]">
                    {c.vertical}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-[#1F2937]">{c.name}</h3>
                  <p className="mt-1 text-xs text-[#6B7280]">{c.duration} Months • {c.totalClasses} Sessions</p>
                </div>
              ))}
              {courses.length === 0 && (
                <p className="text-xs text-[#6B7280]">No modules assigned yet.</p>
              )}
            </div>
          </div>
        )}

        {(tab === 'overview' || tab === 'certificates') && (
          <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
              <Award className="h-4 w-4 text-[#16A34A]" /> Earned Certificates ({certs.length})
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {certs.map((cert: any, idx: number) => (
                <div key={cert.id || idx} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                  <p className="text-sm font-bold text-[#15803D]">{cert.title || cert.courseName || 'Completion Certificate'}</p>
                  <p className="mt-1 text-xs text-[#6B7280]">Issued: {cert.issuedAt || cert.date || 'Verified'}</p>
                </div>
              ))}
              {certs.length === 0 && (
                <p className="text-xs text-[#6B7280]">Certificates will appear here upon course completion.</p>
              )}
            </div>
          </div>
        )}
      </div>

      <MobileBottomNav
        items={[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard, active: tab === 'overview', onClick: () => setTab('overview') },
          { id: 'courses', label: 'Courses', icon: BookOpen, active: tab === 'courses', onClick: () => setTab('courses'), badge: courses.length || undefined },
          { id: 'certificates', label: 'Certs', icon: Award, active: tab === 'certificates', onClick: () => setTab('certificates'), badge: certs.length || undefined },
          { id: 'logout', label: 'Sign Out', icon: LogOut, onClick: handleLogout },
        ]}
      />
    </div>
  );
}

