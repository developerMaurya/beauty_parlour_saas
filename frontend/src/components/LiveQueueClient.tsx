'use client';

import React, { useCallback, useState } from 'react';
import { Tv, RefreshCw, UserCheck, Clock, Search } from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { useSocket } from '@/hooks/useSocket';
import type { AppointmentRecord } from '@/types';

export function LiveQueueClient({ initialQueue }: { initialQueue: AppointmentRecord[] }) {
  const [queue, setQueue] = useState<AppointmentRecord[]>(Array.isArray(initialQueue) ? initialQueue : []);
  const [refreshing, setRefreshing] = useState(false);
  const [trackQuery, setTrackQuery] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackResult, setTrackResult] = useState<{ matches: any[]; currentServing: string | null; waitingCount: number } | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res: any = await publicService.getLiveQueue();
      const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.queue) ? res.data.queue : [];
      setQueue(rows);
    } finally {
      setRefreshing(false);
    }
  }, []);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTracking(true);
    try {
      const res = await publicService.trackBooking(trackQuery.trim());
      setTrackResult(res.data || { matches: [], currentServing: null, waitingCount: 0 });
    } finally {
      setTracking(false);
    }
  }

  useSocket(refresh);

  return (
    <div className="min-h-[82vh] bg-[#F8FAFC] py-6 sm:py-9">
      <div className="kashi-container">
        <div className="kashi-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
              <Tv className="h-5 w-5 text-[#16A34A]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1F2937] sm:text-2xl m-0">
                Golden Beauty Live Queue
              </h1>
              <p className="text-xs text-[#6B7280] m-0">
                Real-time token status board &amp; specialist chair assignment
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="kashi-btn-primary inline-flex items-center gap-2 border-0 px-4 py-2 text-xs cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Sync Queue
          </button>
        </div>

        {/* Online Track My Booking / Token Search */}
        <div className="kashi-card mt-5 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#15803D] m-0">Track My Booking / Token Number</h2>
              <p className="text-xs text-[#6B7280] m-0">Enter your Phone Number, Token (e.g. B-101), or Appointment ID (APT-...)</p>
            </div>
            <form onSubmit={handleTrack} className="flex w-full sm:w-auto gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                <input
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  placeholder="Phone or Token e.g. B-101"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={tracking}
                className="kashi-btn-gold border-0 px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                {tracking ? 'Checking...' : 'Track Status'}
              </button>
            </form>
          </div>

          {trackResult && (
            <div className="mt-4 border-t border-[#E5E7EB] pt-4">
              <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
                <span>Currently Serving: <strong className="text-[#15803D]">{trackResult.currentServing || 'Next Ready'}</strong></span>
                <span>•</span>
                <span>Waiting in Floor Queue: <strong>{trackResult.waitingCount}</strong></span>
              </div>
              {trackResult.matches.length === 0 ? (
                <p className="text-xs font-semibold text-rose-700">No booking matched &quot;{trackQuery}&quot;. Please check phone or booking number.</p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {trackResult.matches.map((m) => (
                    <div key={m.id} className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs">
                      <div>
                        <span className="rounded bg-[#15803D] px-2 py-0.5 font-extrabold text-white">{m.tokenDisplay || m.appointmentNumber}</span>
                        <strong className="ml-2 text-[#1F2937]">{m.customer?.name}</strong>
                        <div className="mt-1 text-[11px] text-[#6B7280]">{m.date} • {m.scheduledStartTime} • Artist: {m.staff?.name || 'Senior Stylist'}</div>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-[#F0FDF4] px-2.5 py-0.5 font-bold uppercase text-[#14532D]">{m.queueStatus || m.status}</span>
                        {m.queueStatus === 'WAITING' && <div className="mt-1 text-[10.5px] font-bold text-[#15803D]">{m.waitingAhead} ahead</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {queue.map((item) => {
            const isServing = item.queueStatus === 'IN_SERVICE';
            const isCalled = item.queueStatus === 'CALLED';
            return (
              <div
                key={item.id}
                className={`kashi-card p-5 transition ${
                  isServing
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : isCalled
                      ? 'border-[#e8c67a] bg-[#F0FDF4]'
                      : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="mono-num rounded-xl bg-[#15803D] px-3 py-1 text-base font-extrabold text-white">
                    {item.tokenDisplay || `B-${item.tokenNumber || 101}`}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                      isServing
                        ? 'bg-emerald-100 text-emerald-800'
                        : isCalled
                          ? 'bg-[#F0FDF4] text-[#14532D] border border-[#e8c67a]'
                          : 'bg-[#ECFDF5] text-[#15803D]'
                    }`}
                  >
                    {item.queueStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-3.5 text-base font-bold text-[#1F2937]">{item.customer?.name || 'Guest'}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <UserCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                    {item.staff?.name || 'Senior Artist'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-[#15803D]" />
                    {item.chairOrStation || 'Station 1'}
                  </span>
                </div>
              </div>
            );
          })}
          {queue.length === 0 && (
            <div className="kashi-card col-span-full py-12 text-center text-sm font-medium text-[#6B7280]">
              No active queue tokens right now. Book a slot to join the queue!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
