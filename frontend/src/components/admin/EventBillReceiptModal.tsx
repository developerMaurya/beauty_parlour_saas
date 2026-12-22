'use client';

import React from 'react';
import { CalendarClock, FileDown, MapPin, MessageCircle, Printer, Wallet } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(d?: string | Date | null): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function buildEventBillHtml(booking: any): string {
  const history: any[] = Array.isArray(booking?.addOnCharges) ? booking.addOnCharges : [];
  const total = Number(booking?.totalAmount || 0);
  const paid = Number(booking?.advancePaid || 0);
  const due = Number(booking?.balanceAmount || Math.max(0, total - paid));
  const status = String(booking?.status || (due <= 0 && total > 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID')).toUpperCase();

  const paymentRows =
    history.length > 0
      ? history
          .map(
            (pm, idx) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;color:#52525b;">${idx + 1}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;">${escapeHtml(pm.date || '—')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;font-weight:700;">${escapeHtml(pm.paidBy || booking?.customerName || 'Client')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;text-transform:uppercase;font-size:10px;font-weight:700;color:#3730a3;">${escapeHtml(pm.mode || 'CASH')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;color:#52525b;">${escapeHtml(pm.note || 'Payment Received')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:700;color:#047857;font-family:monospace;">₹${Number(pm.amount || 0).toLocaleString('en-IN')}</td>
      </tr>`,
          )
          .join('')
      : `<tr><td colspan="6" style="padding:14px;text-align:center;color:#71717a;">${paid > 0 ? `Initial Advance / Paid: ₹${paid.toLocaleString('en-IN')}` : 'No payment received yet.'}</td></tr>`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Event Bill ${escapeHtml(booking?.bookingNumber || '')}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #09090b; margin: 0; padding: 24px; background: #fff; }
    .box { max-width: 780px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden; }
    .head { background: #0f172a; color: #fff; padding: 22px 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; background: ${due <= 0 && total > 0 ? '#10b981' : paid > 0 ? '#f59e0b' : '#ef4444'}; color: #fff; }
    .section { padding: 18px 24px; }
    .grid { display: flex; gap: 10px; margin-bottom: 16px; }
    .card { flex: 1; border: 1px solid #e4e4e7; border-radius: 10px; padding: 10px 12px; background: #fafafa; }
    .lbl { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #71717a; }
    .val { font-size: 17px; font-weight: 800; font-family: monospace; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #f4f4f5; padding: 9px 10px; text-align: left; font-size: 10.5px; text-transform: uppercase; color: #52525b; border-bottom: 1px solid #e4e4e7; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div>
        <div style="font-size:20px;font-weight:800;color:#fbbf24;">Jay Gurudev Event &amp; Management</div>
        <div style="font-size:12px;color:#e2e8f0;margin-top:2px;">Kashi Service • www.kashiservice.com</div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:5px;">Nai Bazzar, Sarnath, Varanasi (U.P.)</div>
        <div style="font-size:12px;font-weight:700;color:#fff;margin-top:2px;">Mob / WhatsApp: +91 7651972973</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:15px;font-weight:800;font-family:monospace;">${escapeHtml(booking?.bookingNumber || 'EVT-BILL')}</div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">Bill Date: ${escapeHtml(formatDate(new Date()))}</div>
        <div style="margin-top:8px;"><span class="badge">${escapeHtml(status)}</span></div>
      </div>
    </div>

    <div class="section" style="border-bottom:1px solid #e4e4e7;background:#f8fafc;display:flex;justify-content:space-between;gap:16px;">
      <div>
        <div class="lbl">Customer Details</div>
        <div style="font-size:14px;font-weight:800;margin-top:3px;">${escapeHtml(booking?.customerName || 'Event Client')}</div>
        <div style="font-size:12px;color:#3f3f46;margin-top:2px;">Phone: ${escapeHtml(booking?.customerPhone || '—')}</div>
      </div>
      <div style="text-align:right;">
        <div class="lbl">Booked Event &amp; Venue</div>
        <div style="font-size:13.5px;font-weight:800;color:#3730a3;margin-top:3px;">${escapeHtml(booking?.itemName || 'Event Package')}</div>
        <div style="font-size:12px;color:#3f3f46;margin-top:2px;">Event Date: <strong>${escapeHtml(booking?.eventDate || 'TBD')}</strong> • ${escapeHtml(booking?.venue || 'Varanasi')}</div>
      </div>
    </div>

    <div class="section">
      <div class="grid">
        <div class="card">
          <div class="lbl">Total Deal Amount</div>
          <div class="val">₹${total.toLocaleString('en-IN')}</div>
        </div>
        <div class="card" style="background:#ecfdf5;border-color:#a7f3d0;">
          <div class="lbl" style="color:#047857;">Total Paid (Jama)</div>
          <div class="val" style="color:#047857;">₹${paid.toLocaleString('en-IN')}</div>
        </div>
        <div class="card" style="background:${due > 0 ? '#fef2f2' : '#eef2ff'};border-color:${due > 0 ? '#fecaca' : '#c7d2fe'};">
          <div class="lbl" style="color:${due > 0 ? '#b91c1c' : '#3730a3'};">Remaining Due (Baaki)</div>
          <div class="val" style="color:${due > 0 ? '#b91c1c' : '#3730a3'};">₹${due.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#52525b;margin-bottom:6px;">
        Payment Receipt History (Kis Din Kisne Kitna Diya)
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:32px;">#</th>
            <th>Date</th>
            <th>Paid By</th>
            <th>Mode</th>
            <th>Note / Purpose</th>
            <th style="text-align:right;">Amount ₹</th>
          </tr>
        </thead>
        <tbody>${paymentRows}</tbody>
      </table>

      ${booking?.notes ? `<div style="margin-top:14px;padding:10px 12px;border-radius:8px;background:#eef2ff;color:#1e1b4b;font-size:11.5px;"><strong>Note:</strong> ${escapeHtml(booking.notes)}</div>` : ''}

      <div style="margin-top:24px;display:flex;justify-content:space-between;font-size:11px;color:#71717a;border-top:1px dashed #d4d4d8;padding-top:10px;">
        <span>Jay Gurudev Event &amp; Management • Kashi Service (kashiservice.com)</span>
        <span>Authorized Signature</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function triggerEventBillPrint(booking: any) {
  if (!booking || typeof window === 'undefined') return;
  const html = buildEventBillHtml(booking);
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

export function EventBillReceiptModal({
  booking,
  onClose,
  onAddPayment,
}: {
  booking: any | null;
  onClose: () => void;
  onAddPayment?: (booking: any) => void;
}) {
  const history: any[] = Array.isArray(booking?.addOnCharges) ? booking.addOnCharges : [];
  const total = Number(booking?.totalAmount || 0);
  const paid = Number(booking?.advancePaid || 0);
  const due = Number(booking?.balanceAmount || Math.max(0, total - paid));
  const phone = String(booking?.customerPhone || '').replace(/\D/g, '');

  const waHref = (() => {
    if (!booking || phone.length < 10) return '';
    const payLines = history
      .map((pm: any) => `• ${pm.date || '—'} (${pm.paidBy || booking.customerName}): ₹${Number(pm.amount || 0).toLocaleString('en-IN')} [${pm.mode || 'CASH'}]`)
      .join('\n');
    const txt = [
      `*Jay Gurudev Event & Management*`,
      `_Kashi Service • kashiservice.com • Nai Bazzar, Sarnath, Varanasi_`,
      `Contact: *+91 7651972973*`,
      ``,
      `Bill No: *${booking.bookingNumber || 'EVT'}*`,
      `Customer: *${booking.customerName}*`,
      `Event: *${booking.itemName}*`,
      `Event Date: ${booking.eventDate || 'TBD'} | Venue: ${booking.venue || 'Varanasi'}`,
      ``,
      `Total Deal Amount: *₹${total.toLocaleString('en-IN')}*`,
      `Total Paid (Jama): *₹${paid.toLocaleString('en-IN')}*`,
      due > 0 ? `Remaining Due (Baaki): *₹${due.toLocaleString('en-IN')}*` : `Status: *PAID IN FULL ✅*`,
      payLines ? `\n*Payment History:*\n${payLines}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${encodeURIComponent(txt)}`;
  })();

  return (
    <ModernModal
      open={Boolean(booking)}
      onClose={onClose}
      title={`Event Payment Bill — ${booking?.bookingNumber || ''}`}
      subtitle={`Jay Gurudev Event & Management • Kashi Service (+91 7651972973)`}
      maxWidth="max-w-2xl"
    >
      {booking && (
        <div className="space-y-4 text-xs">
          {/* Branded Header */}
          <div className="rounded-2xl bg-[#0F172A] p-4 text-white flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-base font-extrabold text-amber-400">Jay Gurudev Event &amp; Management</div>
              <div className="text-[11px] text-slate-300">Kashi Service • kashiservice.com • Nai Bazzar, Sarnath, Varanasi</div>
              <div className="text-[11px] font-bold text-white mt-0.5">Mob / WhatsApp: +91 7651972973</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase text-slate-400">Customer</div>
              <div className="text-sm font-bold text-white">{booking.customerName}</div>
              <div className="mono-num text-[11px] text-slate-300">{booking.customerPhone}</div>
            </div>
          </div>

          {/* Event Details */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase text-zinc-500">Booked Event / Package</div>
              <div className="font-extrabold text-sm text-indigo-800">{booking.itemName}</div>
              <div className="text-[11px] text-zinc-600 mt-0.5">
                Date: <strong>{booking.eventDate || 'TBD'}</strong> • <MapPin size={11} className="inline mx-0.5" />{booking.venue || 'Varanasi'}
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-[10.5px] font-extrabold uppercase ${due <= 0 && total > 0 ? 'bg-emerald-100 text-emerald-800' : paid > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
              {due <= 0 && total > 0 ? 'PAID IN FULL' : paid > 0 ? 'PARTIAL / ADVANCE' : 'UNPAID'}
            </span>
          </div>

          {/* Summary Numbers */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-zinc-200 bg-white p-3">
              <div className="text-[10px] font-bold uppercase text-zinc-500">Total Deal</div>
              <div className="mono-num text-base font-extrabold text-[#09090B]">₹{total.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Total Paid (Jama)</div>
              <div className="mono-num text-base font-extrabold text-emerald-800">₹{paid.toLocaleString('en-IN')}</div>
            </div>
            <div className={`rounded-xl border p-3 ${due > 0 ? 'border-rose-200 bg-rose-50' : 'border-indigo-200 bg-indigo-50'}`}>
              <div className={`text-[10px] font-bold uppercase ${due > 0 ? 'text-rose-700' : 'text-indigo-700'}`}>Remaining Due</div>
              <div className={`mono-num text-base font-extrabold ${due > 0 ? 'text-rose-700' : 'text-indigo-800'}`}>₹{due.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Installment History */}
          <div className="rounded-xl border border-zinc-200 overflow-hidden">
            <div className="bg-zinc-50 px-3 py-2 border-b border-zinc-200 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase text-zinc-600">
                <CalendarClock size={13} /> Payment History (Kis Din Kisne Kitna Diya)
              </span>
              <span className="mono-num text-[10.5px] font-bold text-zinc-500">{history.length} entries</span>
            </div>
            {history.length === 0 ? (
              <div className="px-3 py-4 text-center text-zinc-500">
                {paid > 0 ? `Initial Advance / Paid: ₹${paid.toLocaleString('en-IN')}` : 'No payments recorded yet.'}
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 max-h-48 overflow-y-auto">
                {history.map((pm: any, idx: number) => (
                  <div key={pm.id || idx} className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                    <span>
                      <strong>{pm.date || '—'}</strong> • {pm.paidBy || booking.customerName}{' '}
                      <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-800">{pm.mode || 'CASH'}</span>{' '}
                      {pm.note ? <span className="text-zinc-500">— {pm.note}</span> : ''}
                    </span>
                    <strong className="mono-num text-emerald-700 shrink-0">+₹{Number(pm.amount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-2">
              {due > 0 && onAddPayment && (
                <button
                  type="button"
                  onClick={() => onAddPayment(booking)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700"
                >
                  <Wallet size={13} /> Add Payment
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
              onClick={() => triggerEventBillPrint(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
            >
              <FileDown size={13} /> <Printer size={13} /> Save PDF / Print Bill
            </button>
          </div>
        </div>
      )}
    </ModernModal>
  );
}
