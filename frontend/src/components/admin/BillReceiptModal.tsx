'use client';

import React from 'react';
import { CalendarClock, FileDown, MessageCircle, Printer, Wallet } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';

function formatBillDateTime(d?: string | Date | null): string {
  if (!d) return 'Now';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableInvoiceHtml(bill: any): string {
  const items: any[] = Array.isArray(bill?.items) ? bill.items : [];
  const payments: any[] = Array.isArray(bill?.payments) ? bill.payments : [];
  const subtotal = Number(bill?.subtotal || bill?.grandTotal || 0);
  const discount = Number(bill?.discountTotal || 0);
  const tax = Number(bill?.taxTotal || 0);
  const grandTotal = Number(bill?.grandTotal || 0);
  const paid = Number(bill?.paidAmount || 0);
  const balance = Number(bill?.balanceAmount || 0);
  const status = String(bill?.paymentStatus || 'unpaid').toUpperCase();

  const itemsRows = items
    .map(
      (it, idx) => `
      <tr>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;color:#52525b;">${idx + 1}</td>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;font-weight:700;color:#09090b;">${escapeHtml(it.name)}</td>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;text-transform:uppercase;font-size:10px;font-weight:700;color:#3f3f46;">${escapeHtml(it.itemType || 'item')}</td>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;text-align:center;">${Number(it.quantity || 1)}</td>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;text-align:right;font-family:monospace;">₹${Number(it.unitPrice || 0).toLocaleString('en-IN')}</td>
        <td style="padding:9px 10px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:700;font-family:monospace;">₹${Number(it.totalPrice || 0).toLocaleString('en-IN')}</td>
      </tr>`,
    )
    .join('');

  const paymentRows = payments
    .map(
      (pm, idx) => `
      <tr>
        <td style="padding:7px 10px;border-bottom:1px solid #e4e4e7;">${idx + 1}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e4e4e7;">${escapeHtml(formatBillDateTime(pm.paidAt))}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e4e4e7;font-weight:700;">${escapeHtml(pm.paymentMethod || 'Cash')}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e4e4e7;color:#52525b;">${escapeHtml(pm.notes || pm.paymentType || 'Installment')}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:700;color:#047857;font-family:monospace;">₹${Number(pm.amount || 0).toLocaleString('en-IN')}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(bill?.billNumber || '')}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #09090b; margin: 0; padding: 24px; background: #fff; }
    .box { max-width: 780px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden; }
    .head { background: #09090b; color: #fff; padding: 22px 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: 0.04em; background: ${balance <= 0 ? '#10b981' : paid > 0 ? '#f59e0b' : '#ef4444'}; color: #fff; }
    .section { padding: 18px 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #f4f4f5; padding: 9px 10px; text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #52525b; border-bottom: 1px solid #e4e4e7; }
    .totals { margin-left: auto; width: 320px; border: 1px solid #e4e4e7; border-radius: 10px; padding: 12px 14px; background: #fafafa; font-size: 12.5px; }
    .row { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { border-top: 1px solid #d4d4d8; margin-top: 6px; padding-top: 8px; font-size: 15px; font-weight: 800; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div>
        <div style="font-size:19px;font-weight:800;">Golden Beauty Parlour &amp; Kashi Service</div>
        <div style="font-size:12px;color:#d4d4d8;margin-top:4px;">kashiservice.com • Nai Bazzar, Sarnath, Varanasi • +91 7651972973</div>
        <div style="font-size:11px;color:#a1a1aa;margin-top:2px;">Billed By: ${escapeHtml(bill?.billedByName || 'Kashi Parlour Admin')}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:16px;font-weight:800;font-family:monospace;">${escapeHtml(bill?.billNumber || 'INVOICE')}</div>
        <div style="font-size:11.5px;color:#d4d4d8;margin-top:3px;">${escapeHtml(formatBillDateTime(bill?.createdAt))}</div>
        <div style="margin-top:8px;"><span class="badge">${escapeHtml(status)}</span></div>
      </div>
    </div>

    <div class="section" style="border-bottom:1px solid #e4e4e7;background:#fafafa;display:flex;justify-content:space-between;gap:12px;">
      <div>
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#71717a;">Billed To Customer</div>
        <div style="font-size:14px;font-weight:800;margin-top:3px;">${escapeHtml(bill?.customerName || 'Walk-in Customer')}</div>
        ${bill?.customerPhone || bill?.customer?.phone ? `<div style="font-size:12px;color:#3f3f46;margin-top:2px;">Phone: ${escapeHtml(bill?.customerPhone || bill?.customer?.phone)}</div>` : ''}
      </div>
      <div style="text-align:right;">
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#71717a;">Bill Type</div>
        <div style="font-size:12.5px;font-weight:700;margin-top:3px;">${escapeHtml((bill?.billType || 'POS').toUpperCase())} • ${escapeHtml(bill?.paymentMethod || 'Cash')}</div>
      </div>
    </div>

    <div class="section">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Item / Service</th>
            <th>Type</th>
            <th style="text-align:center;">Qty</th>
            <th style="text-align:right;">Rate</th>
            <th style="text-align:right;">Total</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>

      <div style="margin-top:16px;">
        <div class="totals">
          <div class="row"><span>Subtotal</span><strong style="font-family:monospace;">₹${subtotal.toLocaleString('en-IN')}</strong></div>
          ${discount > 0 ? `<div class="row" style="color:#047857;"><span>Discount</span><strong style="font-family:monospace;">- ₹${discount.toLocaleString('en-IN')}</strong></div>` : ''}
          ${tax > 0 ? `<div class="row"><span>Tax</span><strong style="font-family:monospace;">₹${tax.toLocaleString('en-IN')}</strong></div>` : ''}
          <div class="row grand"><span>Grand Total</span><strong style="font-family:monospace;">₹${grandTotal.toLocaleString('en-IN')}</strong></div>
          <div class="row" style="color:#047857;font-weight:700;"><span>Total Paid (Jama)</span><strong style="font-family:monospace;">₹${paid.toLocaleString('en-IN')}</strong></div>
          ${balance > 0 ? `<div class="row" style="color:#dc2626;font-weight:800;"><span>Remaining Udhar (Due)</span><strong style="font-family:monospace;">₹${balance.toLocaleString('en-IN')}</strong></div>` : ''}
        </div>
      </div>

      ${
        payments.length > 0
          ? `<div style="margin-top:20px;">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#52525b;margin-bottom:6px;">Payment Installment History (Kis Din Kitna Diya)</div>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Payment Date &amp; Time</th>
                    <th>Mode</th>
                    <th>Notes</th>
                    <th style="text-align:right;">Paid Amount</th>
                  </tr>
                </thead>
                <tbody>${paymentRows}</tbody>
              </table>
            </div>`
          : ''
      }

      ${bill?.notes ? `<div style="margin-top:14px;padding:10px 12px;border-radius:8px;background:#eef2ff;color:#1e1b4b;font-size:11.5px;"><strong>Bill Note:</strong> ${escapeHtml(bill.notes)}</div>` : ''}
      <div style="margin-top:20px;border-top:1px dashed #d4d4d8;padding-top:10px;text-align:center;font-size:11px;color:#71717a;">
        Thank you for visiting Golden Beauty Parlour &amp; Kashi Service (kashiservice.com)! For inquiries call +91 7651972973.
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function triggerInvoicePdfPrint(bill: any) {
  if (!bill || typeof window === 'undefined') return;
  const html = buildPrintableInvoiceHtml(bill);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  }, 250);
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
  const phone = String(bill?.customerPhone || bill?.customer?.phone || '').replace(/\D/g, '');
  const waHref = (() => {
    if (!bill || phone.length < 10) return '';
    const itemsText = (Array.isArray(bill.items) ? bill.items : [])
      .map((it: any) => `• ${it.name} ×${it.quantity} = ₹${Number(it.totalPrice || 0).toLocaleString('en-IN')}`)
      .join('\n');
    const installmentsText = (Array.isArray(bill.payments) ? bill.payments : [])
      .map((pm: any) => `• ${formatBillDateTime(pm.paidAt)}: ₹${Number(pm.amount || 0).toLocaleString('en-IN')} (${pm.paymentMethod})`)
      .join('\n');
    const txt = [
      `*Golden Beauty Parlour & Kashi Service*`,
      `_kashiservice.com • +91 7651972973_`,
      `Invoice: *${bill.billNumber}* (${formatBillDateTime(bill.createdAt)})`,
      `Customer: ${bill.customerName || 'Walk-in Client'}`,
      ``,
      `*Items:*`,
      itemsText,
      ``,
      `Grand Total: *₹${Number(bill.grandTotal || 0).toLocaleString('en-IN')}*`,
      `Total Paid (Jama): *₹${Number(bill.paidAmount || 0).toLocaleString('en-IN')}*`,
      Number(bill.balanceAmount || 0) > 0
        ? `Remaining Udhar (Due): *₹${Number(bill.balanceAmount).toLocaleString('en-IN')}*`
        : `Status: *PAID IN FULL ✅*`,
      installmentsText ? `\n*Payment History:*\n${installmentsText}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${encodeURIComponent(txt)}`;
  })();

  return (
    <ModernModal
      open={Boolean(bill)}
      onClose={onClose}
      title={`Invoice ${bill?.billNumber || ''}`}
      subtitle={`Issued ${formatBillDateTime(bill?.createdAt)} • ${(bill?.billType || 'POS').toUpperCase()}`}
      maxWidth="max-w-2xl"
    >
      {bill && (
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl border border-zinc-200 bg-[#09090B] p-4 text-white flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold tracking-tight">Golden Beauty Parlour &amp; Kashi Service</div>
              <div className="text-[11px] text-zinc-300 mt-0.5">Nai Bazzar, Sarnath, Varanasi • +91 7651972973</div>
              <div className="text-[11px] text-zinc-400">Billed By: {bill.billedByName || 'Kashi Parlour Admin'}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Customer</div>
              <div className="font-bold text-white text-sm">{bill.customerName || 'Walk-in Customer'}</div>
              {(bill.customerPhone || bill.customer?.phone) && (
                <div className="mono-num text-[11px] text-zinc-300">{bill.customerPhone || bill.customer?.phone}</div>
              )}
              <span
                className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  bill.paymentStatus === 'paid'
                    ? 'bg-emerald-500 text-white'
                    : bill.paymentStatus === 'partial'
                      ? 'bg-amber-500 text-white'
                      : 'bg-rose-500 text-white'
                }`}
              >
                {bill.paymentStatus === 'paid'
                  ? 'PAID IN FULL'
                  : bill.paymentStatus === 'partial'
                    ? 'PARTIAL (UDHAR DUE)'
                    : 'UNPAID (UDHAR)'}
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
              <span>Total Paid (Jama)</span>
              <span className="mono-num">₹{Number(bill.paidAmount || 0).toLocaleString('en-IN')}</span>
            </div>
            {Number(bill.balanceAmount || 0) > 0 && (
              <div className="flex justify-between rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-rose-700 font-extrabold">
                <span>Remaining Udhar (Balance Due)</span>
                <span className="mono-num">₹{Number(bill.balanceAmount).toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-zinc-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-zinc-600">
                <CalendarClock size={13} /> Payment History (Kis Din Kitna Diya)
              </span>
              <span className="mono-num text-[10.5px] font-bold text-zinc-500">
                {(bill.payments || []).length} payment{(bill.payments || []).length === 1 ? '' : 's'}
              </span>
            </div>
            {!Array.isArray(bill.payments) || bill.payments.length === 0 ? (
              <p className="text-[11px] text-rose-600 font-semibold m-0">
                No payment received yet (Full Udhar — Pending Collection).
              </p>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {bill.payments.map((pm: any, idx: number) => (
                  <div key={pm.id || idx} className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 border border-zinc-200/70 px-3 py-2 text-[11px]">
                    <div className="min-w-0">
                      <div className="font-bold text-[#09090B]">
                        {formatBillDateTime(pm.paidAt)} • <span className="text-indigo-700">{pm.paymentMethod || 'Cash'}</span>
                      </div>
                      {pm.notes && <div className="text-[10.5px] text-zinc-500">{pm.notes}</div>}
                    </div>
                    <span className="mono-num font-extrabold text-emerald-700 shrink-0">
                      +₹{Number(pm.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {bill.notes && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-[11px] text-indigo-950">
              <strong>Bill / Udhar Note:</strong> {bill.notes}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {Number(bill.balanceAmount || 0) > 0 && onCollectDue && (
                <button
                  type="button"
                  onClick={() => onCollectDue(bill)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700"
                >
                  <Wallet size={13} /> Collect Udhar ₹
                </button>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 no-underline hover:bg-emerald-100"
                >
                  <MessageCircle size={13} /> Send on WhatsApp
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => triggerInvoicePdfPrint(bill)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
            >
              <FileDown size={13} /> <Printer size={13} /> Save PDF / Print Bill
            </button>
          </div>
        </div>
      )}
    </ModernModal>
  );
}
