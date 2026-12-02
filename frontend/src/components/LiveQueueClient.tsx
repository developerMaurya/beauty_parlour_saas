'use client';

import React, { useCallback, useState } from 'react';
import { Tv, RefreshCw, UserCheck, Clock } from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { useSocket } from '@/hooks/useSocket';
import type { AppointmentRecord } from '@/types';

export function LiveQueueClient({ initialQueue }: { initialQueue: AppointmentRecord[] }) {
  const [queue, setQueue] = useState<AppointmentRecord[]>(Array.isArray(initialQueue) ? initialQueue : []);
  const [refreshing, setRefreshing] = useState(false);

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

  useSocket(refresh);

  return (
    <div className="min-h-[82vh] bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-900/40">
              <Tv className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">Golden Beauty Live Queue Display</h1>
              <p className="text-xs text-slate-400">
                Real-time Socket.IO Token Status Board • Station Assignment
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Sync Queue
          </button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {queue.map((item) => {
            const isServing = item.queueStatus === 'IN_SERVICE';
            const isCalled = item.queueStatus === 'CALLED';
            return (
              <div
                key={item.id}
                className={`rounded-3xl border p-6 transition ${
                  isServing
                    ? 'border-emerald-500/60 bg-emerald-950/30'
                    : isCalled
                      ? 'border-amber-400/60 bg-amber-950/30'
                      : 'border-slate-800 bg-slate-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-white/10 px-3.5 py-1.5 text-xl font-black tracking-tight text-white">
                    {item.tokenDisplay || `B-${item.tokenNumber || 101}`}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                      isServing
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isCalled
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {item.queueStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-4 text-lg font-bold text-white">{item.customer?.name || 'Guest'}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-rose-400" />
                    {item.staff?.name || 'Senior Artist'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-sky-400" />
                    {item.chairOrStation || 'Station 1'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

