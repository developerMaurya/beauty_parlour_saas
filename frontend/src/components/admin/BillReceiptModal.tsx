'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';

function formatBillDate(d?: string | Date | null): string {
  if (!d) return 'Now';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function BillReceiptModal({
  bill,
  onClose,
  onCollectDue,
}: {
  bill: any | null;
  onClose: () => void;
  onCollectDue?: (bill: any) => void;
}) {
  return (
    <ModernModal
      open={Boolean(bill)}
      onClose={onClose}
      title={`Invoice ${bill?.billNumber || ''}`}
      subtitle={`Issued ${formatBillDate(bill?.createdAt)} • ${(bill?.billType || 'POS').toUpperCase()}`}
      maxWidth="max-w-2xl"
    >
      {bill && (
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold text-[#09090B]">Golden Beauty Parlour & Kashi Service</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Nai Bazzar, Sarnath, Varanasi • +91 7651972973</div>
              <div className="text-[11px] text-zinc-500">Billed By: {bill.billedByName || 'Kashi Parlour Admin'}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold uppercase text-zinc-400">Customer</div>
              <div className="font-bold text-[#09090B]">{bill.customerName || 'Walk-in Customer'}</div>
              {(bill.customerPhone || bill.customer?.phone) && (
                <div className="mono-num text-[11px] text-zinc-600">{bill.customerPhone || bill.customer?.phone}</div>
              )}
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  bill.paymentStatus === 'paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : bill.paymentStatus === 'partial'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                }`}
              >
                {String(bill.paymentStatus || 'unpaid').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-zinc-100 text-[10.5px] font-bold uppercase text-zinc-600">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Item Details</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2 text-center">Qty</th>
                  <th className="px-3 py-2 text-right">Rate</th>
                  <th className="px-3 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {(bill.items || []).map((it: any, idx: number) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 text-zinc-500">{idx + 1}</td>
                    <td className="px-3 py-2 font-bold text-[#09090B]">{it.name}</td>
                    <td className="px-3 py-2">
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                        {it.itemType || 'item'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center mono-num">{it.quantity}</td>
                    <td className="px-3 py-2 text-right mono-num">₹{Number(it.unitPrice || 0).toLocaleString('en-IN')}</td>
                    <td className="px-3 py-2 text-right mono-num font-bold text-[#09090B]">
                      ₹{Number(it.totalPrice || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 space-y-1.5">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="mono-num font-semibold">₹{Number(bill.subtotal || bill.grandTotal || 0).toLocaleString('en-IN')}</span>
            </div>
            {Number(bill.discountTotal || 0) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span className="mono-num font-semibold">- ₹{Number(bill.discountTotal).toLocaleString('en-IN')}</span>
              </div>
            )}
            {Number(bill.taxTotal || 0) > 0 && (
              <div className="flex justify-between text-zinc-600">
                <span>Tax</span>
                <span className="mono-num font-semibold">₹{Number(bill.taxTotal).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="border-t border-zinc-200 pt-2 flex justify-between text-sm font-extrabold text-[#09090B]">
              <span>Grand Total</span>
              <span className="mono-num">₹{Number(bill.grandTotal || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Paid ({bill.paymentMethod || 'Cash'})</span>
              <span className="mono-num">₹{Number(bill.paidAmount || 0).toLocaleString('en-IN')}</span>
            </div>
            {Number(bill.balanceAmount || 0) > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Balance Due</span>
                <span className="mono-num">₹{Number(bill.balanceAmount).toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>

          {Array.isArray(bill.payments) && bill.payments.length > 0 && (
            <div className="rounded-xl border border-zinc-200 p-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-zinc-500">Payment History</div>
              {bill.payments.map((pm: any) => (
                <div key={pm.id} className="flex items-center justify-between text-[11px] text-zinc-700">
                  <span>
                    {formatBillDate(pm.paidAt)} • <strong>{pm.paymentMethod}</strong>
                    {pm.notes ? ` (${pm.notes})` : ''}
                  </span>
                  <span className="mono-num font-bold text-emerald-700">₹{Number(pm.amount || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}

          {bill.notes && (
            <div className="rounded-lg bg-indigo-50 px-3 py-2 text-[11px] text-indigo-900">
              <strong>Note:</strong> {bill.notes}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div>
              {Number(bill.balanceAmount || 0) > 0 && onCollectDue && (
                <button
                  type="button"
                  onClick={() => onCollectDue(bill)}
                  className="rounded-xl bg-emerald-600 border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700"
                >
                  Collect Due ₹
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
            >
              <Printer size={13} /> Print Bill / Save PDF
            </button>
          </div>
        </div>
      )}
    </ModernModal>
  );
}
