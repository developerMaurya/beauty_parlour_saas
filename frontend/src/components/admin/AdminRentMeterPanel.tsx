'use client';

import React, { useEffect, useState } from 'react';
import {
  Building2,
  Zap,
  Trash2,
  Users,
  MapPin,
  Plus,
  CheckCircle2,
  Edit3,
  ClipboardList,
  Compass,
} from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';

interface Props {
  floors: any[];
  leases: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

type RentSubTab = 'owners' | 'units' | 'leases' | 'bijli';

export function AdminRentMeterPanel({ floors, leases, onRefresh, setMsg }: Props) {
  const [sub, setSub] = useState<RentSubTab>('units');
  const [rentConfig, setRentConfig] = useState<any>({
    defaultRatePerUnit: 10,
    defaultFixedCharge: 250,
    buildingLandmark: '',
    roadDirection: '',
    houseOwners: [],
  });
  const [applications, setApplications] = useState<any[]>([]);
  const [rateDraft, setRateDraft] = useState('10');
  const [fixedDraft, setFixedDraft] = useState('250');
  const [applyAllRates, setApplyAllRates] = useState(true);

  const [ownerForm, setOwnerForm] = useState({
    id: '',
    ownerName: '',
    phone: '',
    email: '',
    buildingName: '',
    address: '',
    roadDirection: 'East Facing • Main Road',
    landmark: '',
    pincode: '',
    notes: '',
  });

  const [floorForm, setFloorForm] = useState({ name: '', code: '', totalAreaSqFt: '4000' });
  const [hallForm, setHallForm] = useState({
    floorId: '',
    ownerId: '',
    title: '',
    lengthFt: '40',
    widthFt: '30',
    totalCarpetSqFt: '1200',
    monthlyRent: '35000',
    securityDeposit: '70000',
    status: 'AVAILABLE_FOR_LEASE',
    locationSpecs: 'East Facing • Main Road',
    landmark: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    amenitiesText: 'Fiber WiFi, Power Backup, Washroom, Parking',
  });

  const [leaseForm, setLeaseForm] = useState({
    houseName: '',
    propertyType: 'OFFICE',
    floorName: 'Ground Floor',
    location: '',
    landmark: '',
    ownerName: '',
    ownerPhone: '',
    tenantName: '',
    tenantPhone: '',
    tenantEmail: '',
    monthlyRent: '28000',
    securityDeposit: '56000',
    meterUnitRate: '10',
    startingReading: '0',
  });

  const [meterForm, setMeterForm] = useState({
    leaseId: '',
    month: new Date().toISOString().slice(0, 7),
    previousReading: '',
    currentReading: '',
    ratePerUnit: '',
    fixedCharge: '250',
    notes: '',
  });

  useEffect(() => {
    loadRentExtras();
  }, []);

  async function loadRentExtras() {
    try {
      const [cfgRes, appRes] = await Promise.allSettled([
        verticalsService.getRentConfig(),
        verticalsService.getRentApplications(),
      ]);
      if (cfgRes.status === 'fulfilled' && cfgRes.value?.data) {
        const cfg = cfgRes.value.data;
        setRentConfig(cfg);
        setRateDraft(String(cfg.defaultRatePerUnit ?? 10));
        setFixedDraft(String(cfg.defaultFixedCharge ?? 250));
        setLeaseForm((p) => ({ ...p, meterUnitRate: String(cfg.defaultRatePerUnit ?? 10) }));
      }
      if (appRes.status === 'fulfilled' && Array.isArray(appRes.value?.data)) {
        setApplications(appRes.value.data);
      }
    } catch {
      // handled gracefully
    }
  }

  const houseOwners: any[] = Array.isArray(rentConfig.houseOwners) ? rentConfig.houseOwners : [];
  const activeLease = leases.find((l) => l.id === (meterForm.leaseId || leases[0]?.id));
  const prevCycle = (activeLease?.electricityBillingCycle || {}) as Record<string, any>;
  const resolvedPrev =
    meterForm.previousReading !== ''
      ? Number(meterForm.previousReading)
      : Number(prevCycle.currentReading ?? prevCycle.previousReading ?? 0);
  const resolvedCur = Number(meterForm.currentReading || 0);
  const previewUnits = Math.max(0, resolvedCur - resolvedPrev);
  const previewRate = Number(
    meterForm.ratePerUnit || activeLease?.meterUnitRate || rentConfig.defaultRatePerUnit || 10,
  );
  const previewElecBill = previewUnits * previewRate + Number(meterForm.fixedCharge || 0);
  const previewTotalWithRent = Number(activeLease?.monthlyRent || 0) + previewElecBill;

  async function handleUpdateGlobalRate(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.updateRentConfig({
      defaultRatePerUnit: Number(rateDraft || 10),
      defaultFixedCharge: Number(fixedDraft || 0),
      applyToAllLeases: applyAllRates,
    });
    setMsg(`Dynamic Bijli Rate updated to ₹${rateDraft}/unit${applyAllRates ? ' across all leases!' : '!'}`);
    await loadRentExtras();
    onRefresh();
  }

  async function handleSaveOwner(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.saveHouseOwner(ownerForm, ownerForm.id || undefined);
    setMsg(ownerForm.id ? `Updated House Owner: ${ownerForm.ownerName}` : `Added House Owner: ${ownerForm.ownerName}`);
    setOwnerForm({
      id: '',
      ownerName: '',
      phone: '',
      email: '',
      buildingName: '',
      address: '',
      roadDirection: 'East Facing • Main Road',
      landmark: '',
      pincode: '',
      notes: '',
    });
    await loadRentExtras();
  }

  function selectOwnerForHall(ownerId: string) {
    const o = houseOwners.find((x) => x.id === ownerId);
    if (!o) {
      setHallForm((p) => ({ ...p, ownerId: '' }));
      return;
    }
    setHallForm((p) => ({
      ...p,
      ownerId,
      contactPerson: o.ownerName || p.contactPerson,
      contactPhone: o.phone || p.contactPhone,
      contactEmail: o.address || o.email || p.contactEmail,
      locationSpecs: o.roadDirection || p.locationSpecs,
      landmark: o.landmark || p.landmark,
    }));
  }

  async function handleCreateFloor(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createRentalFloor({ ...floorForm, totalAreaSqFt: Number(floorForm.totalAreaSqFt || 4000) });
    setFloorForm({ name: '', code: '', totalAreaSqFt: '4000' });
    setMsg('Floor added to Building!');
    onRefresh();
  }

  async function handleCreateHall(e: React.FormEvent) {
    e.preventDefault();
    const len = Number(hallForm.lengthFt || 0);
    const wid = Number(hallForm.widthFt || 0);
    await verticalsService.createRentalHall({
      floorId: hallForm.floorId || floors[0]?.id,
      title: hallForm.title,
      lengthFt: len,
      widthFt: wid,
      totalCarpetSqFt: Number(hallForm.totalCarpetSqFt || (len * wid) || 0),
      monthlyRent: Number(hallForm.monthlyRent || 0),
      securityDeposit: Number(hallForm.securityDeposit || 0),
      status: hallForm.status,
      locationSpecs: hallForm.locationSpecs,
      landmark: hallForm.landmark,
      contactPerson: hallForm.contactPerson,
      contactPhone: hallForm.contactPhone,
      contactEmail: hallForm.contactEmail,
      amenities: hallForm.amenitiesText.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setHallForm({
      ...hallForm,
      title: '',
      lengthFt: '40',
      widthFt: '30',
      totalCarpetSqFt: '1200',
      monthlyRent: '35000',
      securityDeposit: '70000',
      status: 'AVAILABLE_FOR_LEASE',
    });
    setMsg('Office / Commercial Unit published on selected Floor!');
    onRefresh();
  }

  async function handleCreateLease(e: React.FormEvent) {
    e.preventDefault();
    const startRead = Number(leaseForm.startingReading || 0);
    const unitRate = Number(leaseForm.meterUnitRate || rentConfig.defaultRatePerUnit || 10);
    await verticalsService.createRentalLease({
      houseName: leaseForm.houseName,
      propertyType: leaseForm.propertyType,
      location: [leaseForm.floorName, leaseForm.location, leaseForm.landmark].filter(Boolean).join(' • '),
      tenantName: leaseForm.tenantName,
      tenantPhone: leaseForm.tenantPhone,
      tenantEmail: leaseForm.tenantEmail,
      monthlyRent: Number(leaseForm.monthlyRent || 0),
      securityDeposit: Number(leaseForm.securityDeposit || 0),
      meterUnitRate: unitRate,
      electricityBillingCycle: {
        previousReading: startRead,
        currentReading: startRead,
        unitsConsumed: 0,
        ratePerUnit: unitRate,
        floorName: leaseForm.floorName,
        landmark: leaseForm.landmark,
        ownerName: leaseForm.ownerName,
        ownerPhone: leaseForm.ownerPhone,
        history: [],
      },
      features: [
        leaseForm.floorName ? `Floor: ${leaseForm.floorName}` : '',
        leaseForm.landmark ? `Landmark: ${leaseForm.landmark}` : '',
        leaseForm.ownerName ? `House Owner: ${leaseForm.ownerName} (${leaseForm.ownerPhone})` : '',
      ].filter(Boolean),
    });
    setLeaseForm({
      ...leaseForm,
      houseName: '',
      tenantName: '',
      tenantPhone: '',
      tenantEmail: '',
    });
    setMsg('Tenant Lease & Electricity Sub-Meter activated!');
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
    setMsg(`Bijli Bill saved: Old ${resolvedPrev} → New ${resolvedCur} (${previewUnits} Units × ₹${previewRate} = ₹${previewElecBill})`);
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {/* Dynamic Per-Unit Bijli Rate Control Strip */}
      <form
        onSubmit={handleUpdateGlobalRate}
        className="rounded-2xl border border-[#09090B]/20 bg-[#09090B] p-4 text-white flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <Zap size={20} className="text-amber-400" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
              Dynamic Bijli Rate Setting
            </div>
            <div className="text-sm font-black">
              Current Rate: ₹{rentConfig.defaultRatePerUnit}/Unit • Fixed Meter Charge: ₹{rentConfig.defaultFixedCharge}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="number"
            step="0.5"
            value={rateDraft}
            onChange={(e) => setRateDraft(e.target.value)}
            className="w-24 rounded-lg border border-zinc-600 bg-zinc-900 px-2.5 py-1.5 font-bold text-white"
            title="Rate per Unit ₹"
          />
          <input
            type="number"
            value={fixedDraft}
            onChange={(e) => setFixedDraft(e.target.value)}
            className="w-24 rounded-lg border border-zinc-600 bg-zinc-900 px-2.5 py-1.5 font-bold text-white"
            title="Default Fixed Charge ₹"
          />
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] text-zinc-200">
            <input
              type="checkbox"
              checked={applyAllRates}
              onChange={(e) => setApplyAllRates(e.target.checked)}
              className="accent-white"
            />
            Update All Leases
          </label>
          <button
            type="submit"
            className="rounded-lg bg-white border-0 px-3.5 py-1.5 text-xs font-extrabold text-[#09090B] cursor-pointer"
          >
            Save ₹/Unit Rate
          </button>
        </div>
      </form>

      {/* Sub-Menu Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'units' as RentSubTab, label: `Add Office, Floor & Landmark (${floors.length})`, icon: Building2 },
          { id: 'owners' as RentSubTab, label: `House Owners Directory (${houseOwners.length})`, icon: Users },
          { id: 'leases' as RentSubTab, label: `Online Rent Requests & Leases (${applications.filter((a) => a.status === 'NEW').length} new / ${leases.length})`, icon: ClipboardList },
          { id: 'bijli' as RentSubTab, label: `Bijli Bill (Old / New Reading)`, icon: Zap },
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

      {/* TAB 1: HOUSE OWNERS FULL DETAILS */}
      {sub === 'owners' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form onSubmit={handleSaveOwner} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <Users size={15} /> {ownerForm.id ? 'Edit House / Property Owner' : 'Add House Owner Details'}
            </h3>
            <input required placeholder="House Owner Name *" value={ownerForm.ownerName} onChange={(e) => setOwnerForm({ ...ownerForm, ownerName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Owner Phone *" value={ownerForm.phone} onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="email" placeholder="Owner Email" value={ownerForm.email} onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input placeholder="Building / House Name (e.g. Maurya Complex)" value={ownerForm.buildingName} onChange={(e) => setOwnerForm({ ...ownerForm, buildingName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input required placeholder="Owner Full Address (Pata) *" value={ownerForm.address} onChange={(e) => setOwnerForm({ ...ownerForm, address: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Road ka Disha / Facing" value={ownerForm.roadDirection} onChange={(e) => setOwnerForm({ ...ownerForm, roadDirection: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Nearby Landmark" value={ownerForm.landmark} onChange={(e) => setOwnerForm({ ...ownerForm, landmark: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Pincode" value={ownerForm.pincode} onChange={(e) => setOwnerForm({ ...ownerForm, pincode: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Bank / Agreement Note" value={ownerForm.notes} onChange={(e) => setOwnerForm({ ...ownerForm, notes: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                {ownerForm.id ? 'Update Owner' : 'Save House Owner'}
              </button>
              {ownerForm.id && (
                <button type="button" onClick={() => setOwnerForm({ id: '', ownerName: '', phone: '', email: '', buildingName: '', address: '', roadDirection: 'East Facing • Main Road', landmark: '', pincode: '', notes: '' })} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title="Registered House & Building Owners"
              rows={houseOwners}
              getRowId={(o) => o.id}
              searchKeys={(o) => `${o.ownerName} ${o.phone} ${o.buildingName} ${o.address} ${o.landmark}`}
              columns={[
                {
                  key: 'own',
                  label: 'Owner & Building',
                  render: (o) => (
                    <div>
                      <p className="font-bold text-[#09090B] m-0">{o.ownerName} ({o.phone})</p>
                      <p className="text-[11px] text-zinc-600 m-0">{o.buildingName ? `${o.buildingName} • ` : ''}{o.address} {o.pincode ? `(${o.pincode})` : ''}</p>
                    </div>
                  ),
                },
                {
                  key: 'dir',
                  label: 'Road Direction & Landmark',
                  render: (o) => (
                    <div className="text-[11px] text-zinc-600">
                      <p className="m-0 font-semibold text-[#09090B]">{o.roadDirection || '-'}</p>
                      <p className="m-0">Near: {o.landmark || '-'}</p>
                    </div>
                  ),
                },
                {
                  key: 'act',
                  label: 'Actions',
                  align: 'right',
                  render: (o) => (
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => setOwnerForm({ id: o.id, ownerName: o.ownerName || '', phone: o.phone || '', email: o.email || '', buildingName: o.buildingName || '', address: o.address || '', roadDirection: o.roadDirection || '', landmark: o.landmark || '', pincode: o.pincode || '', notes: o.notes || '' })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"><Edit3 size={12} /></button>
                      <button type="button" onClick={async () => { await verticalsService.deleteHouseOwner(o.id); setMsg('House owner removed'); await loadRentExtras(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* TAB 2: ADD FLOOR + ADD OFFICE (WITH LANDMARK, ROAD DIRECTION, HOUSE OWNER) */}
      {sub === 'units' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <form onSubmit={handleCreateFloor} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <Plus size={15} /> Add Floor (Manzil)
              </h3>
              <input required placeholder="Floor Name (e.g. Ground Floor / 2nd Floor) *" value={floorForm.name} onChange={(e) => setFloorForm({ ...floorForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Code (FLR-02)" value={floorForm.code} onChange={(e) => setFloorForm({ ...floorForm, code: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="number" placeholder="Total Area SqFt" value={floorForm.totalAreaSqFt} onChange={(e) => setFloorForm({ ...floorForm, totalAreaSqFt: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Floor</button>
            </form>

            <form onSubmit={handleCreateHall} className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                <Building2 size={15} /> Add Office / Commercial Suite (Floor + Landmark + Road Direction + Owner)
              </h3>
              <div className="grid gap-2 sm:grid-cols-3">
                <select value={hallForm.floorId || floors[0]?.id || ''} onChange={(e) => setHallForm({ ...hallForm, floorId: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                  {floors.map((f) => (<option key={f.id} value={f.id}>Floor: {f.name}</option>))}
                </select>
                <select value={hallForm.ownerId} onChange={(e) => selectOwnerForHall(e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                  <option value="">Link House Owner (Optional)</option>
                  {houseOwners.map((o) => (<option key={o.id} value={o.id}>Owner: {o.ownerName}</option>))}
                </select>
                <input required placeholder="Office / Suite Name * (e.g. Suite 201)" value={hallForm.title} onChange={(e) => setHallForm({ ...hallForm, title: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <div className="grid gap-2 sm:grid-cols-6">
                <input type="number" placeholder="Length Ft" value={hallForm.lengthFt} onChange={(e) => setHallForm({ ...hallForm, lengthFt: e.target.value, totalCarpetSqFt: String(Number(e.target.value || 0) * Number(hallForm.widthFt || 0) || hallForm.totalCarpetSqFt) })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="number" placeholder="Width Ft" value={hallForm.widthFt} onChange={(e) => setHallForm({ ...hallForm, widthFt: e.target.value, totalCarpetSqFt: String(Number(hallForm.lengthFt || 0) * Number(e.target.value || 0) || hallForm.totalCarpetSqFt) })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="number" placeholder="Carpet SqFt" value={hallForm.totalCarpetSqFt} onChange={(e) => setHallForm({ ...hallForm, totalCarpetSqFt: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input required type="number" placeholder="Monthly Rent ₹ *" value={hallForm.monthlyRent} onChange={(e) => setHallForm({ ...hallForm, monthlyRent: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input type="number" placeholder="Security Deposit ₹" value={hallForm.securityDeposit} onChange={(e) => setHallForm({ ...hallForm, securityDeposit: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <select value={hallForm.status} onChange={(e) => setHallForm({ ...hallForm, status: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold">
                  <option value="AVAILABLE_FOR_LEASE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                </select>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input required placeholder="Road ka Disha & Address (e.g. North-East Facing, Main 60ft Road)" value={hallForm.locationSpecs} onChange={(e) => setHallForm({ ...hallForm, locationSpecs: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input required placeholder="Nearby Landmark (e.g. Near Nai Bazzar, Sarnath)" value={hallForm.landmark} onChange={(e) => setHallForm({ ...hallForm, landmark: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input placeholder="House Owner Name" value={hallForm.contactPerson} onChange={(e) => setHallForm({ ...hallForm, contactPerson: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="Owner Phone" value={hallForm.contactPhone} onChange={(e) => setHallForm({ ...hallForm, contactPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="Amenities (comma-separated)" value={hallForm.amenitiesText} onChange={(e) => setHallForm({ ...hallForm, amenitiesText: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-5 py-2.5 text-xs font-bold text-white cursor-pointer">
                Publish Office on Selected Floor
              </button>
            </form>
          </div>

          {/* Floor-by-Floor Listing */}
          {floors.map((f) => (
            <div key={f.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3 mb-3">
                <div>
                  <strong className="text-base text-[#09090B]">{f.name}</strong> ({f.code}) • {f.totalAreaSqFt} SqFt
                </div>
                <button type="button" onClick={async () => { await verticalsService.deleteRentalFloor(f.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(f.halls || []).map((h: any) => (
                  <div key={h.id} className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-[#09090B]">{h.title}</strong>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${h.status === 'AVAILABLE_FOR_LEASE' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#09090B] text-white'}`}>
                        {h.status}
                      </span>
                    </div>
                    <div className="text-zinc-600 flex items-center gap-1"><Compass size={11} /> {h.locationSpecs || 'Main Road'}</div>
                    {h.landmark && <div className="text-zinc-600 flex items-center gap-1"><MapPin size={11} /> Landmark: {h.landmark}</div>}
                    {h.contactPerson && <div className="text-zinc-700 font-semibold">Owner: {h.contactPerson} ({h.contactPhone})</div>}
                    <div className="mono-num font-black text-[#09090B] pt-1">
                      ₹{Number(h.monthlyRent || 0).toLocaleString('en-IN')}/mo • {h.lengthFt && h.widthFt ? `${h.lengthFt}×${h.widthFt} Ft (${h.totalCarpetSqFt} SqFt)` : `${h.totalCarpetSqFt} SqFt`}
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setLeaseForm((p) => ({
                            ...p,
                            houseName: h.title,
                            floorName: f.name,
                            location: h.locationSpecs || '',
                            landmark: h.landmark || '',
                            ownerName: h.contactPerson || '',
                            ownerPhone: h.contactPhone || '',
                            monthlyRent: String(Number(h.monthlyRent || 0)),
                            securityDeposit: String(Number(h.securityDeposit || 0)),
                          }));
                          setSub('leases');
                        }}
                        className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                      >
                        Give on Rent →
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus = h.status === 'AVAILABLE_FOR_LEASE' ? 'OCCUPIED' : 'AVAILABLE_FOR_LEASE';
                          await verticalsService.updateRentalHall(h.id, { status: nextStatus });
                          setMsg(`Suite marked ${nextStatus === 'AVAILABLE_FOR_LEASE' ? 'AVAILABLE' : 'OCCUPIED'}`);
                          onRefresh();
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        {h.status === 'AVAILABLE_FOR_LEASE' ? 'Mark Occupied' : 'Mark Available'}
                      </button>
                      <button type="button" onClick={async () => { await verticalsService.deleteRentalHall(h.id); onRefresh(); }} className="ml-auto border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: ONLINE RENT REQUESTS & ACTIVE LEASES */}
      {sub === 'leases' && (
        <div className="space-y-4">
          {applications.length > 0 && (
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0 mb-3">
                Online Office Rent Requests from Website (`/rent`) ({applications.length})
              </h3>
              <div className="space-y-2">
                {applications.map((app) => {
                  let meta: any = {};
                  try { meta = JSON.parse(app.notes || '{}'); } catch { meta = { businessPurpose: app.notes }; }
                  return (
                    <div key={app.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                      <div>
                        <strong className="text-[#09090B]">{app.customerName} ({app.customerPhone})</strong> • Office: <strong>{app.serviceName}</strong>
                        <div className="text-[11px] text-zinc-600">
                          {meta.floorName ? `Floor: ${meta.floorName} • ` : ''}Move-In: {meta.moveInDate || 'Immediate'} • {meta.businessPurpose || ''}
                        </div>
                      </div>
                      {app.status === 'CONVERTED' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[10.5px] font-bold text-emerald-800">
                          <CheckCircle2 size={12} /> LEASE ACTIVE
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            await verticalsService.approveRentApplication(app.id, { meterUnitRate: rentConfig.defaultRatePerUnit });
                            setMsg(`Approved ${app.customerName}'s online rent application & activated Lease!`);
                            await loadRentExtras();
                            onRefresh();
                          }}
                          className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Approve &amp; Activate Lease
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleCreateLease} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">+ Assign Tenant Lease &amp; Sub-Meter Direct</h3>
            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              <input required placeholder="Office / Suite / House Name *" value={leaseForm.houseName} onChange={(e) => setLeaseForm({ ...leaseForm, houseName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Which Floor? (e.g. 2nd Floor)" value={leaseForm.floorName} onChange={(e) => setLeaseForm({ ...leaseForm, floorName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Road Direction & Address" value={leaseForm.location} onChange={(e) => setLeaseForm({ ...leaseForm, location: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Landmark" value={leaseForm.landmark} onChange={(e) => setLeaseForm({ ...leaseForm, landmark: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Tenant Name *" value={leaseForm.tenantName} onChange={(e) => setLeaseForm({ ...leaseForm, tenantName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Tenant Phone *" value={leaseForm.tenantPhone} onChange={(e) => setLeaseForm({ ...leaseForm, tenantPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="House Owner Name" value={leaseForm.ownerName} onChange={(e) => setLeaseForm({ ...leaseForm, ownerName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Owner Phone" value={leaseForm.ownerPhone} onChange={(e) => setLeaseForm({ ...leaseForm, ownerPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required type="number" placeholder="Monthly Rent ₹ *" value={leaseForm.monthlyRent} onChange={(e) => setLeaseForm({ ...leaseForm, monthlyRent: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="number" placeholder="Security Deposit ₹" value={leaseForm.securityDeposit} onChange={(e) => setLeaseForm({ ...leaseForm, securityDeposit: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required type="number" placeholder="Bijli Rate ₹/Unit" value={leaseForm.meterUnitRate} onChange={(e) => setLeaseForm({ ...leaseForm, meterUnitRate: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="number" placeholder="Starting Meter Reading" value={leaseForm.startingReading} onChange={(e) => setLeaseForm({ ...leaseForm, startingReading: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-5 py-2.5 text-xs font-bold text-white cursor-pointer">
              Activate Office Lease &amp; Meter
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: BIJLI METER & OLD/NEW READING CALCULATOR */}
      {(sub === 'bijli' || sub === 'leases') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 mb-3 flex items-center gap-2">
              <Zap size={16} /> Record Monthly Bijli Reading (Old Reading → New Reading → Total Bill)
            </h3>
            <form onSubmit={handleRecordMeter} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end text-xs">
              <div>
                <label className="mb-1 block font-bold text-zinc-600">Select Office Tenant *</label>
                <select value={meterForm.leaseId || leases[0]?.id || ''} onChange={(e) => setMeterForm({ ...meterForm, leaseId: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 font-semibold">
                  {leases.map((l) => (<option key={l.id} value={l.id}>{l.houseName} ({l.tenantName})</option>))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-zinc-600">Month</label>
                <input type="month" value={meterForm.month} onChange={(e) => setMeterForm({ ...meterForm, month: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-zinc-600">Old Bijli Reading ({resolvedPrev})</label>
                <input type="number" placeholder={String(resolvedPrev)} value={meterForm.previousReading} onChange={(e) => setMeterForm({ ...meterForm, previousReading: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-zinc-600">New Bijli Reading *</label>
                <input required type="number" placeholder="e.g. 4820" value={meterForm.currentReading} onChange={(e) => setMeterForm({ ...meterForm, currentReading: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-zinc-600">Rate ₹/Unit &amp; Fixed ₹</label>
                <div className="flex gap-1.5">
                  <input type="number" step="0.5" placeholder={String(previewRate)} value={meterForm.ratePerUnit} onChange={(e) => setMeterForm({ ...meterForm, ratePerUnit: e.target.value })} className="w-1/2 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-2" />
                  <input type="number" value={meterForm.fixedCharge} onChange={(e) => setMeterForm({ ...meterForm, fixedCharge: e.target.value })} className="w-1/2 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-2" />
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-4 py-2.5 text-xs font-bold text-white cursor-pointer">
                Save ({previewUnits}u = ₹{previewElecBill})
              </button>
            </form>
            <div className="mt-3 rounded-xl bg-[#F8F5F0] border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-[#09090B] flex flex-wrap gap-4">
              <span>Old Reading: <strong>{resolvedPrev}</strong></span>
              <span>New Reading: <strong>{resolvedCur}</strong></span>
              <span>Consumed Units: <strong>{previewUnits} kWh</strong></span>
              <span>Rate: <strong>₹{previewRate}/unit</strong></span>
              <span>This Month Bijli Bill: <strong>₹{previewElecBill.toLocaleString('en-IN')}</strong></span>
              <span>Total Rent + Bijli: <strong className="text-emerald-700">₹{previewTotalWithRent.toLocaleString('en-IN')}</strong></span>
            </div>
          </div>

          {leases.map((l) => {
            const cycle = (l.electricityBillingCycle || {}) as Record<string, any>;
            const history = Array.isArray(cycle.history) ? cycle.history : [];
            return (
              <div key={l.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <strong className="text-sm text-[#09090B]">{l.houseName}</strong> • Tenant: <strong>{l.tenantName}</strong> ({l.tenantPhone})
                    <div className="text-[11px] text-zinc-600 mt-0.5">
                      {l.location ? `${l.location} • ` : ''}
                      {cycle.ownerName ? `Owner: ${cycle.ownerName} • ` : ''}
                      Rent: <strong>₹{Number(l.monthlyRent).toLocaleString('en-IN')}</strong> • Rate: <strong>₹{Number(l.meterUnitRate)}/unit</strong> • Old Meter: <strong>{cycle.previousReading ?? 0}</strong> → Current Meter: <strong>{cycle.currentReading ?? 0}</strong>
                    </div>
                  </div>
                  <button type="button" onClick={async () => { await verticalsService.deleteRentalLease(l.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={15} /></button>
                </div>

                {history.length > 0 && (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-[11.5px]">
                      <thead>
                        <tr className="bg-[#F8F5F0] text-left text-zinc-600">
                          <th className="p-2">Month</th>
                          <th className="p-2">Old Reading</th>
                          <th className="p-2">New Reading</th>
                          <th className="p-2">Units × Rate</th>
                          <th className="p-2">Bijli Bill</th>
                          <th className="p-2">Total (Rent+Bijli)</th>
                          <th className="p-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((h: any) => (
                          <tr key={h.id} className="border-t border-zinc-100">
                            <td className="p-2 font-bold">{h.month}</td>
                            <td className="p-2 mono-num">{h.previousReading}</td>
                            <td className="p-2 mono-num">{h.currentReading}</td>
                            <td className="p-2 mono-num font-bold">{h.unitsConsumed} u × ₹{h.ratePerUnit}</td>
                            <td className="p-2 mono-num font-extrabold text-[#09090B]">₹{Number(h.electricityBill).toLocaleString('en-IN')}</td>
                            <td className="p-2 mono-num font-black text-emerald-700">₹{Number(h.totalPayable).toLocaleString('en-IN')}</td>
                            <td className="p-2">
                              <button
                                type="button"
                                onClick={async () => { await verticalsService.toggleRentalElectricityPayment(l.id, h.id); onRefresh(); }}
                                className={`rounded-full px-2.5 py-0.5 border-0 text-[10px] font-bold cursor-pointer ${h.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}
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
      )}
    </div>
  );
}
