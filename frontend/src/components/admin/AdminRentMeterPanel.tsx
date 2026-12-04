'use client';

import React, { useState } from 'react';
import { Building2, Zap, Trash2, CheckCircle2 } from 'lucide-react';
import { verticalsService } from '@/services/apiServices';

interface Props {
  floors: any[];
  leases: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminRentMeterPanel({ floors, leases, onRefresh, setMsg }: Props) {
  const [floorForm, setFloorForm] = useState({ name: '', code: '', totalAreaSqFt: '4000' });
  const [hallForm, setHallForm] = useState({ floorId: '', title: '', totalCarpetSqFt: '1200', monthlyRent: '35000', securityDeposit: '70000' });
  const [leaseForm, setLeaseForm] = useState({
    houseName: '',
    propertyType: 'OFFICE',
    location: 'Lanka Main Road, Varanasi',
    tenantName: '',
    tenantPhone: '',
    monthlyRent: '28000',
    meterUnitRate: '10',
  });
  const [meterForm, setMeterForm] = useState({
    leaseId: '',
    month: new Date().toISOString().slice(0, 7),
    previousReading: '',
    currentReading: '',
    ratePerUnit: '10',
    fixedCharge: '250',
    notes: '',
  });

  const activeLease = leases.find((l) => l.id === (meterForm.leaseId || leases[0]?.id));
  const prevCycle = (activeLease?.electricityBillingCycle || {}) as Record<string, any>;
  const resolvedPrev = meterForm.previousReading !== '' ? Number(meterForm.previousReading) : Number(prevCycle.currentReading ?? prevCycle.previousReading ?? 0);
  const resolvedCur = Number(meterForm.currentReading || 0);
  const previewUnits = Math.max(0, resolvedCur - resolvedPrev);
  const previewRate = Number(meterForm.ratePerUnit || activeLease?.meterUnitRate || 10);
  const previewElecBill = previewUnits * previewRate + Number(meterForm.fixedCharge || 0);

  async function handleCreateFloor(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createRentalFloor({ ...floorForm, totalAreaSqFt: Number(floorForm.totalAreaSqFt || 4000) });
    setFloorForm({ name: '', code: '', totalAreaSqFt: '4000' });
    setMsg('Floor added!');
    onRefresh();
  }

  async function handleCreateHall(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createRentalHall({
      ...hallForm,
      floorId: hallForm.floorId || floors[0]?.id,
      totalCarpetSqFt: Number(hallForm.totalCarpetSqFt || 0),
      monthlyRent: Number(hallForm.monthlyRent || 0),
      securityDeposit: Number(hallForm.securityDeposit || 0),
    });
    setHallForm({ floorId: floors[0]?.id || '', title: '', totalCarpetSqFt: '1200', monthlyRent: '35000', securityDeposit: '70000' });
    setMsg('Commercial Office/Unit added!');
    onRefresh();
  }

  async function handleCreateLease(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createRentalLease({
      ...leaseForm,
      monthlyRent: Number(leaseForm.monthlyRent || 0),
      meterUnitRate: Number(leaseForm.meterUnitRate || 10),
    });
    setLeaseForm({ houseName: '', propertyType: 'OFFICE', location: 'Lanka Main Road, Varanasi', tenantName: '', tenantPhone: '', monthlyRent: '28000', meterUnitRate: '10' });
    setMsg('Rental tenant lease & electricity meter initialized!');
    onRefresh();
  }

  async function handleRecordMeter(e: React.FormEvent) {
    e.preventDefault();
    const targetId = meterForm.leaseId || leases[0]?.id;
    if (!targetId) return;
    await verticalsService.recordRentalElectricity(targetId, {
      month: meterForm.month,
      previousReading: resolvedPrev,
      currentReading: resolvedCur,
      ratePerUnit: previewRate,
      fixedCharge: Number(meterForm.fixedCharge || 0),
      notes: meterForm.notes,
    });
    setMeterForm({ ...meterForm, previousReading: '', currentReading: '', notes: '' });
    setMsg(`Bijli meter reading recorded: ${previewUnits} Units • Bill ₹${previewElecBill}`);
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Floors & Commercial Units Creation */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '14px' }}>
        <form onSubmit={handleCreateFloor} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 900, color: '#15803D' }}>+ Add Commercial Floor</h3>
          <input required placeholder="Floor Name (e.g. Second Floor Tech Hub)" value={floorForm.name} onChange={(e) => setFloorForm({ ...floorForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input placeholder="Code (FLR-F2)" value={floorForm.code} onChange={(e) => setFloorForm({ ...floorForm, code: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input type="number" placeholder="Total SqFt" value={floorForm.totalAreaSqFt} onChange={(e) => setFloorForm({ ...floorForm, totalAreaSqFt: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#15803D', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>Save Floor</button>
        </form>

        <form onSubmit={handleCreateHall} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 900, color: '#0369a1' }}>+ Add Office / Showroom Unit</h3>
          <select value={hallForm.floorId || floors[0]?.id || ''} onChange={(e) => setHallForm({ ...hallForm, floorId: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
            {floors.map((f) => (<option key={f.id} value={f.id}>{f.name} ({f.code})</option>))}
          </select>
          <input required placeholder="Unit Title (e.g. Office Suite 301)" value={hallForm.title} onChange={(e) => setHallForm({ ...hallForm, title: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input type="number" placeholder="Area SqFt" value={hallForm.totalCarpetSqFt} onChange={(e) => setHallForm({ ...hallForm, totalCarpetSqFt: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required type="number" placeholder="Monthly Rent ₹" value={hallForm.monthlyRent} onChange={(e) => setHallForm({ ...hallForm, monthlyRent: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#0369a1', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>Save Unit</button>
        </form>

        <form onSubmit={handleCreateLease} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 900, color: '#14532D' }}>+ Assign Tenant Lease &amp; Meter</h3>
          <input required placeholder="Unit / Suite Name" value={leaseForm.houseName} onChange={(e) => setLeaseForm({ ...leaseForm, houseName: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input required placeholder="Tenant Name" value={leaseForm.tenantName} onChange={(e) => setLeaseForm({ ...leaseForm, tenantName: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required placeholder="Tenant Phone" value={leaseForm.tenantPhone} onChange={(e) => setLeaseForm({ ...leaseForm, tenantPhone: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input required type="number" placeholder="Monthly Rent ₹" value={leaseForm.monthlyRent} onChange={(e) => setLeaseForm({ ...leaseForm, monthlyRent: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required type="number" placeholder="Bijli Rate ₹/Unit" value={leaseForm.meterUnitRate} onChange={(e) => setLeaseForm({ ...leaseForm, meterUnitRate: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#16A34A', color: '#1F2937', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>Activate Lease</button>
        </form>
      </div>

      {/* Electricity Sub-Meter Billing Calculator */}
      <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 900, color: '#15803D', display: 'flex', alignItems: 'center', gap: '7px' }}>
          <Zap size={17} color="#16A34A" /> Bijli (Electricity) Sub-Meter Reading &amp; Monthly Rent Calculator
        </h3>
        <form onSubmit={handleRecordMeter} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', alignItems: 'end' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>Tenant Lease</label>
            <select value={meterForm.leaseId || leases[0]?.id || ''} onChange={(e) => setMeterForm({ ...meterForm, leaseId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
              {leases.map((l) => (<option key={l.id} value={l.id}>{l.houseName} ({l.tenantName})</option>))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>Billing Month</label>
            <input type="month" value={meterForm.month} onChange={(e) => setMeterForm({ ...meterForm, month: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>Prev Meter (Prev: {resolvedPrev})</label>
            <input type="number" placeholder={String(resolvedPrev)} value={meterForm.previousReading} onChange={(e) => setMeterForm({ ...meterForm, previousReading: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>Current Reading *</label>
            <input required type="number" placeholder="e.g. 4820" value={meterForm.currentReading} onChange={(e) => setMeterForm({ ...meterForm, currentReading: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280' }}>Rate ₹/Unit &amp; Fixed ₹</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input type="number" value={meterForm.ratePerUnit} onChange={(e) => setMeterForm({ ...meterForm, ratePerUnit: e.target.value })} style={{ width: '50%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <input type="number" value={meterForm.fixedCharge} onChange={(e) => setMeterForm({ ...meterForm, fixedCharge: e.target.value })} style={{ width: '50%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            </div>
          </div>
          <button type="submit" style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', background: '#15803D', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>
            Record Bill ({previewUnits}u = ₹{previewElecBill})
          </button>
        </form>
      </div>

      {/* Active Leases + Monthly Usage History Table */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {leases.map((l) => {
          const cycle = (l.electricityBillingCycle || {}) as Record<string, any>;
          const history = Array.isArray(cycle.history) ? cycle.history : [];
          return (
            <div key={l.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', fontSize: '12.5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <strong style={{ fontSize: '14.5px', color: '#15803D' }}>{l.houseName}</strong> • Tenant: <strong>{l.tenantName}</strong> ({l.tenantPhone})
                  <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '2px' }}>
                    Monthly Rent: <strong>₹{Number(l.monthlyRent).toLocaleString('en-IN')}</strong> • Unit Rate: <strong>₹{Number(l.meterUnitRate)}/kWh</strong> • Current Meter: <strong>{cycle.currentReading ?? 0}</strong> ({cycle.unitsConsumed ?? 0} units last cycle)
                  </div>
                </div>
                <button type="button" onClick={async () => { await verticalsService.deleteRentalLease(l.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
              </div>

              {history.length > 0 && (
                <div style={{ marginTop: '10px', overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#6B7280' }}>
                        <th style={{ padding: '7px' }}>Month</th>
                        <th style={{ padding: '7px' }}>Prev → Curr</th>
                        <th style={{ padding: '7px' }}>Units Used</th>
                        <th style={{ padding: '7px' }}>Bijli Bill</th>
                        <th style={{ padding: '7px' }}>Rent + Bijli</th>
                        <th style={{ padding: '7px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h: any) => (
                        <tr key={h.id} style={{ borderTop: '1px solid #E5E7EB' }}>
                          <td style={{ padding: '7px', fontWeight: 700 }}>{h.month}</td>
                          <td style={{ padding: '7px' }}>{h.previousReading} → {h.currentReading}</td>
                          <td style={{ padding: '7px', fontWeight: 700 }}>{h.unitsConsumed} kWh @ ₹{h.ratePerUnit}</td>
                          <td style={{ padding: '7px', color: '#14532D', fontWeight: 800 }}>₹{Number(h.electricityBill).toLocaleString('en-IN')}</td>
                          <td style={{ padding: '7px', color: '#15803D', fontWeight: 900 }}>₹{Number(h.totalPayable).toLocaleString('en-IN')}</td>
                          <td style={{ padding: '7px' }}>
                            <button
                              type="button"
                              onClick={async () => {
                                await verticalsService.toggleRentalElectricityPayment(l.id, h.id);
                                onRefresh();
                              }}
                              style={{
                                padding: '3px 9px',
                                borderRadius: '999px',
                                border: 'none',
                                background: h.paymentStatus === 'PAID' ? '#dcfce7' : '#fef2f2',
                                color: h.paymentStatus === 'PAID' ? '#166534' : '#b91c1c',
                                fontWeight: 800,
                                fontSize: '10px',
                                cursor: 'pointer',
                              }}
                            >
                              {h.paymentStatus}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
