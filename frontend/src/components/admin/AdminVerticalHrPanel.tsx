'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Clock,
  Calendar,
  IndianRupee,
  CheckCircle2,
  Trash2,
  UserPlus,
  Edit3,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';

export type VerticalHrCode =
  | 'SOFTWARE'
  | 'EVENTS'
  | 'PLOTTING'
  | 'RENT'
  | 'BEAUTY'
  | 'ELECTRONICS'
  | 'CONSTRUCTION'
  | 'VIDEOGRAPHY'
  | 'CAR_BOOKING';
export type VerticalHrSubTab = 'team' | 'attendance' | 'leaves' | 'salaries';

interface Props {
  vertical: VerticalHrCode;
  verticalLabel: string;
  initialSubTab?: VerticalHrSubTab;
  onSubTabChange?: (sub: VerticalHrSubTab) => void;
  staffList: any[];
  usersList?: any[];
  attendance: any[];
  leaves: any[];
  salaries: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminVerticalHrPanel({
  vertical,
  verticalLabel,
  initialSubTab = 'team',
  onSubTabChange,
  staffList,
  usersList = [],
  attendance,
  leaves,
  salaries,
  onRefresh,
  setMsg,
}: Props) {
  const [sub, setSub] = useState<VerticalHrSubTab>(initialSubTab);
  const [showAllVerticals, setShowAllVerticals] = useState(false);

  useEffect(() => {
    setSub(initialSubTab);
  }, [initialSubTab]);

  function changeTab(next: VerticalHrSubTab) {
    setSub(next);
    onSubTabChange?.(next);
  }

  const vUpper = vertical.toUpperCase();
  const filteredStaff = showAllVerticals
    ? staffList
    : staffList.filter((s) => String(s.businessVertical || '').toUpperCase() === vUpper);
  const filteredUsers = showAllVerticals
    ? usersList
    : usersList.filter(
        (u) =>
          String(u.targetBusiness || '').toUpperCase() === vUpper ||
          String(u.staffProfile?.businessVertical || '').toUpperCase() === vUpper,
      );
  const filteredAttendance = showAllVerticals
    ? attendance
    : attendance.filter(
        (a) =>
          String(a.staff?.businessVertical || '').toUpperCase() === vUpper ||
          filteredStaff.some((s) => s.id === a.staffId),
      );
  const filteredLeaves = showAllVerticals
    ? leaves
    : leaves.filter(
        (l) =>
          String(l.staff?.businessVertical || '').toUpperCase() === vUpper ||
          filteredStaff.some((s) => s.id === l.staffId),
      );
  const filteredSalaries = showAllVerticals
    ? salaries
    : salaries.filter(
        (s) =>
          String(s.staff?.businessVertical || '').toUpperCase() === vUpper ||
          filteredStaff.some((st) => st.id === s.staffId),
      );

  // Team / Employee form
  const [empForm, setEmpForm] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    password: 'Staff@123',
    designation: vertical === 'SOFTWARE' ? 'Full-Stack Developer' : 'Operations Executive',
    department: verticalLabel,
    salary: '30000',
    employeeId: '',
  });

  // Leave form
  const [leaveForm, setLeaveForm] = useState({
    staffId: '',
    leaveType: 'casual',
    startDate: new Date().toISOString().split('T')[0],
    reason: '',
  });

  // Salary form
  const [salaryForm, setSalaryForm] = useState({
    staffId: '',
    month: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    baseSalary: '',
    bonus: '0',
    deductions: '0',
    advanceDeducted: '0',
    amountPaid: '',
    paymentMethod: 'Bank Transfer',
  });

  async function handleSaveEmployee(e: React.FormEvent) {
    e.preventDefault();
    if (empForm.id) {
      await adminService.updateStaff(empForm.id, {
        name: empForm.name,
        phone: empForm.phone,
        dateOfBirth: empForm.dateOfBirth || null,
        designation: empForm.designation,
        department: empForm.department,
        salary: Number(empForm.salary || 0),
        businessVertical: vUpper,
      });
      setMsg(`Updated ${empForm.name} in ${verticalLabel}!`);
    } else {
      await adminService.createStaff({
        name: empForm.name,
        email: empForm.email,
        phone: empForm.phone,
        dateOfBirth: empForm.dateOfBirth || undefined,
        password: empForm.password || 'Staff@123',
        designation: empForm.designation,
        department: empForm.department,
        salary: Number(empForm.salary || 0),
        employeeId: empForm.employeeId || undefined,
        businessVertical: vUpper,
        targetBusiness: vUpper,
        verticalRole: `${vUpper}_STAFF`,
      });
      setMsg(`Added ${empForm.name} (${vUpper}) to DB with portal login!`);
    }
    setEmpForm({
      id: '',
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      password: 'Staff@123',
      designation: vertical === 'SOFTWARE' ? 'Full-Stack Developer' : 'Operations Executive',
      department: verticalLabel,
      salary: '30000',
      employeeId: '',
    });
    onRefresh();
  }

  function handleSelectStaffForSalary(staffId: string) {
    const st = staffList.find((x) => x.id === staffId);
    const base = st ? String(Number(st.salary || 0)) : '';
    setSalaryForm((prev) => ({ ...prev, staffId, baseSalary: base, amountPaid: base }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'team' as VerticalHrSubTab, label: `Users & Employees (${filteredStaff.length})`, icon: Users },
            { id: 'attendance' as VerticalHrSubTab, label: `Check-In / Out & Attendance (${filteredAttendance.length})`, icon: Clock },
            { id: 'leaves' as VerticalHrSubTab, label: `Leaves (${filteredLeaves.length})`, icon: Calendar },
            { id: 'salaries' as VerticalHrSubTab, label: `Salary & Payroll (${filteredSalaries.length})`, icon: IndianRupee },
          ].map((t) => {
            const Icon = t.icon;
            const active = sub === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => changeTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#09090B] cursor-pointer">
          <input
            type="checkbox"
            checked={showAllVerticals}
            onChange={(e) => setShowAllVerticals(e.target.checked)}
            className="accent-[#09090B]"
          />
          Show All Verticals ({staffList.length})
        </label>
      </div>

      {/* 1. USERS & EMPLOYEES */}
      {sub === 'team' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <form
              onSubmit={handleSaveEmployee}
              className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
            >
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <UserPlus size={15} /> {empForm.id ? `Edit ${verticalLabel} Employee` : `Add ${verticalLabel} User / Employee`}
              </h3>
              <input
                required
                placeholder="Full Name *"
                value={empForm.name}
                onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
              {!empForm.id && (
                <>
                  <input
                    required
                    type="email"
                    placeholder="Login Email *"
                    value={empForm.email}
                    onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    placeholder="Portal Password (default Staff@123)"
                    value={empForm.password}
                    onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Phone *"
                  value={empForm.phone}
                  onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Monthly Salary ₹"
                  value={empForm.salary}
                  onChange={(e) => setEmpForm({ ...empForm, salary: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Designation"
                  value={empForm.designation}
                  onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
                <input
                  placeholder="Department"
                  value={empForm.department}
                  onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Employee Birthday (for Master Wishes)</label>
                <input
                  type="date"
                  value={empForm.dateOfBirth}
                  onChange={(e) => setEmpForm({ ...empForm, dateOfBirth: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                  {empForm.id ? 'Update Employee' : 'Create Employee & Login'}
                </button>
                {empForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setEmpForm({
                        id: '',
                        name: '',
                        email: '',
                        phone: '',
                        dateOfBirth: '',
                        password: 'Staff@123',
                        designation: 'Operations Executive',
                        department: verticalLabel,
                        salary: '30000',
                        employeeId: '',
                      })
                    }
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-8 space-y-4">
              <ModernDataList
                title={`${verticalLabel} Employees & Portal Accounts`}
                rows={filteredStaff}
                getRowId={(s) => s.id}
                searchKeys={(s) => `${s.name} ${s.email} ${s.designation} ${s.employeeId}`}
                columns={[
                  {
                    key: 'name',
                    label: 'Employee & Vertical',
                    render: (s) => (
                      <div>
                        <p className="font-bold text-[#09090B] m-0">
                          {s.name} <span className="text-[10px] font-semibold text-zinc-500">({s.employeeId})</span>
                        </p>
                        <p className="text-[11px] text-zinc-500 m-0">
                          {s.designation} • {s.email} • {s.phone}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: 'sal',
                    label: 'Salary',
                    align: 'right',
                    render: (s) => (
                      <span className="mono-num font-bold text-[#09090B]">
                        ₹{Number(s.salary || 0).toLocaleString('en-IN')}
                      </span>
                    ),
                  },
                  {
                    key: 'act',
                    label: 'Actions',
                    align: 'right',
                    render: (s) => (
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEmpForm({
                              id: s.id,
                              name: s.name || '',
                              email: s.email || '',
                              phone: s.phone || '',
                              dateOfBirth: s.dateOfBirth ? String(s.dateOfBirth).slice(0, 10) : '',
                              password: '',
                              designation: s.designation || '',
                              department: s.department || verticalLabel,
                              salary: String(Number(s.salary || 0)),
                              employeeId: s.employeeId || '',
                            })
                          }
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminService.deleteStaff(s.id);
                            setMsg(`Removed ${s.name}`);
                            onRefresh();
                          }}
                          className="border-0 bg-transparent text-rose-600 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ),
                  },
                ]}
              />

              {filteredUsers.length > 0 && (
                <ModernDataList
                  title={`${verticalLabel} Linked Users & Login Access (${filteredUsers.length})`}
                  rows={filteredUsers}
                  getRowId={(u) => u.id}
                  searchKeys={(u) => `${u.name} ${u.email} ${u.role} ${u.userType}`}
                  columns={[
                    { key: 'n', label: 'User', render: (u) => <div><p className="font-bold text-[#09090B] m-0">{u.name}</p><p className="text-[11px] text-zinc-500 m-0">{u.email}</p></div> },
                    { key: 'r', label: 'Type & Role', render: (u) => <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white">{u.userType} • {u.role}</span> },
                    { key: 's', label: 'Status', align: 'right', render: (u) => <span className="text-xs font-bold uppercase text-emerald-700">{u.status}</span> },
                  ]}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CHECK-IN / CHECK-OUT & ATTENDANCE */}
      {sub === 'attendance' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 mb-3">
              {verticalLabel} — Daily Check-In / Check-Out Punch Desk
            </h3>
            {filteredStaff.length === 0 ? (
              <p className="text-xs text-zinc-500 m-0">
                No {verticalLabel} employees added yet. Add employees in Users &amp; Employees tab or toggle Show All Verticals.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredStaff.map((st) => (
                  <div key={st.id} className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#09090B] m-0">{st.name}</p>
                      <p className="truncate text-[10.5px] text-zinc-500 m-0">{st.designation} • {st.businessVertical}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.punchStaffAttendance({ staffId: st.id, action: 'check_in' });
                          setMsg(`${st.name} checked IN`);
                          onRefresh();
                        }}
                        className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                      >
                        Check In
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.punchStaffAttendance({ staffId: st.id, action: 'check_out' });
                          setMsg(`${st.name} checked OUT`);
                          onRefresh();
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        Out
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.punchStaffAttendance({ staffId: st.id, action: 'mark_absent' });
                          setMsg(`${st.name} marked absent`);
                          onRefresh();
                        }}
                        className="rounded-lg bg-rose-50 border border-rose-200 px-2 py-1 text-[10.5px] font-bold text-rose-700 cursor-pointer"
                      >
                        Abs
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <ModernDataList
            title={`${verticalLabel} Check-In / Check-Out & Attendance History`}
            rows={filteredAttendance}
            getRowId={(a) => a.id}
            searchKeys={(a) => `${a.staff?.name || ''} ${a.date} ${a.status}`}
            columns={[
              {
                key: 'emp',
                label: 'Employee & Date',
                render: (a) => (
                  <div>
                    <p className="font-bold text-[#09090B] m-0">{a.staff?.name || 'Employee'}</p>
                    <p className="text-[11px] text-zinc-500 m-0">{a.date} • {a.staff?.businessVertical || vertical}</p>
                  </div>
                ),
              },
              {
                key: 'in',
                label: 'In / Out Time & Hours',
                render: (a) => (
                  <span className="mono-num text-xs text-[#09090B]">
                    {a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'} →{' '}
                    {a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}{' '}
                    ({a.workingHours || 0}h)
                  </span>
                ),
              },
              {
                key: 'st',
                label: 'Status',
                align: 'right',
                render: (a) => (
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${a.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                    {a.status}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. LEAVES */}
      {sub === 'leaves' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createLeave(leaveForm);
              setLeaveForm({ staffId: '', leaveType: 'casual', startDate: new Date().toISOString().split('T')[0], reason: '' });
              setMsg('Leave request recorded in DB');
              onRefresh();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Record {verticalLabel} Leave</h3>
            <select
              required
              value={leaveForm.staffId}
              onChange={(e) => setLeaveForm({ ...leaveForm, staffId: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
            >
              <option value="">Select Employee *</option>
              {filteredStaff.map((st) => (
                <option key={st.id} value={st.id}>{st.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={leaveForm.leaveType}
                onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              >
                <option value="casual">Casual</option>
                <option value="sick">Sick</option>
                <option value="earned">Earned</option>
              </select>
              <input
                type="date"
                value={leaveForm.startDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <input
              required
              placeholder="Leave reason"
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Submit Leave Request
            </button>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title={`${verticalLabel} Leave Approvals`}
              rows={filteredLeaves}
              getRowId={(l) => l.id}
              searchKeys={(l) => `${l.staff?.name || ''} ${l.reason || ''} ${l.status}`}
              columns={[
                { key: 'emp', label: 'Employee & Reason', render: (l) => <div><p className="font-bold text-[#09090B] m-0">{l.staff?.name} ({l.leaveType})</p><p className="text-[11px] text-zinc-500 m-0">{l.reason}</p></div> },
                { key: 'st', label: 'Status', render: (l) => <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#09090B]">{l.status}</span> },
                {
                  key: 'act',
                  label: 'Action',
                  align: 'right',
                  render: (l) =>
                    l.status === 'pending' ? (
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={async () => { await adminService.approveLeave(l.id); setMsg('Leave approved'); onRefresh(); }} className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer">Approve</button>
                        <button type="button" onClick={async () => { await adminService.rejectLeave(l.id); setMsg('Leave rejected'); onRefresh(); }} className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-rose-700 cursor-pointer">Reject</button>
                      </div>
                    ) : (
                      <CheckCircle2 size={14} className="text-emerald-700" />
                    ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 4. SALARY & PAYSLIPS */}
      {sub === 'salaries' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createSalary({
                ...salaryForm,
                baseSalary: Number(salaryForm.baseSalary || 0),
                bonus: Number(salaryForm.bonus || 0),
                deductions: Number(salaryForm.deductions || 0),
                advanceDeducted: Number(salaryForm.advanceDeducted || 0),
                amountPaid: Number(salaryForm.amountPaid || 0),
              });
              setMsg(`${verticalLabel} salary payslip saved to DB!`);
              onRefresh();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Generate {verticalLabel} Salary</h3>
            <select
              required
              value={salaryForm.staffId}
              onChange={(e) => handleSelectStaffForSalary(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold"
            >
              <option value="">Select Employee *</option>
              {filteredStaff.map((st) => (
                <option key={st.id} value={st.id}>{st.name} (Base ₹{Number(st.salary || 0)})</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Month Year" value={salaryForm.month} onChange={(e) => setSalaryForm({ ...salaryForm, month: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required type="number" placeholder="Base Salary ₹" value={salaryForm.baseSalary} onChange={(e) => setSalaryForm({ ...salaryForm, baseSalary: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="number" placeholder="Bonus ₹" value={salaryForm.bonus} onChange={(e) => setSalaryForm({ ...salaryForm, bonus: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" placeholder="Deductions ₹" value={salaryForm.deductions} onChange={(e) => setSalaryForm({ ...salaryForm, deductions: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" placeholder="Adv Deduct ₹" value={salaryForm.advanceDeducted} onChange={(e) => setSalaryForm({ ...salaryForm, advanceDeducted: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Amount Paid ₹ *" value={salaryForm.amountPaid} onChange={(e) => setSalaryForm({ ...salaryForm, amountPaid: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <select value={salaryForm.paymentMethod} onChange={(e) => setSalaryForm({ ...salaryForm, paymentMethod: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Save Salary Payslip
            </button>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title={`${verticalLabel} Salary Ledger`}
              rows={filteredSalaries}
              getRowId={(s) => s.id}
              searchKeys={(s) => `${s.staffName} ${s.month} ${s.paymentStatus}`}
              columns={[
                { key: 'emp', label: 'Employee & Month', render: (s) => <div><p className="font-bold text-[#09090B] m-0">{s.staffName}</p><p className="text-[11px] text-zinc-500 m-0">{s.month} • {s.paymentMethod}</p></div> },
                { key: 'net', label: 'Paid / Net', align: 'right', render: (s) => <div><p className="mono-num font-bold text-[#09090B] m-0">₹{Number(s.amountPaid || 0).toLocaleString('en-IN')} / ₹{Number(s.netAmount || 0).toLocaleString('en-IN')}</p><p className="text-[10.5px] text-rose-600 m-0">{Number(s.balanceRemaining) > 0 ? `Bal ₹${Number(s.balanceRemaining)}` : 'Settled'}</p></div> },
                {
                  key: 'act',
                  label: 'Action',
                  align: 'right',
                  render: (s) => (
                    <div className="inline-flex gap-1.5">
                      {Number(s.balanceRemaining) > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminService.updateSalary(s.id, { amountPaid: Number(s.netAmount || 0) });
                            setMsg(`Marked ${s.staffName} salary as PAID`);
                            onRefresh();
                          }}
                          className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.deleteSalary(s.id);
                          setMsg('Payslip deleted');
                          onRefresh();
                        }}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
