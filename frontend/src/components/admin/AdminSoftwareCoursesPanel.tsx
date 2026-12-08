'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Monitor, Server, Trash2, Edit3, ExternalLink } from 'lucide-react';
import { adminService, verticalsService, verticalsOpsService } from '@/services/apiServices';

export type SoftwareSubTab = 'projects' | 'services' | 'courses';

interface Props {
  projects: any[];
  softwareServices: any[];
  softwareInquiries: any[];
  courses: any[];
  initialSubTab?: SoftwareSubTab;
  onSubTabChange?: (sub: SoftwareSubTab) => void;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminSoftwareCoursesPanel({
  projects,
  softwareServices,
  softwareInquiries,
  courses,
  initialSubTab = 'projects',
  onSubTabChange,
  onRefresh,
  setMsg,
}: Props) {
  const [sub, setSub] = useState<SoftwareSubTab>(initialSubTab);

  const [internships, setInternships] = useState<{ programs: any[]; contracts: any[] }>({ programs: [], contracts: [] });
  const [tests, setTests] = useState<any[]>([]);
  const [internForm, setInternForm] = useState({ title: '', pricingModel: 'Free Training', durationLabel: '6 Months' });
  const [testForm, setTestForm] = useState({ courseId: '', title: '', totalMarks: '100', passingMarks: '40' });

  useEffect(() => {
    setSub(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    Promise.allSettled([
      verticalsOpsService.listSoftwareInternships(),
      verticalsOpsService.listAcademyTests(),
    ]).then(([iRes, tRes]) => {
      if (iRes.status === 'fulfilled' && iRes.value?.data) setInternships(iRes.value.data);
      if (tRes.status === 'fulfilled' && Array.isArray(tRes.value?.data)) setTests(tRes.value.data);
    });
  }, []);

  function changeSub(next: SoftwareSubTab) {
    setSub(next);
    onSubTabChange?.(next);
  }

  const [projForm, setProjForm] = useState({
    id: '',
    name: '',
    categoryName: 'Enterprise SaaS',
    clientIndustry: '',
    price: '95000',
    redirectUrl: '',
    description: '',
  });

  const [srvForm, setSrvForm] = useState({
    id: '',
    name: '',
    priceRange: '₹25,000 - ₹1,50,000',
    description: '',
  });

  const [courseForm, setCourseForm] = useState({
    name: '',
    vertical: 'COMPUTER',
    category: 'Computer Training',
    duration: '3',
    totalClasses: '36',
    fee: '4500',
    skillsText: 'MS Office, Tally Prime, Internet',
  });

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    if (projForm.id) {
      await verticalsService.updateSoftwareProject(projForm.id, {
        name: projForm.name,
        categoryName: projForm.categoryName,
        clientIndustry: projForm.clientIndustry,
        price: Number(projForm.price || 0),
        redirectUrl: projForm.redirectUrl.trim(),
        description: projForm.description,
      });
      setMsg('Software project updated!');
    } else {
      await verticalsService.createSoftwareProject({
        name: projForm.name,
        categoryName: projForm.categoryName,
        clientIndustry: projForm.clientIndustry,
        price: Number(projForm.price || 0),
        redirectUrl: projForm.redirectUrl.trim(),
        description: projForm.description,
      });
      setMsg('Software project published!');
    }
    setProjForm({ id: '', name: '', categoryName: 'Enterprise SaaS', clientIndustry: '', price: '95000', redirectUrl: '', description: '' });
    onRefresh();
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (srvForm.id) {
      await verticalsService.updateSoftwareService(srvForm.id, {
        name: srvForm.name,
        priceRange: srvForm.priceRange,
        description: srvForm.description,
      });
      setMsg('Software service updated!');
    } else {
      await verticalsService.createSoftwareService({
        name: srvForm.name,
        priceRange: srvForm.priceRange,
        description: srvForm.description,
      });
      setMsg('Software service created!');
    }
    setSrvForm({ id: '', name: '', priceRange: '₹25,000 - ₹1,50,000', description: '' });
    onRefresh();
  }

  async function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    await adminService.createCourse({
      ...courseForm,
      duration: Number(courseForm.duration || 3),
      totalClasses: Number(courseForm.totalClasses || 36),
      fee: Number(courseForm.fee || 0),
      skills: courseForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setCourseForm({ name: '', vertical: 'COMPUTER', category: 'Computer Training', duration: '3', totalClasses: '36', fee: '4500', skillsText: '' });
    setMsg('Training course created!');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'projects' as SoftwareSubTab, label: `Software Projects (${projects.length})`, icon: Code2 },
          { id: 'services' as SoftwareSubTab, label: `Software Services (${softwareServices.length})`, icon: Server },
          { id: 'courses' as SoftwareSubTab, label: `Courses & Tech Leads (${courses.length} / ${softwareInquiries.length})`, icon: Monitor },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => changeSub(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* PROJECTS */}
      {sub === 'projects' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form onSubmit={handleSaveProject} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <Code2 size={15} /> {projForm.id ? 'Edit Software Project' : 'Add RB Software Project'}
            </h3>
            <input required placeholder="Project Name *" value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Industry (Retail/Medical)" value={projForm.clientIndustry} onChange={(e) => setProjForm({ ...projForm, clientIndustry: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="number" placeholder="Price ₹" value={projForm.price} onChange={(e) => setProjForm({ ...projForm, price: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input placeholder="Category (Enterprise SaaS / ERP)" value={projForm.categoryName} onChange={(e) => setProjForm({ ...projForm, categoryName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="url" placeholder="Live Project Redirect URL (https://...)" value={projForm.redirectUrl} onChange={(e) => setProjForm({ ...projForm, redirectUrl: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <textarea rows={3} placeholder="Short description..." value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                {projForm.id ? 'Update Project' : 'Save Project'}
              </button>
              {projForm.id && (
                <button type="button" onClick={() => setProjForm({ id: '', name: '', categoryName: 'Enterprise SaaS', clientIndustry: '', price: '95000', redirectUrl: '', description: '' })} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">RB Software Builds &amp; Products ({projects.length})</h3>
            {projects.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div>
                  <strong className="text-[#09090B]">{p.name}</strong> • <span className="mono-num font-bold text-emerald-700">₹{Number(p.price || 0).toLocaleString('en-IN')}</span>
                  <div className="text-[11px] text-zinc-600">
                    {p.categoryName} {p.clientIndustry ? `• ${p.clientIndustry}` : ''}
                    {p.redirectUrl && (
                      <a href={p.redirectUrl} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-0.5 font-bold text-indigo-700 underline">
                        Open Live Site <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                  {p.description && <div className="text-[11px] text-zinc-500 mt-0.5">{p.description}</div>}
                </div>
                <div className="inline-flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setProjForm({
                        id: p.id,
                        name: p.name || '',
                        categoryName: p.categoryName || 'Enterprise SaaS',
                        clientIndustry: p.clientIndustry || '',
                        price: String(Number(p.price || 0)),
                        redirectUrl: p.redirectUrl || '',
                        description: p.description || '',
                      })
                    }
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"
                  >
                    <Edit3 size={12} />
                  </button>
                  <button type="button" onClick={async () => { await verticalsService.deleteSoftwareProject(p.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SOFTWARE SERVICES */}
      {sub === 'services' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form onSubmit={handleSaveService} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <Server size={15} /> {srvForm.id ? 'Edit Software Service' : 'Add Software Service'}
            </h3>
            <input required placeholder="Service Name * (e.g. Custom ERP / Mobile App)" value={srvForm.name} onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Price Range (e.g. ₹25,000 - ₹1,50,000)" value={srvForm.priceRange} onChange={(e) => setSrvForm({ ...srvForm, priceRange: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <textarea rows={3} placeholder="Service scope & deliverables..." value={srvForm.description} onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                {srvForm.id ? 'Update Service' : 'Add Software Service'}
              </button>
              {srvForm.id && (
                <button type="button" onClick={() => setSrvForm({ id: '', name: '', priceRange: '', description: '' })} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Active Software Development Services ({softwareServices.length})</h3>
            {softwareServices.length === 0 ? (
              <p className="text-xs text-zinc-500 m-0">No software services added yet.</p>
            ) : (
              softwareServices.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                  <div>
                    <strong className="text-[#09090B]">{s.name}</strong> {s.priceRange && <span className="ml-2 rounded bg-[#09090B] px-2 py-0.5 text-[10px] font-bold text-white">{s.priceRange}</span>}
                    {s.description && <div className="text-[11px] text-zinc-600 mt-1">{s.description}</div>}
                  </div>
                  <div className="inline-flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSrvForm({ id: s.id, name: s.name || '', priceRange: s.priceRange || '', description: s.description || '' })}
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button type="button" onClick={async () => { await verticalsService.deleteSoftwareService(s.id); setMsg('Service deleted'); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* COURSES & LEADS */}
      {sub === 'courses' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <form onSubmit={handleAddCourse} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <Monitor size={15} /> Add Computer / Tech Course
              </h3>
              <input required placeholder="Course Name (e.g. Next.js + NestJS)" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={courseForm.vertical} onChange={(e) => setCourseForm({ ...courseForm, vertical: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                  <option value="COMPUTER">Computer Training</option>
                  <option value="SOFTWARE">RB Software Engineering</option>
                </select>
                <input type="number" placeholder="Fee ₹" value={courseForm.fee} onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <input placeholder="Skills (comma separated)" value={courseForm.skillsText} onChange={(e) => setCourseForm({ ...courseForm, skillsText: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Publish Course</button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0">Courses ({courses.length}) &amp; Software Inquiries ({softwareInquiries.length})</h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {courses.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                    <div>
                      <span className="rounded bg-[#09090B] px-2 py-0.5 text-[10px] font-bold text-white">{c.vertical}</span>
                      <div className="font-bold text-[#09090B] mt-1">{c.name}</div>
                      <div className="text-[11px] text-zinc-500">{c.duration}m • {c.totalClasses} classes • ₹{Number(c.fee)}</div>
                    </div>
                    <button type="button" onClick={async () => { await adminService.deleteCourse(c.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-2 border-t border-zinc-100">
                {softwareInquiries.map((inq) => (
                  <div key={inq.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs">
                    <div>
                      <strong>{inq.clientName} ({inq.phone})</strong> • {inq.projectType}
                      <div className="text-[11px] text-zinc-600">{inq.details}</div>
                    </div>
                    <select value={inq.status} onChange={async (e) => { await verticalsService.updateSoftwareInquiry(inq.id, e.target.value); onRefresh(); }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold">
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="PROPOSAL_SENT">PROPOSAL_SENT</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 pt-3 border-t border-zinc-200 sm:grid-cols-2">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!internForm.title.trim()) return;
                    await verticalsOpsService.createInternshipProgram(internForm);
                    const res = await verticalsOpsService.listSoftwareInternships();
                    setInternships(res.data || { programs: [], contracts: [] });
                    setInternForm({ title: '', pricingModel: 'Free Training', durationLabel: '6 Months' });
                    setMsg('Internship program published');
                  }}
                  className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-3 space-y-2"
                >
                  <div className="text-xs font-extrabold text-[#09090B]">
                    Industrial Internships ({internships.programs?.length || 0} Programs • {internships.contracts?.length || 0} Contracts)
                  </div>
                  <input required placeholder="Program Title" value={internForm.title} onChange={(e) => setInternForm({ ...internForm, title: e.target.value })} className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs" />
                  <div className="flex gap-2">
                    <select value={internForm.pricingModel} onChange={(e) => setInternForm({ ...internForm, pricingModel: e.target.value })} className="flex-1 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs">
                      <option value="Free Training">Free Training</option>
                      <option value="Paid Internship">Paid Internship</option>
                      <option value="Stipend-Earning Trainee">Stipend-Earning</option>
                    </select>
                    <button type="submit" className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer">+ Program</button>
                  </div>
                </form>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const cid = testForm.courseId || courses[0]?.id;
                    if (!cid || !testForm.title.trim()) return;
                    await verticalsOpsService.createAcademyTest({
                      courseId: cid,
                      title: testForm.title,
                      totalMarks: Number(testForm.totalMarks || 100),
                      passingMarks: Number(testForm.passingMarks || 40),
                    });
                    const res = await verticalsOpsService.listAcademyTests();
                    setTests(res.data || []);
                    setTestForm({ ...testForm, title: '' });
                    setMsg('Course exam/test added');
                  }}
                  className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-3 space-y-2"
                >
                  <div className="text-xs font-extrabold text-[#09090B]">
                    Exams &amp; Marks Desk ({tests.length} Tests)
                  </div>
                  <input required placeholder="Exam Title (e.g., Full Stack Assessment)" value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs" />
                  <div className="flex gap-2">
                    <select value={testForm.courseId} onChange={(e) => setTestForm({ ...testForm, courseId: e.target.value })} className="flex-1 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs">
                      <option value="">Select Course</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <button type="submit" className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer">+ Exam</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
