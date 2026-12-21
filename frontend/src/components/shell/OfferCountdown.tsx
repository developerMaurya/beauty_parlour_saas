'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Clock, Lock } from 'lucide-react';

interface OfferCountdownProps {
  validFrom?: string | null;
  validUntil?: string | null;
  status?: string;
  compact?: boolean;
  onExpire?: () => void;
}

function getTimeBreakdown(diffMs: number) {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    pad: (n: number) => String(n).padStart(2, '0'),
  };
}

/**
 * Live second-by-second countdown timer for offers with automatic expiry callback.
 */
export function OfferCountdown({
  validFrom,
  validUntil,
  status = 'active',
  compact = true,
  onExpire,
}: OfferCountdownProps) {
  const [now, setNow] = useState<number>(() => Date.now());
  const firedExpireRef = useRef(false);

  const endMs = validUntil ? new Date(validUntil).getTime() : null;
  const startMs = validFrom ? new Date(validFrom).getTime() : null;
  const isInactive = String(status || 'active').toLowerCase() === 'inactive';

  useEffect(() => {
    firedExpireRef.current = false;
  }, [validUntil, status]);

  useEffect(() => {
    if (!endMs || isInactive) return;
    setNow(Date.now());
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endMs && !firedExpireRef.current) {
        firedExpireRef.current = true;
        onExpire?.();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [endMs, isInactive, onExpire]);

  const isExpired = Boolean(endMs && now >= endMs);
  const isScheduled = Boolean(startMs && startMs > now && !isExpired);

  if (compact) {
    if (isExpired) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 border border-rose-200 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 whitespace-nowrap">
          <Lock size={10} /> Closed (Expired)
        </span>
      );
    }
    if (isInactive) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-600 whitespace-nowrap">
          <Lock size={10} /> Closed
        </span>
      );
    }
    if (isScheduled && startMs) {
      const t = getTimeBreakdown(startMs - now);
      return (
        <span className="mono-num inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700 whitespace-nowrap">
          <Clock size={10} /> Starts {t.days > 0 ? `${t.days}d ` : ''}
          {t.pad(t.hours)}h {t.pad(t.minutes)}m
        </span>
      );
    }
    if (endMs) {
      const t = getTimeBreakdown(endMs - now);
      const urgent = endMs - now < 24 * 3600 * 1000;
      return (
        <span
          className={`mono-num inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
            urgent
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <Clock size={10} />
          {t.days > 0 ? `${t.days}d ` : ''}
          {t.pad(t.hours)}h {t.pad(t.minutes)}m {t.pad(t.seconds)}s left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 whitespace-nowrap">
        Ongoing Offer
      </span>
    );
  }

  if (isExpired) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-xs">
          <Lock size={14} /> Offer Validity Ended — Auto-Closed
        </div>
        <span className="text-[11px] font-semibold">Expired</span>
      </div>
    );
  }

  if (isInactive) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-100 px-3.5 py-2.5 text-zinc-700 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-xs">
          <Lock size={14} /> Offer Closed (Inactive)
        </div>
      </div>
    );
  }

  if (!endMs) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-emerald-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-xs">
          <Clock size={14} /> Active Seasonal Offer
        </div>
        <span className="text-[11px] font-semibold">No Fixed Expiry</span>
      </div>
    );
  }

  const targetMs = isScheduled && startMs ? startMs - now : endMs - now;
  const t = getTimeBreakdown(targetMs);

  return (
    <div
      className={`rounded-2xl border p-3.5 ${
        isScheduled ? 'border-indigo-200 bg-indigo-50/70' : 'border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide ${isScheduled ? 'text-indigo-800' : 'text-amber-900'}`}>
          <Clock size={13} /> {isScheduled ? 'Offer Starts In' : 'Offer Ends & Auto-Closes In'}
        </span>
        <span className="text-[10.5px] font-semibold text-zinc-600">
          {new Date(isScheduled && startMs ? startMs : endMs).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          { label: 'Days', value: t.days },
          { label: 'Hours', value: t.pad(t.hours) },
          { label: 'Mins', value: t.pad(t.minutes) },
          { label: 'Secs', value: t.pad(t.seconds) },
        ].map((box) => (
          <div key={box.label} className="rounded-xl bg-white border border-amber-200/80 py-2 px-1 shadow-xs">
            <div className="mono-num text-lg font-extrabold text-[#09090B] leading-none">{box.value}</div>
            <div className="mt-1 text-[9.5px] font-bold uppercase tracking-wider text-zinc-500">{box.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
