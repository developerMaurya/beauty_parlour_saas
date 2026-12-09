'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Monitor, Server, Trash2, Edit3, ExternalLink, Plus } from 'lucide-react';
import { adminService, verticalsService, verticalsOpsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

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
  const [modalKind, setModalKind] = useState<null | 'project' | 'service' | 'course'>(null);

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
    domainName: '',
    redirectUrl: '',
    hostingProvider: 'Next.js 15 + Tailwind CSS + NestJS Cloud',
    licenseType: 'SaaS Subscription',
    status: 'LIVE_PRODUCTION',
    price: '95000',
    amcFee: '12000',
    imageUrl: '',
    services: [] as string[],
    features: [] as string[],
    description: '',
  });

  const EMPTY_PROJ_FORM = {
    id: '',
    name: '',
    categoryName: 'Enterprise SaaS',
    clientIndustry: '',
    domainName: '',
    redirectUrl: '',
    hostingProvider: 'Next.js 15 + Tailwind CSS + NestJS Cloud',
    licenseType: 'SaaS Subscription',
    status: 'LIVE_PRODUCTION',
    price: '95000',
    amcFee: '12000',
    imageUrl: '',
    services: [] as string[],
    features: [] as string[],
    description: '',
  };

  const [srvForm, setSrvForm] = useState({
    id: '',
    name: '',
    priceRange: '₹25,000 - ₹1,50,000',
    approxTime: '2–6 Weeks',
    techStack: 'Next.js 15, NestJS, Prisma & PostgreSQL',
    imageUrl: '',
    features: [] as string[],
    description: '',
  });

  const [courseForm, setCourseForm] = useState({
    name: '',
    vertical: 'COMPUTER',
    category: 'Computer Training',
    duration: '3',
    totalClasses: '36',
    fee: '4500',
    imageUrl: '',
    skillsText: 'MS Office, Tally Prime, Internet',
  });

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    const cleanRedirect = projForm.redirectUrl.trim() || projForm.domainName.trim();
    const payload = {
      name: projForm.name,
      categoryName: projForm.categoryName,
      clientIndustry: projForm.clientIndustry,
      domainName: projForm.domainName.trim(),
      redirectUrl: cleanRedirect,
      hostingProvider: projForm.hostingProvider.trim(),
      licenseType: projForm.licenseType,
      status: projForm.status,
      price: Number(projForm.price || 0),
      amcFee: Number(projForm.amcFee || 0),
      imageUrl: projForm.imageUrl,
      services: projForm.services,
      features: projForm.features,
      description: projForm.description,
    };
    if (projForm.id) {
      await verticalsService.updateSoftwareProject(projForm.id, payload);
      setMsg('Software project updated & synced to public website!');
    } else {
      await verticalsService.createSoftwareProject(payload);
      setMsg('Software project published with live domain redirect!');
    }
    setProjForm(EMPTY_PROJ_FORM);
    setModalKind(null);
    onRefresh();
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: srvForm.name,
      priceRange: srvForm.priceRange,
      approxTime: srvForm.approxTime,
      techStack: srvForm.techStack,
      imageUrl: srvForm.imageUrl,
      features: srvForm.features,
      description: srvForm.description,
    };
    if (srvForm.id) {
      await verticalsService.updateSoftwareService(srvForm.id, payload);
      setMsg('Software service updated!');
    } else {
      await verticalsService.createSoftwareService(payload);
      setMsg('Software service created!');
    }
    setSrvForm({ id: '', name: '', priceRange: '₹25,000 - ₹1,50,000', approxTime: '2–6 Weeks', techStack: 'Next.js 15, NestJS, Prisma & PostgreSQL', imageUrl: '', features: [], description: '' });
    setModalKind(null);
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
    setCourseForm({ name: '', vertical: 'COMPUTER', category: 'Computer Training', duration: '3', totalClasses: '36', fee: '4500', imageUrl: '', skillsText: '' });
    setModalKind(null);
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
        <ModernDataList
          title="RB Software Builds & Live SaaS Products"
          subtitle="Published web/mobile builds with external live project redirects"
          rows={projects}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.name || ''} ${p.categoryName || ''} ${p.clientIndustry || ''} ${p.redirectUrl || ''}`}
          headerRight={
            <button
              type="button"
              onClick={() => {
                setProjForm(EMPTY_PROJ_FORM);
                setModalKind('project');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
            >
              <Plus size={14} /> Add Software Project
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Project & Category',
              sortValue: (p) => p.name || '',
              render: (p) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{p.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">
                    {p.categoryName} {p.clientIndustry ? `• ${p.clientIndustry}` : ''}
                    {p.domainName ? ` • ${p.domainName}` : ''}
                    {p.redirectUrl && (
                      <a href={p.redirectUrl} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-0.5 font-bold text-indigo-700 underline">
                        Open Live Domain <ExternalLink size={10} />
                      </a>
                    )}
                  </p>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Package Rate',
              sortValue: (p) => Number(p.price || 0),
              render: (p) => <span className="mono-num font-bold text-emerald-700">₹{Number(p.price || 0).toLocaleString('en-IN')}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                  {p.status || 'LIVE_PRODUCTION'}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProjForm({
                        id: p.id,
                        name: p.name || '',
                        categoryName: p.categoryName || 'Enterprise SaaS',
                        clientIndustry: p.clientIndustry || '',
                        domainName: p.domainName || '',
                        redirectUrl: p.redirectUrl || '',
                        hostingProvider: p.hostingProvider || 'Next.js 15 + Tailwind CSS + NestJS Cloud',
                        licenseType: p.licenseType || 'SaaS Subscription',
                        status: p.status || 'LIVE_PRODUCTION',
                        price: String(Number(p.price || 0)),
                        amcFee: String(Number(p.amcFee || 0)),
                        imageUrl: p.imageUrl || '',
                        services: Array.isArray(p.services) ? p.services : [],
                        features: Array.isArray(p.features) ? p.features : [],
                        description: p.description || '',
                      });
                      setModalKind('project');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button type="button" onClick={async () => { await verticalsService.deleteSoftwareProject(p.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* SOFTWARE SERVICES */}
      {sub === 'services' && (
        <ModernDataList
          title="Active Software Development Services"
          subtitle="Service tiers, custom ERP/SaaS quotes & retainer plans"
          rows={softwareServices}
          getRowId={(s) => s.id}
          searchKeys={(s) => `${s.name || ''} ${s.priceRange || ''} ${s.description || ''}`}
          headerRight={
            <button
              type="button"
              onClick={() => {
                setSrvForm({ id: '', name: '', priceRange: '₹25,000 - ₹1,50,000', approxTime: '2–6 Weeks', techStack: 'Next.js 15, NestJS, Prisma & PostgreSQL', imageUrl: '', features: [], description: '' });
                setModalKind('service');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
            >
              <Plus size={14} /> Add Software Service
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Service Name',
              sortValue: (s) => s.name || '',
              render: (s) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{s.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{s.description}</p>
                </div>
              ),
            },
            {
              key: 'range',
              label: 'Price Range',
              render: (s) => <span className="mono-num font-bold text-[#09090B]">{s.priceRange || 'Custom Quote'}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ACTIVE</span>,
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (s) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSrvForm({
                        id: s.id,
                        name: s.name || '',
                        priceRange: s.priceRange || '',
                        approxTime: s.approxTime || '2–6 Weeks',
                        techStack: s.techStack || 'Next.js 15, NestJS & PostgreSQL',
                        imageUrl: s.imageUrl || '',
                        features: Array.isArray(s.features) ? s.features : [],
                        description: s.description || '',
                      });
                      setModalKind('service');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button type="button" onClick={async () => { await verticalsService.deleteSoftwareService(s.id); setMsg('Service deleted'); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* COURSES & LEADS */}
      {sub === 'courses' && (
        <div className="space-y-4">
          <ModernDataList
            title="Computer & Tech Training Courses"
            subtitle="Full-stack coding, cloud cohorts & digital certification tracks"
            rows={courses}
            getRowId={(c) => c.id}
            searchKeys={(c) => `${c.name || ''} ${c.vertical || ''} ${c.category || ''}`}
            headerRight={
              <button
                type="button"
                onClick={() => setModalKind('course')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
              >
                <Plus size={14} /> Add Tech Course
              </button>
            }
            columns={[
              {
                key: 'name',
                label: 'Course & Track',
                render: (c) => (
                  <div>
                    <p className="font-bold text-[#09090B] m-0">{c.name}</p>
                    <p className="text-[11px] text-zinc-500 m-0">{c.vertical} • {c.duration}m • {c.totalClasses} classes</p>
                  </div>
                ),
              },
              {
                key: 'fee',
                label: 'Fee',
                render: (c) => <span className="mono-num font-bold text-[#09090B]">₹{Number(c.fee || 0).toLocaleString('en-IN')}</span>,
              },
              {
                key: 'status',
                label: 'Status',
                render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ENROLLING</span>,
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (c) => (
                  <button type="button" onClick={async () => { await adminService.deleteCourse(c.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                ),
              },
            ]}
          />

          <ModernDataList
            title="Software & Training Client Inquiries"
            rows={softwareInquiries}
            getRowId={(inq) => inq.id}
            searchKeys={(inq) => `${inq.clientName || ''} ${inq.phone || ''} ${inq.projectType || ''}`}
            columns={[
              {
                key: 'client',
                label: 'Client & Requirement',
                render: (inq) => (
                  <div>
                    <p className="font-bold text-[#09090B] m-0">{inq.clientName} ({inq.phone})</p>
                    <p className="text-[11px] text-zinc-500 m-0">{inq.projectType} • {inq.details}</p>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (inq) => (
                  <select value={inq.status} onChange={async (e) => { await verticalsService.updateSoftwareInquiry(inq.id, e.target.value); onRefresh(); }} className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold">
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="PROPOSAL_SENT">PROPOSAL_SENT</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                ),
              },
            ]}
          />

          <div className="grid gap-3 sm:grid-cols-2">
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
              className="rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-2"
            >
              <div className="text-xs font-extrabold text-[#09090B]">
                Industrial Internships ({internships.programs?.length || 0} Programs • {internships.contracts?.length || 0} Contracts)
              </div>
              <input required placeholder="Program Title" value={internForm.title} onChange={(e) => setInternForm({ ...internForm, title: e.target.value })} className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs" />
              <div className="flex gap-2">
                <select value={internForm.pricingModel} onChange={(e) => setInternForm({ ...internForm, pricingModel: e.target.value })} className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-2 py-1.5 text-xs">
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
              className="rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-2"
            >
              <div className="text-xs font-extrabold text-[#09090B]">
                Exams &amp; Marks Desk ({tests.length} Tests)
              </div>
              <input required placeholder="Exam Title (e.g., Full Stack Assessment)" value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs" />
              <div className="flex gap-2">
                <select value={testForm.courseId} onChange={(e) => setTestForm({ ...testForm, courseId: e.target.value })} className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-2 py-1.5 text-xs">
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="submit" className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer">+ Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT SOFTWARE MODALS */}
      <ModernModal open={modalKind === 'project'} onClose={() => setModalKind(null)} title={projForm.id ? 'Edit Software Project & Domain Redirect' : 'Create Software Project & Domain'}>
        <form onSubmit={handleSaveProject} className="space-y-3">
          <input required placeholder="Project Name * (e.g. Golden Beauty Parlour SaaS / Billing POS)" value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Category (e.g. Enterprise SaaS / Billing)" value={projForm.categoryName} onChange={(e) => setProjForm({ ...projForm, categoryName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Industry (Salon / Retail / Medical)" value={projForm.clientIndustry} onChange={(e) => setProjForm({ ...projForm, clientIndustry: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Live Domain (e.g. salon.yourdomain.com)" value={projForm.domainName} onChange={(e) => setProjForm({ ...projForm, domainName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="text" placeholder="Redirect URL (https://...)" value={projForm.redirectUrl} onChange={(e) => setProjForm({ ...projForm, redirectUrl: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Base Price ₹" value={projForm.price} onChange={(e) => setProjForm({ ...projForm, price: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="Annual AMC / Cloud Fee ₹" value={projForm.amcFee} onChange={(e) => setProjForm({ ...projForm, amcFee: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={projForm.licenseType} onChange={(e) => setProjForm({ ...projForm, licenseType: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="SaaS Subscription">SaaS Subscription</option>
              <option value="One-Time White Label">One-Time White Label</option>
              <option value="Custom Enterprise">Custom Enterprise Build</option>
            </select>
            <select value={projForm.status} onChange={(e) => setProjForm({ ...projForm, status: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="LIVE_PRODUCTION">LIVE PRODUCTION</option>
              <option value="WHITE_LABEL_READY">WHITE-LABEL READY</option>
              <option value="STAGING">STAGING / DEMO</option>
              <option value="IN_DEVELOPMENT">IN DEVELOPMENT</option>
            </select>
          </div>
          <input placeholder="UI/CSS Theme & Hosting Stack (e.g. Tailwind CSS Dark/Light + Next.js Cloud)" value={projForm.hostingProvider} onChange={(e) => setProjForm({ ...projForm, hostingProvider: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <CloudinaryImagePicker
            label="Project Preview Screenshot (Cloudinary)"
            folder="rb-software-projects"
            value={projForm.imageUrl}
            onChange={(url) => setProjForm({ ...projForm, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Tech Stack, CSS UI & Capabilities Tags"
            values={projForm.services}
            onChange={(next) => setProjForm({ ...projForm, services: next })}
            suggestions={['Next.js 15 SSR', 'Tailwind CSS UI', 'NestJS REST API', 'PostgreSQL DB', 'GST Billing POS', 'Razorpay/UPI']}
          />
          <MultiFeatureInput
            label="Project Features & Modules"
            values={projForm.features}
            onChange={(next) => setProjForm({ ...projForm, features: next })}
            suggestions={['Multi-Tenant Auth', 'Live Analytics', 'Payment Gateway', 'Role-Based Dashboard', 'Queue Engine']}
          />
          <textarea rows={2} placeholder="Detailed project scope, workflow & deployment highlights..." value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
            {projForm.id ? 'Update Project & Live Redirect' : 'Publish Project to Software Website'}
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalKind === 'service'} onClose={() => setModalKind(null)} title={srvForm.id ? 'Edit Software Service' : 'Add Software Service'}>
        <form onSubmit={handleSaveService} className="space-y-3">
          <input required placeholder="Service Name * (e.g. Custom ERP / Mobile App)" value={srvForm.name} onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Price Range (e.g. ₹25,000 - ₹1,50,000)" value={srvForm.priceRange} onChange={(e) => setSrvForm({ ...srvForm, priceRange: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Approx Delivery (e.g. 2–6 Weeks)" value={srvForm.approxTime} onChange={(e) => setSrvForm({ ...srvForm, approxTime: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <input placeholder="Tech Stack Used (e.g. Next.js, NestJS, PostgreSQL)" value={srvForm.techStack} onChange={(e) => setSrvForm({ ...srvForm, techStack: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <CloudinaryImagePicker
            label="Service Thumbnail (Cloudinary)"
            folder="rb-software-services"
            value={srvForm.imageUrl}
            onChange={(url) => setSrvForm({ ...srvForm, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Service Deliverables & Features"
            values={srvForm.features}
            onChange={(next) => setSrvForm({ ...srvForm, features: next })}
            suggestions={['Figma UI/UX Blueprint', 'REST API + JWT Auth', 'Cloud Deployment', '90-Day SLA Support']}
          />
          <textarea rows={2} placeholder="Service scope & deliverables..." value={srvForm.description} onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
            {srvForm.id ? 'Update Service' : 'Add Software Service'}
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalKind === 'course'} onClose={() => setModalKind(null)} title="Add Computer / Tech Course">
        <form onSubmit={handleAddCourse} className="space-y-3">
          <input required placeholder="Course Name (e.g. Next.js + NestJS)" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <select value={courseForm.vertical} onChange={(e) => setCourseForm({ ...courseForm, vertical: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="COMPUTER">Computer Training</option>
              <option value="SOFTWARE">RB Software Engineering</option>
            </select>
            <input type="number" placeholder="Fee ₹" value={courseForm.fee} onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <input placeholder="Skills (comma separated)" value={courseForm.skillsText} onChange={(e) => setCourseForm({ ...courseForm, skillsText: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <CloudinaryImagePicker
            label="Course Banner Image (Cloudinary)"
            folder="rb-courses"
            value={courseForm.imageUrl}
            onChange={(url) => setCourseForm({ ...courseForm, imageUrl: url })}
          />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Publish Course</button>
        </form>
      </ModernModal>
    </div>
  );
}
