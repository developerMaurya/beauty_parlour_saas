'use client';

import React, { useState } from 'react';
import { Code2, Monitor, Trash2 } from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';

interface Props {
  projects: any[];
  softwareInquiries: any[];
  courses: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminSoftwareCoursesPanel({ projects, softwareInquiries, courses, onRefresh, setMsg }: Props) {
  const [projForm, setProjForm] = useState({ name: '', categoryName: 'Enterprise SaaS', clientIndustry: '', price: '95000', description: '' });
  const [courseForm, setCourseForm] = useState({ name: '', vertical: 'COMPUTER', category: 'Computer Training', duration: '3', totalClasses: '36', fee: '4500', skillsText: 'MS Office, Tally Prime, Internet' });

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createSoftwareProject({ ...projForm, price: Number(projForm.price || 0) });
    setProjForm({ name: '', categoryName: 'Enterprise SaaS', clientIndustry: '', price: '95000', description: '' });
    setMsg('Software project published!');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
        <form onSubmit={handleAddProject} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#09090B', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Code2 size={15} color="#18181B" /> Add RB Software Build / Product
          </h3>
          <input required placeholder="Project Name" value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input placeholder="Industry (Retail/Medical)" value={projForm.clientIndustry} onChange={(e) => setProjForm({ ...projForm, clientIndustry: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input type="number" placeholder="Price ₹" value={projForm.price} onChange={(e) => setProjForm({ ...projForm, price: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <textarea rows={2} placeholder="Short description..." value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#09090B', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>Save Project</button>
        </form>

        <form onSubmit={handleAddCourse} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#09090B', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Monitor size={15} color="#09090B" /> Add Computer / Tech / Beauty Course
          </h3>
          <input required placeholder="Course Name (e.g. Tally Prime + GST)" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <select value={courseForm.vertical} onChange={(e) => setCourseForm({ ...courseForm, vertical: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
              <option value="COMPUTER">Computer Training (CCC/Tally/ADCA)</option>
              <option value="SOFTWARE">RB Software Engineering</option>
              <option value="PARLOUR">Beauty Parlour Academy</option>
            </select>
            <input type="number" placeholder="Fee ₹" value={courseForm.fee} onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <input placeholder="Skills comma-separated (Excel, GST, Tally)" value={courseForm.skillsText} onChange={(e) => setCourseForm({ ...courseForm, skillsText: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#18181B', color: '#1F2937', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>Publish Course</button>
        </form>
      </div>

      {/* Courses List */}
      <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: '14.5px', fontWeight: 900 }}>All Training &amp; Computer Courses ({courses.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px' }}>
          {courses.map((c) => (
            <div key={c.id} style={{ border: '1px solid #E5E7EB', background: '#F8FAFC', borderRadius: '12px', padding: '12px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ padding: '2px 7px', borderRadius: '5px', background: '#F4F4F5', color: '#09090B', fontSize: '10px', fontWeight: 800 }}>{c.vertical}</span>
                <div style={{ fontWeight: 800, marginTop: '4px' }}>{c.name}</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>{c.duration}m • {c.totalClasses} classes • ₹{Number(c.fee)}</div>
              </div>
              <button type="button" onClick={async () => { await adminService.deleteCourse(c.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Projects List */}
      <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: '14.5px', fontWeight: 900 }}>RB Software Builds ({projects.length}) &amp; Leads ({softwareInquiries.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
          {projects.map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #E5E7EB', background: '#F8FAFC' }}>
              <div>
                <strong style={{ color: '#09090B' }}>{p.name}</strong>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>{p.description}</div>
              </div>
              <button type="button" onClick={async () => { await verticalsService.deleteSoftwareProject(p.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={14} /></button>
            </div>
          ))}
          {softwareInquiries.map((inq) => (
            <div key={inq.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #E4E4E7', background: '#FAFAFA' }}>
              <div>
                <strong>{inq.clientName} ({inq.phone})</strong> • {inq.projectType}
                <div style={{ fontSize: '11px', color: '#6B7280' }}>{inq.details}</div>
              </div>
              <select value={inq.status} onChange={async (e) => { await verticalsService.updateSoftwareInquiry(inq.id, e.target.value); onRefresh(); }} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px' }}>
                <option value="NEW">NEW</option>
                <option value="CONTACTED">CONTACTED</option>
                <option value="PROPOSAL_SENT">PROPOSAL_SENT</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
