'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { ModernModal } from '@/components/shell/ModernModal';

interface Props {
  colonies: any[];
  plotBookings: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminPlottingPanel({ colonies, plotBookings, onRefresh, setMsg }: Props) {
  const [colonyForm, setColonyForm] = useState({ name: '', location: '', totalPlots: '24', availablePlots: '24', pricePerSqYd: '18000', reraRegistration: '' });
  const [plotForm, setPlotForm] = useState({ colonyId: '', number: '', sizeSqFt: '1000', price: '1800000', roadWidth: '30 Ft', facing: 'East', tokenAmount: '51000' });
  const [bookModalPlot, setBookModalPlot] = useState<any>(null);
  const [buyerForm, setBuyerForm] = useState({ buyerName: '', buyerPhone: '', tokenPaid: '51000', emiMonths: '12' });

  async function handleCreateColony(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createColony({
      ...colonyForm,
      totalPlots: Number(colonyForm.totalPlots || 0),
      availablePlots: Number(colonyForm.availablePlots || 0),
      pricePerSqYd: Number(colonyForm.pricePerSqYd || 0),
    });
    setColonyForm({ name: '', location: '', totalPlots: '24', availablePlots: '24', pricePerSqYd: '18000', reraRegistration: '' });
    setMsg('New Real Estate Colony added!');
    onRefresh();
  }

  async function handleCreatePlot(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createPlot({
      ...plotForm,
      colonyId: plotForm.colonyId || colonies[0]?.id,
      sizeSqFt: Number(plotForm.sizeSqFt || 1000),
      price: Number(plotForm.price || 0),
      tokenAmount: Number(plotForm.tokenAmount || 51000),
    });
    setPlotForm({ colonyId: colonies[0]?.id || '', number: '', sizeSqFt: '1000', price: '1800000', roadWidth: '30 Ft', facing: 'East', tokenAmount: '51000' });
    setMsg('Plot created & listed!');
    onRefresh();
  }

  async function handleBookPlot(e: React.FormEvent) {
    e.preventDefault();
    if (!bookModalPlot) return;
    await verticalsService.bookPlot(bookModalPlot.id, {
      ...buyerForm,
      plotId: bookModalPlot.id,
      totalPrice: Number(bookModalPlot.price),
      tokenPaid: Number(buyerForm.tokenPaid || 51000),
      emiMonths: Number(buyerForm.emiMonths || 0),
      status: 'BOOKED',
    });
    setBookModalPlot(null);
    setBuyerForm({ buyerName: '', buyerPhone: '', tokenPaid: '51000', emiMonths: '12' });
    setMsg(`Plot ${bookModalPlot.number} booked & status updated!`);
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
        <form onSubmit={handleCreateColony} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#065f46' }}>+ Add Approved Colony</h3>
          <input required placeholder="Colony / Township Name" value={colonyForm.name} onChange={(e) => setColonyForm({ ...colonyForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <input required placeholder="Location (e.g. Ring Road Harhua)" value={colonyForm.location} onChange={(e) => setColonyForm({ ...colonyForm, location: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input type="number" placeholder="Price / SqYd ₹" value={colonyForm.pricePerSqYd} onChange={(e) => setColonyForm({ ...colonyForm, pricePerSqYd: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input placeholder="RERA / VDA No" value={colonyForm.reraRegistration} onChange={(e) => setColonyForm({ ...colonyForm, reraRegistration: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <button type="submit" style={{ padding: '9px', borderRadius: '9px', border: 'none', background: '#065f46', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>Save Colony</button>
        </form>

        <form onSubmit={handleCreatePlot} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#15803D' }}>+ Add Plot to Colony</h3>
          <select value={plotForm.colonyId || colonies[0]?.id || ''} onChange={(e) => setPlotForm({ ...plotForm, colonyId: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
            {colonies.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input required placeholder="Plot No (e.g. B-104)" value={plotForm.number} onChange={(e) => setPlotForm({ ...plotForm, number: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required type="number" placeholder="Area SqFt" value={plotForm.sizeSqFt} onChange={(e) => setPlotForm({ ...plotForm, sizeSqFt: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input required type="number" placeholder="Price ₹" value={plotForm.price} onChange={(e) => setPlotForm({ ...plotForm, price: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input placeholder="Facing (East/North)" value={plotForm.facing} onChange={(e) => setPlotForm({ ...plotForm, facing: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <button type="submit" style={{ padding: '9px', borderRadius: '9px', border: 'none', background: '#15803D', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>Save Plot</button>
        </form>
      </div>

      {colonies.map((c) => (
        <div key={c.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <div>
              <strong style={{ fontSize: '15px', color: '#065f46' }}>{c.name}</strong> — <span style={{ fontSize: '12.5px', color: '#6B7280' }}>{c.location}</span>
              <div style={{ fontSize: '11px', color: '#6B7280' }}>{c.approvedBy || 'Approved'} • {c.reraRegistration} • ₹{Number(c.pricePerSqYd || 0).toLocaleString('en-IN')}/SqYd</div>
            </div>
            <button type="button" onClick={async () => { await verticalsService.deleteColony(c.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
            {(c.plots || []).map((p: any) => (
              <div key={p.id} style={{ border: '1px solid #E5E7EB', background: '#F8FAFC', borderRadius: '12px', padding: '12px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13.5px', color: '#15803D' }}>Plot {p.number}</strong>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 800, background: p.status === 'AVAILABLE' ? '#dcfce7' : '#DCFCE7', color: p.status === 'AVAILABLE' ? '#166534' : '#92400e' }}>{p.status}</span>
                </div>
                <div style={{ marginTop: '4px', color: '#6B7280' }}>{p.sizeSqFt} SqFt • {p.facing} • {p.roadWidth}</div>
                <div style={{ marginTop: '4px', fontWeight: 800, color: '#065f46' }}>₹{Number(p.price).toLocaleString('en-IN')}</div>
                {p.buyerName && <div style={{ fontSize: '11px', color: '#15803D' }}>Buyer: {p.buyerName}</div>}
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                  {p.status === 'AVAILABLE' && (
                    <button type="button" onClick={() => setBookModalPlot(p)} style={{ padding: '5px 9px', borderRadius: '6px', border: 'none', background: '#15803D', color: '#fff', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}>Book Plot</button>
                  )}
                  {p.status !== 'SOLD' && (
                    <button type="button" onClick={async () => { await verticalsService.updatePlot(p.id, { status: 'SOLD' }); setMsg(`Plot ${p.number} marked SOLD`); onRefresh(); }} style={{ padding: '5px 9px', borderRadius: '6px', border: '1px solid #E5E7EB', background: '#fff', color: '#065f46', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}>Mark Sold</button>
                  )}
                  <button type="button" onClick={async () => { await verticalsService.deletePlot(p.id); onRefresh(); }} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {plotBookings.length > 0 && (
        <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 900 }}>Plot Booking Registry ({plotBookings.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
            {plotBookings.map((b) => (
              <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px', borderRadius: '8px', border: '1px solid #E5E7EB', background: '#F8FAFC' }}>
                <span><strong>{b.buyerName}</strong> ({b.buyerPhone}) • Plot {b.plot?.number}</span>
                <span>Token ₹{Number(b.tokenPaid).toLocaleString('en-IN')} • Bal ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <ModernModal
        open={Boolean(bookModalPlot)}
        onClose={() => setBookModalPlot(null)}
        title={`Book Plot #${bookModalPlot?.number || ''}`}
        subtitle={`Rate ₹${Number(bookModalPlot?.price || 0).toLocaleString('en-IN')}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleBookPlot} className="space-y-3">
          <input required placeholder="Buyer Full Name" value={buyerForm.buyerName} onChange={(e) => setBuyerForm({ ...buyerForm, buyerName: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <input required placeholder="Buyer Phone" value={buyerForm.buyerPhone} onChange={(e) => setBuyerForm({ ...buyerForm, buyerPhone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <input required type="number" placeholder="Token Amount Paid ₹" value={buyerForm.tokenPaid} onChange={(e) => setBuyerForm({ ...buyerForm, tokenPaid: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBookModalPlot(null)} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#6B7280] cursor-pointer">Cancel</button>
            <button type="submit" className="kashi-btn-primary border-0 px-5 py-2 text-xs cursor-pointer">Confirm Plot Booking</button>
          </div>
        </form>
      </ModernModal>
    </div>
  );
}
