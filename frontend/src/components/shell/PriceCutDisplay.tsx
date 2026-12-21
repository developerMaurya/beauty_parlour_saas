'use client';

import React from 'react';
import { resolveServicePricing } from '@/lib/format';

export function PriceCutDisplay({
  price,
  discountPrice,
  originalPrice,
  align = 'right',
  size = 'sm',
  emptyLabel = 'Optional',
}: {
  price: unknown;
  discountPrice?: unknown;
  originalPrice?: unknown;
  align?: 'left' | 'right';
  size?: 'xs' | 'sm' | 'lg';
  emptyLabel?: string;
}) {
  const pr = resolveServicePricing(price, discountPrice, originalPrice);

  if (!pr.finalLabel) {
    return (
      <span className={`text-[11px] font-semibold text-zinc-500 ${align === 'right' ? 'block text-right' : ''}`}>
        {emptyLabel}
      </span>
    );
  }

  const finalCls =
    size === 'lg'
      ? 'mono-num text-lg font-black text-[#09090B]'
      : size === 'xs'
        ? 'mono-num text-xs font-extrabold text-[#09090B]'
        : 'mono-num text-sm font-extrabold text-[#09090B]';

  const cutCls =
    size === 'lg'
      ? 'mono-num text-xs font-semibold text-zinc-500 line-through decoration-rose-500 decoration-[1.5px]'
      : 'mono-num text-[11px] font-semibold text-zinc-500 line-through decoration-rose-500 decoration-[1.5px]';

  return (
    <div className={align === 'right' ? 'text-right space-y-0.5' : 'text-left space-y-0.5'}>
      <div className={`flex flex-wrap items-baseline gap-1.5 ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
        {pr.regularLabel && <span className={cutCls}>{pr.regularLabel}</span>}
        <span className={finalCls}>{pr.finalLabel}</span>
      </div>
      {pr.hasDiscount && (
        <div className={align === 'right' ? 'flex justify-end' : 'flex justify-start'}>
          <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
            Discount ₹{pr.savingsAmount.toLocaleString('en-IN')} ({pr.savingsPercent}% OFF)
          </span>
        </div>
      )}
      {pr.extraLabel && (
        <div className="text-[10px] font-semibold text-indigo-700">Offer: {pr.extraLabel}</div>
      )}
    </div>
  );
}
