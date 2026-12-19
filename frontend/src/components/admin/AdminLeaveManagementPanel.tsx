'use client';

import React, { useMemo, useState } from 'react';
import { CalendarDays, UserRound } from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';

type LeavePersonType = 'EMPLOYEE' | 'STUDENT';

interface LeaveRecord {
  id: string;
  personName: string;
  personType: LeavePersonType;
  verticalKey: string;
  vertical: string;
  detail: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  reason: string;
}

interface Props {
  staffList: any[];
  students: any[];
  staffLeaves: any[];
  studentLeaves: any[];
  initialVertical?: string;
  onRefresh: () => void | Promise<void>;
  setMsg: (message: string) => void;
}

const VERTICAL_OPTIONS = [
  { value: 'PARLOUR', label: 'Beauty Parlour' },
  { value: 'EVENTS', label: 'Jay Gurudev Events' },
  { value: 'PLOTTING', label: 'Plotting & Lands' },
  { value: 'RENT', label: 'Office Rent & Bijli' },
  { value: 'SOFTWARE', label: 'RB Software & Tech' },
  { value: 'ELECTRONICS', label: 'Electronics & Solar' },
  { value: 'CONSTRUCTION', label: 'Building Construction' },
  { value: 'VIDEOGRAPHY', label: 'Photo & Videography' },
  { value: 'CAR_BOOKING', label: 'Car Booking & Fleet' },
];

function normalizeVertical(value: unknown): string {
  const vertical = String(value || 'PARLOUR').trim().toUpperCase();
  if (vertical === 'BEAUTY') return 'PARLOUR';
  if (vertical === 'EVENT') return 'EVENTS';
  return vertical;
}

function formatDate(value: unknown): string {
  if (!value) return '—';
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN');
}

export function AdminLeaveManagementPanel({
  staffList,
  students,
  staffLeaves,
  studentLeaves,
  initialVertical,
  onRefresh,
  setMsg,
}: Props) {
  const [personType, setPersonType] = useState<LeavePersonType>('EMPLOYEE');
  const [vertical, setVertical] = useState(initialVertical ? normalizeVertical(initialVertical) : 'ALL');

  React.useEffect(() => {
    setVertical(initialVertical ? normalizeVertical(initialVertical) : 'ALL');
    setPersonId('');
  }, [initialVertical]);
  const [personId, setPersonId] = useState('');
  const [leaveType, setLeaveType] = useState('casual');
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');

  const people = useMemo(() => {
    const records = personType === 'EMPLOYEE' ? staffList : students;
    return records.filter((person) => {
      if (vertical === 'ALL') return true;
      const personVertical =
        personType === 'EMPLOYEE'
          ? person.businessVertical
          : person.vertical || person.businessVertical;
      return normalizeVertical(personVertical) === vertical;
    });
  }, [personType, staffList, students, vertical]);

  const leaveRecords = useMemo<LeaveRecord[]>(() => {
    const staffById = new Map(staffList.map((staff) => [staff.id, staff]));
    const studentsById = new Map(students.map((student) => [student.id, student]));

    return [
      ...staffLeaves.map((leave) => {
        const staff = leave.staff || staffById.get(leave.staffId);
        const normalizedVertical = normalizeVertical(staff?.businessVertical);
        return {
          id: `employee-${leave.id}`,
          personName: staff?.name || 'Employee',
          personType: 'EMPLOYEE' as const,
          verticalKey: normalizedVertical,
          vertical: VERTICAL_OPTIONS.find((option) => option.value === normalizedVertical)?.label || normalizedVertical,
          detail: staff?.designation || 'Employee',
          leaveType: leave.leaveType || 'casual',
          fromDate: formatDate(leave.fromDate || leave.startDate),
          toDate: formatDate(leave.toDate || leave.endDate || leave.fromDate || leave.startDate),
          reason: leave.reason || '',
        };
      }),
      ...studentLeaves.map((leave) => {
        const student = leave.student || studentsById.get(leave.studentId);
        const normalizedVertical = normalizeVertical(student?.vertical || student?.businessVertical);
        return {
          id: `student-${leave.id}`,
          personName: student?.name || 'Student',
          personType: 'STUDENT' as const,
          verticalKey: normalizedVertical,
          vertical: VERTICAL_OPTIONS.find((option) => option.value === normalizedVertical)?.label || normalizedVertical,
          detail: student?.course || 'Student',
          leaveType: leave.leaveType || 'personal',
          fromDate: formatDate(leave.fromDate),
          toDate: formatDate(leave.toDate || leave.fromDate),
          reason: leave.reason || '',
        };
      }),
    ].filter(
      (record) =>
        record.personType === personType &&
        (vertical === 'ALL' || record.verticalKey === vertical),
    );
  }, [staffLeaves, studentLeaves, staffList, students, personType, vertical]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (toDate < fromDate) {
      setMsg('Leave end date cannot be before its start date.');
      return;
    }

    const selectedPerson = people.find((person) => person.id === personId);
    if (!selectedPerson) {
      setMsg(`Select a ${personType === 'EMPLOYEE' ? 'employee' : 'student'} for this vertical.`);
      return;
    }

    const leavePayload = { leaveType, fromDate, toDate, reason };
    if (personType === 'EMPLOYEE') {
      await adminService.createLeave({ ...leavePayload, staffId: personId });
    } else {
      await adminService.createStudentLeave({ ...leavePayload, studentId: personId });
    }

    setMsg(`Leave record added for ${selectedPerson.name}.`);
    setPersonId('');
    setReason('');
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-4">
        <div>
          <h2 className="m-0 text-base font-extrabold text-[#09090B]">Staff &amp; Student Leave Records</h2>
          <p className="mt-1 mb-0 text-xs text-zinc-500">Choose a vertical and person, then record the leave dates. No approval step is needed.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            Person type
            <select
              value={personType}
              onChange={(event) => {
                if (event.target.value === 'EMPLOYEE' || event.target.value === 'STUDENT') {
                  setPersonType(event.target.value);
                }
                setPersonId('');
              }}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-xs text-[#09090B]"
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="STUDENT">Student</option>
            </select>
          </label>

          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            Business vertical
            <select
              value={vertical}
              onChange={(event) => {
                setVertical(event.target.value);
                setPersonId('');
              }}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-xs text-[#09090B]"
            >
              <option value="ALL">All Verticals</option>
              {VERTICAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            {personType === 'EMPLOYEE' ? 'Employee' : 'Student'}
            <select
              required
              value={personId}
              onChange={(event) => setPersonId(event.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-xs text-[#09090B]"
            >
              <option value="">Select {personType === 'EMPLOYEE' ? 'employee' : 'student'}</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}{person.designation ? ` — ${person.designation}` : person.course ? ` — ${person.course}` : ''}
                </option>
              ))}
            </select>
            {people.length === 0 && (
              <span className="block font-medium text-amber-700">No {personType === 'EMPLOYEE' ? 'employees' : 'students'} found in this vertical.</span>
            )}
          </label>

          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            Leave type
            <select
              value={leaveType}
              onChange={(event) => setLeaveType(event.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-xs text-[#09090B]"
            >
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="earned">Earned</option>
              <option value="personal">Personal</option>
              <option value="other">Other</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_auto] lg:items-end">
          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            From date
            <span className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-3">
              <CalendarDays size={14} className="text-zinc-500" />
              <input required type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="w-full border-0 bg-transparent py-2.5 text-xs text-[#09090B] outline-none" />
            </span>
          </label>
          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            To date
            <span className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-3">
              <CalendarDays size={14} className="text-zinc-500" />
              <input required type="date" min={fromDate} value={toDate} onChange={(event) => setToDate(event.target.value)} className="w-full border-0 bg-transparent py-2.5 text-xs text-[#09090B] outline-none" />
            </span>
          </label>
          <label className="space-y-1 text-[11px] font-bold text-zinc-600">
            Reason / note
            <input required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Enter reason for leave" className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-xs text-[#09090B]" />
          </label>
          <button type="submit" disabled={!people.length} className="inline-flex items-center justify-center gap-2 rounded-xl border-0 bg-[#09090B] px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
            <UserRound size={14} /> Record Leave
          </button>
        </div>
      </form>

      <ModernDataList
        title="Leave History"
        subtitle="Employee and student leave records across business verticals"
        rows={leaveRecords}
        getRowId={(record) => record.id}
        searchKeys={(record) => `${record.personName} ${record.personType} ${record.vertical} ${record.detail} ${record.leaveType} ${record.reason}`}
        columns={[
          {
            key: 'person',
            label: 'Person & Vertical',
            render: (record) => (
              <div>
                <p className="m-0 font-bold text-[#09090B]">{record.personName} <span className="text-[10px] font-semibold text-indigo-600">({record.personType})</span></p>
                <p className="m-0 text-[11px] text-zinc-500">{record.vertical} • {record.detail}</p>
              </div>
            ),
          },
          {
            key: 'leave',
            label: 'Leave',
            render: (record) => (
              <div>
                <p className="m-0 font-semibold capitalize text-[#09090B]">{record.leaveType}</p>
                <p className="m-0 text-[11px] text-zinc-500">{record.reason}</p>
              </div>
            ),
          },
          {
            key: 'dates',
            label: 'Date range',
            render: (record) => <span className="text-xs font-semibold text-[#09090B]">{record.fromDate} → {record.toDate}</span>,
          },
        ]}
      />
    </div>
  );
}
