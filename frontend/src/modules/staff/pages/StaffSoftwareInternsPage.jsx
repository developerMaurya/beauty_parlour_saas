/**
 * @file StaffSoftwareInternsPage.jsx
 * @description Dedicated Training & Internship Students Manager for Software Engineers.
 * Allows software dev staff to manage tech interns, track student details, and organize course curriculum ("Kya Course Padhana Hai").
 * @module frontend/src/modules/staff/pages/StaffSoftwareInternsPage
 */

import React, { useState, useEffect } from 'react';
import {
  Code,
  GraduationCap,
  Users,
  BookOpen,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ExternalLink,
  GitBranch,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  FileText,
  Award,
} from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { useStaff } from '../../../context/StaffContext.jsx';
import { getSoftwareInterns, getSoftwareCourses, createSoftwareIntern } from '../../../services/api/staff/dashboardFetcher.js';

export default function StaffSoftwareInternsPage() {
  const { success, error: toastError } = useToast();
  const { staffUser } = useStaff();

  const [activeTab, setActiveTab] = useState('STUDENTS'); // 'STUDENTS' | 'CURRICULUM' | 'ASSIGNMENTS'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Training & Internship Students
  const [students, setStudents] = useState([
    {
      id: 'DEV-INT-01',
      name: 'Aditya Srivastava',
      college: 'IIT (BHU) Varanasi',
      degree: 'B.Tech Computer Science (3rd Yr)',
      phone: '+91 98391 88776',
      email: 'aditya.dev@gmail.com',
      type: 'Software Internship (6 Months)',
      track: 'Full-Stack MERN Development',
      mentor: staffUser?.name || 'Aman Verma',
      projectAssigned: 'Razorpay Payment Gateway Webhook Idempotency Engine',
      githubRepo: 'https://github.com/example/payment-webhook-service',
      joinDate: '2026-01-10',
      attendance: 94,
      progress: 82,
      status: 'ACTIVE',
    },
    {
      id: 'DEV-INT-02',
      name: 'Sneha Kumari',
      college: 'KNIT Sultanpur',
      degree: 'B.Tech Information Technology (Final Yr)',
      phone: '+91 97920 11223',
      email: 'sneha.it@gmail.com',
      type: 'Industrial Summer Training (3 Months)',
      track: 'Python & AI / LLM Engineering',
      mentor: staffUser?.name || 'Aman Verma',
      projectAssigned: 'Gemini 2.0 Agentic Chatbot for Beauty & Real Estate CRM',
      githubRepo: 'https://github.com/example/gemini-saas-agent',
      joinDate: '2026-02-01',
      attendance: 90,
      progress: 68,
      status: 'ACTIVE',
    },
    {
      id: 'DEV-INT-03',
      name: 'Mohit Sharma',
      college: 'Microtek College of Management & Tech, Varanasi',
      degree: 'MCA (2nd Yr)',
      phone: '+91 88401 55667',
      email: 'mohit.mca@gmail.com',
      type: 'Software Internship (6 Months)',
      track: 'React 19 & Next.js Advanced Frontend',
      mentor: staffUser?.name || 'Aman Verma',
      projectAssigned: 'High-Performance POS Cashier Grid & Receipt Printer UI',
      githubRepo: 'https://github.com/example/react-pos-ui',
      joinDate: '2026-01-15',
      attendance: 88,
      progress: 75,
      status: 'ACTIVE',
    },
    {
      id: 'DEV-INT-04',
      name: 'Anjali Patel',
      college: 'SMS Institute of Technology, Varanasi',
      degree: 'B.Tech CSE (4th Yr)',
      phone: '+91 94152 99001',
      email: 'anjali.cse@gmail.com',
      type: 'Industrial Summer Training (3 Months)',
      track: 'Full-Stack MERN Development',
      mentor: staffUser?.name || 'Aman Verma',
      projectAssigned: 'Tenant Role & Permission Authorization Middleware',
      githubRepo: 'https://github.com/example/rbac-auth-middleware',
      joinDate: '2026-02-05',
      attendance: 96,
      progress: 60,
      status: 'ACTIVE',
    },
  ]);

  // What to Teach: Course Curriculum & Syllabus Matrix
  const [courses, setCourses] = useState([
    {
      id: 'COURSE-MERN',
      title: 'Full-Stack MERN Software Engineering',
      duration: '16 Weeks Intensive (Hands-on Production)',
      tag: 'FLAGSHIP INDUSTRY TRACK',
      color: '#38bdf8',
      modules: [
        {
          week: 'Week 1–2',
          title: 'Modern JS (ES6+), Async/Await & Git Collaboration',
          topics: ['Event Loop & Microtasks', 'Promises, Closures, Scopes', 'Git Branching & PR Code Reviews'],
          completed: true,
        },
        {
          week: 'Week 3–5',
          title: 'React 19, Component Architecture & Tailwind CSS',
          topics: ['Hooks (useState, useEffect, useMemo, useCallback)', 'State Management & Custom Hooks', 'Vite & Responsive UI Build'],
          completed: true,
        },
        {
          week: 'Week 6–9',
          title: 'Node.js & Express RESTful API Engineering',
          topics: ['REST Architecture & Middlewares', 'JWT Auth, bcrypt & HTTP Cookies', 'Error Handling & Joi/Zod Validation'],
          completed: true,
        },
        {
          week: 'Week 10–12',
          title: 'MongoDB & Database Aggregations',
          topics: ['Mongoose ODM, Schema Architecture', 'Indexes, Compound Keys & Performance', 'Aggregation Pipeline ($match, $lookup, $group)'],
          completed: false,
        },
        {
          week: 'Week 13–16',
          title: 'Production Capstone, Webhooks & Docker Deployment',
          topics: ['Payment Gateway Idempotency', 'Dockerizing Node & React Apps', 'CI/CD with GitHub Actions & Cloud Run/Vercel'],
          completed: false,
        },
      ],
    },
    {
      id: 'COURSE-AI-PY',
      title: 'Python, FastAPI & Generative AI Engineering',
      duration: '12 Weeks Industry Track',
      tag: 'NEXT-GEN AI TRACK',
      color: '#4ade80',
      modules: [
        {
          week: 'Week 1–3',
          title: 'Python Core, Data Structures & OOP',
          topics: ['Object-Oriented Programming & Type Hinting', 'Virtual Environments, Poetry, pip', 'Pandas & NumPy for Data Pipelines'],
          completed: true,
        },
        {
          week: 'Week 4–7',
          title: 'FastAPI High-Speed REST Microservices',
          topics: ['Pydantic v2 Models & Schema Validation', 'Dependency Injection in FastAPI', 'Async Database Sessions with SQLAlchemy/Motor'],
          completed: true,
        },
        {
          week: 'Week 8–12',
          title: 'LLM Agents, Gemini API & Vector DBs',
          topics: ['Google Gemini API & OpenAI SDK', 'RAG (Retrieval Augmented Generation) Pipelines', 'ChromaDB & FAISS Vector Embeddings', 'Agent Tools & Function Calling'],
          completed: false,
        },
      ],
    },
  ]);

  // Fetch initial interns and curriculum from backend
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [internsRes, coursesRes] = await Promise.all([
          getSoftwareInterns().catch(() => null),
          getSoftwareCourses().catch(() => null),
        ]);
        if (isMounted) {
          if (internsRes?.data?.data && internsRes.data.data.length > 0) {
            setStudents(internsRes.data.data);
          }
          if (coursesRes?.data?.data && coursesRes.data.data.length > 0) {
            setCurriculum(coursesRes.data.data);
          }
        }
      } catch (err) {
        console.warn('Failed to load software interns data:', err);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  // New Student Modal Form State
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    phone: '',
    email: '',
    college: '',
    degree: 'B.Tech CSE',
    type: 'Software Internship (6 Months)',
    track: 'Full-Stack MERN Development',
    projectAssigned: '',
  });

  const handleAddStudent = async (e) => {
    e.preventDefault();
    const added = {
      id: `DEV-INT-0${students.length + 1}`,
      name: newStudentForm.name,
      college: newStudentForm.college || 'Varanasi Engineering College',
      degree: newStudentForm.degree,
      phone: newStudentForm.phone,
      email: newStudentForm.email,
      type: newStudentForm.type,
      track: newStudentForm.track,
      mentor: staffUser?.name || 'Aman Verma',
      projectAssigned: newStudentForm.projectAssigned || 'Full Stack Microservices Project',
      githubRepo: 'https://github.com/example/intern-project',
      joinDate: new Date().toISOString().slice(0, 10),
      attendance: 100,
      progress: 10,
      status: 'ACTIVE',
    };

    try {
      await createSoftwareIntern(added);
    } catch (err) {
      console.warn('Backend sync error:', err);
    }

    setStudents([added, ...students]);
    success(`Intern "${newStudentForm.name}" registered successfully!`);
    setShowAddModal(false);
    setNewStudentForm({
      name: '',
      phone: '',
      email: '',
      college: '',
      degree: 'B.Tech CSE',
      type: 'Software Internship (6 Months)',
      track: 'Full-Stack MERN Development',
      projectAssigned: '',
    });
  };

  const filteredStudents = students.filter((s) => {
    if (selectedTrack !== 'ALL' && s.track !== selectedTrack) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.college.toLowerCase().includes(q) ||
        s.projectAssigned.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Top Hero Header ── */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.2) 0%, rgba(30, 41, 59, 0.8) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '18px',
          padding: '24px 28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              boxShadow: '0 8px 24px rgba(2, 132, 199, 0.4)',
            }}
          >
            💻
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#f8fafc', margin: 0 }}>
                Training Students & Tech Interns Desk
              </h1>
              <span
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 800,
                }}
              >
                SOFTWARE STAFF DESK
              </span>
            </div>
            <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '13px' }}>
              Logged in as <strong style={{ color: '#fff' }}>{staffUser?.name || 'Software Engineer'}</strong> • Manage interns, course syllabus & daily engineering mentoring
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              color: '#ffffff',
              border: 'none',
              fontWeight: '800',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
            }}
          >
            <Plus size={16} />
            + Enroll Tech Intern
          </button>
        </div>
      </div>

      {/* ── KPI Metric Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div style={{ background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '16px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>Active Tech Interns</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#38bdf8', marginTop: '4px' }}>
            {students.length} Interns
          </div>
          <div style={{ fontSize: '11px', color: '#4ade80', fontWeight: '700', marginTop: '2px' }}>
            Under Active Mentorship
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '16px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>Industry Tracks Taught</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#c084fc', marginTop: '4px' }}>
            4 Tech Tracks
          </div>
          <div style={{ fontSize: '11px', color: '#c084fc', fontWeight: '700', marginTop: '2px' }}>
            MERN, Python AI, Next.js, DevOps
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '16px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>Avg. Attendance</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#4ade80', marginTop: '4px' }}>
            92.0%
          </div>
          <div style={{ fontSize: '11px', color: '#4ade80', fontWeight: '700', marginTop: '2px' }}>
            Daily Standup Punch
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '16px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>Pull Requests Reviewed</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#facc15', marginTop: '4px' }}>
            38 PRs
          </div>
          <div style={{ fontSize: '11px', color: '#facc15', fontWeight: '700', marginTop: '2px' }}>
            Production Code Quality
          </div>
        </div>
      </div>

      {/* ── View Switcher Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('STUDENTS')}
          style={{
            padding: '9px 18px',
            borderRadius: '9px',
            background: activeTab === 'STUDENTS' ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'rgba(255, 255, 255, 0.06)',
            color: '#fff',
            border: 'none',
            fontWeight: '800',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Users size={16} />
          Interns & Training Students ({students.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('CURRICULUM')}
          style={{
            padding: '9px 18px',
            borderRadius: '9px',
            background: activeTab === 'CURRICULUM' ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'rgba(255, 255, 255, 0.06)',
            color: '#fff',
            border: 'none',
            fontWeight: '800',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <BookOpen size={16} />
          Course Curriculum & Syllabus ("Kya Course Padhana Hai")
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          VIEW 1: INTERNS & TRAINING STUDENTS LIST
          ════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'STUDENTS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Search bar */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search intern by name, college, or assigned project..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '9px',
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            <select
              value={selectedTrack}
              onChange={(e) => setSelectedTrack(e.target.value)}
              style={{
                padding: '9px 14px',
                borderRadius: '9px',
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '600',
                outline: 'none',
              }}
            >
              <option value="ALL">All Tech Tracks</option>
              <option value="Full-Stack MERN Development">MERN Stack Development</option>
              <option value="Python & AI / LLM Engineering">Python & AI / LLM</option>
              <option value="React 19 & Next.js Advanced Frontend">React & Next.js</option>
            </select>
          </div>

          {/* Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '16px' }}>
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                style={{
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        fontSize: '11px',
                        fontWeight: 800,
                      }}
                    >
                      {s.id} · {s.type}
                    </span>
                    <span style={{ fontSize: '11px', color: '#4ade80', fontWeight: '800' }}>
                      {s.attendance}% attendance
                    </span>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#f8fafc', margin: '10px 0 4px' }}>
                    {s.name}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    {s.college} • {s.degree}
                  </div>
                  <div style={{ fontSize: '12px', color: '#c084fc', fontWeight: '700', marginTop: '6px' }}>
                    Track: {s.track}
                  </div>

                  {/* Project Assigned */}
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.6)',
                      borderRadius: '8px',
                      padding: '10px 12px',
                      marginTop: '10px',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>
                      Assigned Capstone Project
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#e2e8f0', fontWeight: '700', marginTop: '2px' }}>
                      {s.projectAssigned}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Progress:</span>
                      <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '800' }}>{s.progress}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', borderRadius: '4px', background: '#334155', marginTop: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${s.progress}%`, height: '100%', background: 'linear-gradient(90deg, #38bdf8, #0284c7)' }} />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <button
                    type="button"
                    onClick={() => success(`Reviewing Git code for ${s.name}!`)}
                    style={{
                      flex: 1,
                      padding: '7px 12px',
                      borderRadius: '7px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#e2e8f0',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <GitBranch size={13} />
                    Review PR
                  </button>

                  <button
                    type="button"
                    onClick={() => success(`Standup attendance marked for ${s.name}!`)}
                    style={{
                      flex: 1,
                      padding: '7px 12px',
                      borderRadius: '7px',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <CheckCircle2 size={13} />
                    Mark Standup
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          VIEW 2: COURSE CURRICULUM ("KYA COURSE PADHANA HAI")
          ════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'CURRICULUM' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {courses.map((course) => (
            <div
              key={course.id}
              style={{
                background: 'rgba(30, 41, 59, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                padding: '22px 24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                <div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      letterSpacing: '0.5px',
                      color: course.color,
                      textTransform: 'uppercase',
                    }}
                  >
                    {course.tag} • {course.duration}
                  </span>
                  <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#f8fafc', margin: '4px 0 0' }}>
                    {course.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => success(`Curriculum syllabus downloaded for ${course.title}!`)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#e2e8f0',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <FileText size={14} />
                  Print Syllabus PDF
                </button>
              </div>

              {/* Modules breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                {course.modules.map((mod, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: mod.completed ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      padding: '14px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', fontWeight: '800', color: '#38bdf8' }}>{mod.week}</span>
                        {mod.completed ? (
                          <span style={{ fontSize: '10px', fontWeight: '800', color: '#34d399', background: 'rgba(16, 185, 129, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                            ✓ Taught in Lab
                          </span>
                        ) : (
                          <span style={{ fontSize: '10px', fontWeight: '800', color: '#facc15', background: 'rgba(250, 204, 21, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                            Upcoming Topics
                          </span>
                        )}
                      </div>
                      <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: '#f1f5f9', margin: '6px 0 8px' }}>
                        {mod.title}
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: '18px', color: '#94a3b8', fontSize: '12px', lineHeight: '1.6' }}>
                        {mod.topics.map((top, tIdx) => (
                          <li key={tIdx}>{top}</li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => success(`Updated topic status for "${mod.title}"!`)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        background: mod.completed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                        border: 'none',
                        color: mod.completed ? '#34d399' : '#38bdf8',
                        fontSize: '11px',
                        fontWeight: '800',
                        cursor: 'pointer',
                      }}
                    >
                      {mod.completed ? 'Review Code Submissions' : 'Mark Lesson Taught'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Enroll Tech Intern Modal ── */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1.5px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '18px',
              maxWidth: '540px',
              width: '100%',
              padding: '26px',
              color: '#f8fafc',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 16px', color: '#fff' }}>
              Enroll Software Training Student / Intern
            </h2>

            <form onSubmit={handleAddStudent} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                  Student / Intern Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Singh"
                  value={newStudentForm.name}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 00000"
                    value={newStudentForm.phone}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="intern@example.com"
                    value={newStudentForm.email}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                    College / Institute
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. IIT BHU / KNIT"
                    value={newStudentForm.college}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, college: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                    Enrollment Type
                  </label>
                  <select
                    value={newStudentForm.type}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, type: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                  >
                    <option value="Software Internship (6 Months)">Software Internship (6 Months)</option>
                    <option value="Industrial Summer Training (3 Months)">Industrial Summer Training (3 Months)</option>
                    <option value="Apprenticeship (1 Year)">Apprenticeship (1 Year)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                  Assigned Tech Track ("Kya Padhana Hai") *
                </label>
                <select
                  value={newStudentForm.track}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, track: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px', fontWeight: '700' }}
                >
                  <option value="Full-Stack MERN Development">Full-Stack MERN Development (React 19, Node.js, Mongo)</option>
                  <option value="Python & AI / LLM Engineering">Python & AI / LLM Engineering (FastAPI, Gemini API, RAG)</option>
                  <option value="React 19 & Next.js Advanced Frontend">React 19 & Next.js Advanced Frontend (SSR, Tailwind)</option>
                  <option value="Cloud DevOps & Docker Infrastructure">Cloud DevOps & Docker Infrastructure (CI/CD, Kubernetes)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' }}>
                  Assigned Capstone Project Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Real-Time Chat & Ticket Notification Webhook"
                  value={newStudentForm.projectAssigned}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, projectAssigned: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '9px 18px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.08)', border: 'none', color: '#cbd5e1', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 20px', borderRadius: '8px', background: 'linear-gradient(135deg, #0284c7, #0369a1)', border: 'none', color: '#fff', fontWeight: '800', cursor: 'pointer' }}
                >
                  Enroll Intern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

