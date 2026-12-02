'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, GraduationCap, LogOut, Wallet, Award } from 'lucide-react';
import { studentService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

export function StudentPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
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

  return (
    <div className="kashi-container py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-sky-900 p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-10 w-10 text-sky-400" />
          <div>
            <h1 className="text-xl font-extrabold">{user?.name || 'Academy & Intern Portal'}</h1>
            <p className="text-xs text-sky-200">{dash?.student?.course || 'Certification & Industrial Training'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push('/student/login');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold hover:bg-white/20"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Available Courses</p>
          <p className="mt-1 text-2xl font-extrabold text-indigo-700">{dash?.coursesCount ?? courses.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> Fees Paid</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            ₹{Number(dash?.student?.paidAmount || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1"><Award className="h-3.5 w-3.5" /> Certificates</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{certs.length}</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <BookOpen className="h-4 w-4 text-indigo-600" /> Curriculum &amp; Modules
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-100 p-4">
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                {c.vertical}
              </span>
              <h3 className="mt-2 text-sm font-bold text-slate-900">{c.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{c.duration} Months • {c.totalClasses} Sessions</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

