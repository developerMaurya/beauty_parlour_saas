'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2, Users, Compass, IndianRupee, PhoneCall } from 'lucide-react';
import { verticalsService, verticalsOpsService } from '@/services/apiServices';
import { ModernModal } from '@/components/shell/ModernModal';
import { ModernDataList } from '@/components/shell/ModernDataList';

interface Props {
  colonies: any[];
  plotBookings: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

type PlottingSubTab = 'plots' | 'available' | 'sales';

export function AdminPlottingPanel({ colonies, plotBookings, onRefresh, setMsg }: Props) {
  const [sub, setSub] = useState<PlottingSubTab>('plots');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AVAILABLE' | 'BOOKED' | 'SOLD'>('ALL');
  const [colonyForm, setColonyForm] = useState({
    name: '',
    location: '',
    approvedBy: 'VDA / RERA Approved',
    pricePerSqYd: '18000',
    reraRegistration: '',
  });
  const [plotForm, setPlotForm] = useState({
    colonyId: '',
    number: '',
    sizeSqFt: '1000',
    biswa: '0.75',
    frontFt: '25',
    depthFt: '40',
    price: '1800000',
    roadWidth: '30 Ft',
    facing: 'East',
    landmark: '',
    tokenAmount: '51000',
    imagesText: '/images/verticals/plotting-colony.jpg',
    videoUrl: '',
    mapUrl: '',
  });
  const [bookModalPlot, setBookModalPlot] = useState<any>(null);
  const [buyerForm, setBuyerForm] = useState({
    buyerName: '',
    buyerPhone: '',
    buyerEmail: '',
    agentName: '',
    tokenPaid: '51000',
    emiMonths: '12',
    status: 'BOOKED',
  });

  const allPlots = colonies.flatMap((c) =>
    (c.plots || []).map((p: any) => ({ ...p, colonyName: p.colonyName || c.name, colonyLocation: c.location })),
  );
  const availablePlots = allPlots.filter((p) => p.status === 'AVAILABLE');
  const soldOrBookedPlots = allPlots.filter((p) => p.status !== 'AVAILABLE');
  const totalSalesToken = plotBookings.reduce((sum, b) => sum + Number(b.tokenPaid || 0), 0);

  async function handleCreateColony(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createColony({
      ...colonyForm,
      pricePerSqYd: Number(colonyForm.pricePerSqYd || 0),
    });
    setColonyForm({ name: '', location: '', approvedBy: 'VDA / RERA Approved', pricePerSqYd: '18000', reraRegistration: '' });
    setMsg('New Real Estate Colony added to DB!');
    onRefresh();
  }

  async function handleCreatePlot(e: React.FormEvent) {
    e.preventDefault();
    const front = Number(plotForm.frontFt || 0);
    const depth = Number(plotForm.depthFt || 0);
    const images = plotForm.imagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const familyZone = JSON.stringify({
      videoUrl: plotForm.videoUrl.trim(),
      mapUrl: plotForm.mapUrl.trim(),
      registryStatus: 'Immediate Freehold Registry + Dakhil-Kharij',
    });
    await verticalsService.createPlot({
      ...plotForm,
      colonyId: plotForm.colonyId || colonies[0]?.id,
      sizeSqFt: Number(plotForm.sizeSqFt || front * depth || 1000),
      biswa: Number(plotForm.biswa || 0.75),
      frontFt: front,
      depthFt: depth,
      dimensions: front && depth ? `${front} Ft × ${depth} Ft` : '',
      price: Number(plotForm.price || 0),
      tokenAmount: Number(plotForm.tokenAmount || 51000),
      images,
      familyZone,
    });
    setPlotForm({
      colonyId: colonies[0]?.id || '',
      number: '',
      sizeSqFt: '1000',
      biswa: '0.75',
      frontFt: '25',
      depthFt: '40',
      price: '1800000',
      roadWidth: '30 Ft',
      facing: 'East',
      landmark: '',
      tokenAmount: '51000',
      imagesText: '/images/verticals/plotting-colony.jpg',
      videoUrl: '',
      mapUrl: '',
    });
    setMsg('Plot created & colony availability updated!');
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
      status: buyerForm.status,
    });
    setBookModalPlot(null);
    setBuyerForm({
      buyerName: '',
      buyerPhone: '',
      buyerEmail: '',
      agentName: '',
      tokenPaid: '51000',
      emiMonths: '12',
      status: 'BOOKED',
    });
    setMsg(`Plot ${bookModalPlot.number} assigned to ${buyerForm.buyerName} (${buyerForm.status})!`);
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Approved Colonies', val: colonies.length },
          { label: 'Available Plotting', val: `${availablePlots.length} / ${allPlots.length}` },
          { label: 'Booked / Sold Plots', val: soldOrBookedPlots.length },
          { label: 'Token / Sale Collected', val: `₹${totalSalesToken.toLocaleString('en-IN')}` },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <span className="text-[10.5px] font-bold uppercase text-zinc-500">{k.label}</span>
            <div className="mono-num mt-1 text-xl font-black text-[#09090B]">{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'plots' as PlottingSubTab, label: `Add Plotting & Colonies (${allPlots.length})`, icon: MapPin },
          { id: 'available' as PlottingSubTab, label: `Available Plotting (${availablePlots.length})`, icon: Compass },
          { id: 'sales' as PlottingSubTab, label: `User Sales & EMI Registry (${plotBookings.length})`, icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {sub === 'plots' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <form onSubmit={handleCreateColony} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <Plus size={15} /> Add Approved Colony / Township
              </h3>
              <input required placeholder="Colony / Township Name *" value={colonyForm.name} onChange={(e) => setColonyForm({ ...colonyForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Location / Highway *" value={colonyForm.location} onChange={(e) => setColonyForm({ ...colonyForm, location: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input type="number" placeholder="Price / SqYd ₹" value={colonyForm.pricePerSqYd} onChange={(e) => setColonyForm({ ...colonyForm, pricePerSqYd: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="Approved By (VDA)" value={colonyForm.approvedBy} onChange={(e) => setColonyForm({ ...colonyForm, approvedBy: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="RERA Reg No." value={colonyForm.reraRegistration} onChange={(e) => setColonyForm({ ...colonyForm, reraRegistration: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Colony</button>
            </form>

            <form onSubmit={handleCreatePlot} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <Plus size={15} /> Add New Plot inside Colony
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select value={plotForm.colonyId || colonies[0]?.id || ''} onChange={(e) => setPlotForm({ ...plotForm, colonyId: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                  {colonies.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
                <input required placeholder="Plot No (e.g. B-104) *" value={plotForm.number} onChange={(e) => setPlotForm({ ...plotForm, number: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input required type="number" placeholder="Area SqFt" value={plotForm.sizeSqFt} onChange={(e) => setPlotForm({ ...plotForm, sizeSqFt: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
                <input placeholder="Front Ft" value={plotForm.frontFt} onChange={(e) => setPlotForm({ ...plotForm, frontFt: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
                <input placeholder="Depth Ft" value={plotForm.depthFt} onChange={(e) => setPlotForm({ ...plotForm, depthFt: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
                <input placeholder="Biswa" value={plotForm.biswa} onChange={(e) => setPlotForm({ ...plotForm, biswa: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input required type="number" placeholder="Total Price ₹ *" value={plotForm.price} onChange={(e) => setPlotForm({ ...plotForm, price: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="number" placeholder="Token ₹" value={plotForm.tokenAmount} onChange={(e) => setPlotForm({ ...plotForm, tokenAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="Road (30 Ft)" value={plotForm.roadWidth} onChange={(e) => setPlotForm({ ...plotForm, roadWidth: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={plotForm.facing} onChange={(e) => setPlotForm({ ...plotForm, facing: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                  <option value="East">East Facing (Purab)</option>
                  <option value="North">North Facing (Uttar)</option>
                  <option value="West">West Facing (Paschim)</option>
                  <option value="South">South Facing (Dakshin)</option>
                  <option value="North-East Corner">North-East Corner</option>
                </select>
                <input placeholder="Nearby Landmark (Optional)" value={plotForm.landmark} onChange={(e) => setPlotForm({ ...plotForm, landmark: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <input placeholder="Gallery Image URLs (comma-separated)" value={plotForm.imagesText} onChange={(e) => setPlotForm({ ...plotForm, imagesText: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input type="url" placeholder="YouTube Walkthrough Video URL" value={plotForm.videoUrl} onChange={(e) => setPlotForm({ ...plotForm, videoUrl: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="url" placeholder="Google Maps Pin Link" value={plotForm.mapUrl} onChange={(e) => setPlotForm({ ...plotForm, mapUrl: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Plot</button>
            </form>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'AVAILABLE', 'BOOKED', 'SOLD'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                  statusFilter === st ? 'border-[#09090B] bg-[#09090B] text-white' : 'border-zinc-300 bg-white text-[#09090B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {colonies.map((c) => {
            const plotsList = (c.plots || []).filter((p: any) => statusFilter === 'ALL' || p.status === statusFilter);
            return (
              <div key={c.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <strong className="text-base text-[#09090B]">{c.name}</strong> — <span className="text-xs text-zinc-500">{c.location}</span>
                    <div className="text-[11px] text-zinc-500">
                      {c.approvedBy || 'Approved'} • {c.reraRegistration} • ₹{Number(c.pricePerSqYd || 0).toLocaleString('en-IN')}/SqYd • Available: <strong>{c.availablePlots}</strong>/{c.totalPlots}
                    </div>
                  </div>
                  <button type="button" onClick={async () => { await verticalsService.deleteColony(c.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={15} /></button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {plotsList.map((p: any) => (
                    <div key={p.id} className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-[#09090B]">Plot {p.number}</strong>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${p.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' : p.status === 'SOLD' ? 'bg-[#09090B] text-white' : 'bg-amber-100 text-amber-800'}`}>
                          {p.status}
                        </span>
                      </div>
                      <div className="mt-1 text-zinc-600">
                        {p.sizeSqFt} SqFt {p.dimensions ? `(${p.dimensions})` : ''} • {p.facing} • {p.roadWidth}
                      </div>
                      {p.landmark && <div className="text-[11px] text-zinc-500">Near: {p.landmark}</div>}
                      <div className="mono-num mt-1.5 text-sm font-black text-[#09090B]">₹{Number(p.price).toLocaleString('en-IN')}</div>
                      {p.buyerName && <div className="text-[11px] font-bold text-[#09090B]">Buyer: {p.buyerName}</div>}

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {p.status === 'AVAILABLE' && (
                          <button type="button" onClick={() => setBookModalPlot(p)} className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer">
                            Book / Sell to User
                          </button>
                        )}
                        {p.status !== 'SOLD' && (
                          <button type="button" onClick={async () => { await verticalsService.updatePlot(p.id, { status: 'SOLD' }); setMsg(`Plot ${p.number} marked SOLD`); onRefresh(); }} className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer">
                            Mark Sold
                          </button>
                        )}
                        <button type="button" onClick={async () => { await verticalsService.deletePlot(p.id); onRefresh(); }} className="ml-auto border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AVAILABLE PLOTS VIEW */}
      {sub === 'available' && (
        <ModernDataList
          title={`All Available Plots Ready for Sale (${availablePlots.length})`}
          rows={availablePlots}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.number} ${p.colonyName} ${p.facing} ${p.roadWidth} ${p.landmark || ''}`}
          columns={[
            {
              key: 'num',
              label: 'Plot & Colony',
              render: (p) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">Plot {p.number} ({p.colonyName})</p>
                  <p className="text-[11px] text-zinc-500 m-0">{p.sizeSqFt} SqFt • {p.facing} Facing • {p.roadWidth} Road</p>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Price & Token',
              align: 'right',
              render: (p) => (
                <div className="text-right">
                  <p className="mono-num font-black text-[#09090B] m-0">₹{Number(p.price).toLocaleString('en-IN')}</p>
                  <p className="text-[10.5px] text-zinc-500 m-0">Token ₹{Number(p.tokenAmount || 51000).toLocaleString('en-IN')}</p>
                </div>
              ),
            },
            {
              key: 'act',
              label: 'Sell / Book',
              align: 'right',
              render: (p) => (
                <button
                  type="button"
                  onClick={() => setBookModalPlot(p)}
                  className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  Assign Buyer / Sell →
                </button>
              ),
            },
          ]}
        />
      )}

      {/* USER SALES & EMI LEDGER */}
      {sub === 'sales' && (
        <ModernDataList
          title={`Customer Plot Sales, Token & EMI Registry (${plotBookings.length})`}
          rows={plotBookings}
          getRowId={(b) => b.id}
          searchKeys={(b) => `${b.buyerName} ${b.buyerPhone} ${b.plot?.number || ''} ${b.status}`}
          columns={[
            {
              key: 'buyer',
              label: 'Buyer & Plot',
              render: (b) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{b.buyerName} ({b.buyerPhone})</p>
                  <p className="text-[11px] text-zinc-500 m-0">
                    Plot {b.plot?.number} • Agent: {b.agentName || 'Direct'} • {b.emiMonths ? `${b.emiMonths}m EMI` : 'Full Payment'}
                  </p>
                </div>
              ),
            },
            {
              key: 'amt',
              label: 'Paid / Balance',
              align: 'right',
              render: (b) => (
                <div className="text-right">
                  <p className="mono-num font-bold text-emerald-700 m-0">Paid ₹{Number(b.tokenPaid).toLocaleString('en-IN')} / ₹{Number(b.totalPrice).toLocaleString('en-IN')}</p>
                  <p className="text-[10.5px] font-bold text-rose-600 m-0">Bal ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</p>
                </div>
              ),
            },
            {
              key: 'act',
              label: 'Status & Registry',
              align: 'right',
              render: (b) => (
                <div className="inline-flex items-center gap-1.5">
                  <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white">{b.status}</span>
                  {b.buyerPhone && (
                    <a
                      href={`tel:${String(b.buyerPhone).replace(/[^+\d]/g, '')}`}
                      title="Call Buyer"
                      className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-1 text-emerald-700 hover:bg-emerald-50 no-underline"
                    >
                      <PhoneCall size={11} />
                    </a>
                  )}
                  {b.status !== 'SOLD' && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsOpsService.recordPlotInstallment(b.id, 50000);
                          setMsg(`₹50,000 EMI/Installment recorded for ${b.buyerName}`);
                          onRefresh();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-[#F8F5F0] px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        <IndianRupee size={11} /> +₹50k EMI
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsService.updatePlotBooking(b.id, { status: 'SOLD', tokenPaid: Number(b.totalPrice) });
                          setMsg(`Registry completed & Plot marked SOLD!`);
                          onRefresh();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        <CheckCircle2 size={11} /> Full Paid / Sell
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await verticalsService.deletePlotBooking(b.id);
                      setMsg('Booking cancelled & Plot marked AVAILABLE');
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
      )}

      {/* Book / Sell Plot Modal */}
      <ModernModal
        open={Boolean(bookModalPlot)}
        onClose={() => setBookModalPlot(null)}
        title={`Sell / Book Plot #${bookModalPlot?.number || ''}`}
        subtitle={`Valuation ₹${Number(bookModalPlot?.price || 0).toLocaleString('en-IN')} • ${bookModalPlot?.facing || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleBookPlot} className="space-y-3">
          <input required placeholder="Buyer / Customer Full Name *" value={buyerForm.buyerName} onChange={(e) => setBuyerForm({ ...buyerForm, buyerName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Buyer Phone *" value={buyerForm.buyerPhone} onChange={(e) => setBuyerForm({ ...buyerForm, buyerPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Agent Name (Optional)" value={buyerForm.agentName} onChange={(e) => setBuyerForm({ ...buyerForm, agentName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input required type="number" placeholder="Paid Token ₹" value={buyerForm.tokenPaid} onChange={(e) => setBuyerForm({ ...buyerForm, tokenPaid: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="EMI Months" value={buyerForm.emiMonths} onChange={(e) => setBuyerForm({ ...buyerForm, emiMonths: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select value={buyerForm.status} onChange={(e) => setBuyerForm({ ...buyerForm, status: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs font-bold">
              <option value="BOOKED">BOOKED</option>
              <option value="SOLD">SOLD</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBookModalPlot(null)} className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-600 cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-5 py-2 text-xs font-bold text-white cursor-pointer">
              Confirm {buyerForm.status === 'SOLD' ? 'Sale' : 'Booking'}
            </button>
          </div>
        </form>
      </ModernModal>
    </div>
  );
}
