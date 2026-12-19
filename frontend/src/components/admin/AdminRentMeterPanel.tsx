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
  History,
  IndianRupee,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

export type RentSubTab = 'owners' | 'units' | 'leases' | 'bijli' | 'payments';

interface Props {
  floors: any[];
  leases: any[];
  customers?: any[];
  initialSubTab?: RentSubTab;
  onSubTabChange?: (sub: RentSubTab) => void;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminRentMeterPanel({
  floors,
  leases,
  customers = [],
  initialSubTab = 'units',
  onSubTabChange,
  onRefresh,
  setMsg,
}: Props) {
  const [sub, setSub] = useState<RentSubTab>(initialSubTab);
  React.useEffect(() => { setSub(initialSubTab); }, [initialSubTab]);
  function switchSub(next: RentSubTab) {
    setSub(next);
    onSubTabChange?.(next);
  }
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
    checkInDate: new Date().toISOString().split('T')[0],
    monthlyRent: '28000',
    securityDeposit: '56000',
    meterUnitRate: '10',
    startingReading: '0',
  });
  const [payModalLease, setPayModalLease] = useState<any>(null);
  const [payForm, setPayForm] = useState({
    date: new Date().toISOString().split('T')[0],
    month: new Date().toISOString().slice(0, 7),
    rentAmount: '0',
    electricityAmount: '0',
    mode: 'UPI',
    notes: 'Monthly Office Rent & Bijli',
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
      checkInDate: leaseForm.checkInDate || new Date().toISOString().split('T')[0],
      bookingDate: leaseForm.checkInDate || new Date().toISOString().split('T')[0],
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
        rentPayments: [],
      },
      features: [
        leaseForm.floorName ? `Floor: ${leaseForm.floorName}` : '',
        leaseForm.landmark ? `Landmark: ${leaseForm.landmark}` : '',
        leaseForm.ownerName ? `House Owner: ${leaseForm.ownerName} (${leaseForm.ownerPhone})` : '',
      ].filter(Boolean),
    });
    if (leaseForm.tenantName.trim() && leaseForm.tenantPhone.trim()) {
      await adminService
        .createCustomer({
          name: leaseForm.tenantName.trim(),
          phone: leaseForm.tenantPhone.trim(),
          email: leaseForm.tenantEmail.trim(),
          notes: `Commercial Tenant — ${leaseForm.houseName}`,
        })
        .catch(() => undefined);
    }
    setLeaseForm({
      ...leaseForm,
      houseName: '',
      tenantName: '',
      tenantPhone: '',
      tenantEmail: '',
    });
    setMsg('Tenant Lease, Start Date & Electricity Sub-Meter activated!');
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
          { id: 'units' as RentSubTab, label: `Floors & Units (${floors.length})`, icon: Building2 },
          { id: 'owners' as RentSubTab, label: `Owners Directory (${houseOwners.length})`, icon: Users },
          { id: 'leases' as RentSubTab, label: `Customers & Leases (${applications.filter((a) => a.status === 'NEW').length} new / ${leases.length})`, icon: ClipboardList },
          { id: 'bijli' as RentSubTab, label: `Bijli Meter & History`, icon: Zap },
          { id: 'payments' as RentSubTab, label: `Rent + Bijli Payment History`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => switchSub(t.id)}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0">+ Add Customer / Tenant Lease &amp; Sub-Meter</h3>
              {customers.length > 0 && (
                <select
                  onChange={(e) => {
                    const c = customers.find((x) => x.id === e.target.value);
                    if (c) setLeaseForm((p) => ({ ...p, tenantName: c.name || '', tenantPhone: c.phone || '', tenantEmail: c.email || '' }));
                  }}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="">Quick-fill Saved Customer...</option>
                  {customers.slice(0, 60).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                </select>
              )}
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              <input required placeholder="Office / Suite / House Name *" value={leaseForm.houseName} onChange={(e) => setLeaseForm({ ...leaseForm, houseName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Which Floor? (e.g. 2nd Floor)" value={leaseForm.floorName} onChange={(e) => setLeaseForm({ ...leaseForm, floorName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Road Direction & Address" value={leaseForm.location} onChange={(e) => setLeaseForm({ ...leaseForm, location: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Landmark" value={leaseForm.landmark} onChange={(e) => setLeaseForm({ ...leaseForm, landmark: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Tenant / Customer Name *" value={leaseForm.tenantName} onChange={(e) => setLeaseForm({ ...leaseForm, tenantName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Tenant Phone *" value={leaseForm.tenantPhone} onChange={(e) => setLeaseForm({ ...leaseForm, tenantPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <select
                value={leaseForm.ownerName}
                onChange={(e) => {
                  const o = houseOwners.find((x) => x.ownerName === e.target.value);
                  setLeaseForm({ ...leaseForm, ownerName: e.target.value, ownerPhone: o?.phone || leaseForm.ownerPhone });
                }}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="">Select House Owner...</option>
                {houseOwners.map((o) => <option key={o.id} value={o.ownerName}>{o.ownerName} ({o.phone})</option>)}
              </select>
              <input placeholder="Owner Phone" value={leaseForm.ownerPhone} onChange={(e) => setLeaseForm({ ...leaseForm, ownerPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Lease Start Date (Kab se shuru)</label>
                <input required type="date" value={leaseForm.checkInDate} onChange={(e) => setLeaseForm({ ...leaseForm, checkInDate: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs" />
              </div>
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
            const rentPayments = Array.isArray(cycle.rentPayments) ? cycle.rentPayments : [];
            const totalBijliAllTime = history.reduce((s: number, h: any) => s + Number(h.electricityBill || 0), 0);
            const totalPaymentsEver = rentPayments.reduce((s: number, rp: any) => s + Number(rp.totalPaid || 0), 0) + Number(l.advancePaid || 0);
            const startedOn = l.checkInDate || l.bookingDate || String(l.createdAt || '').slice(0, 10);
            return (
              <div key={l.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <strong className="text-sm text-[#09090B]">{l.houseName}</strong> • Customer: <strong>{l.tenantName}</strong> ({l.tenantPhone})
                    <div className="text-[11px] text-zinc-600 mt-0.5">
                      {l.location ? `${l.location} • ` : ''}
                      {cycle.ownerName ? `Owner: ${cycle.ownerName} • ` : ''}
                      Started On: <strong className="text-[#09090B]">{startedOn}</strong> • Rent: <strong>₹{Number(l.monthlyRent).toLocaleString('en-IN')}/mo</strong> • Rate: <strong>₹{Number(l.meterUnitRate)}/unit</strong> • Meter: <strong>{cycle.previousReading ?? 0} → {cycle.currentReading ?? 0}</strong>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-[11px] font-bold">
                      <span className="text-emerald-700">Total Collected Ever: ₹{totalPaymentsEver.toLocaleString('en-IN')}</span>
                      <span className="text-amber-700">All-Time Bijli Billed: ₹{totalBijliAllTime.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 h-fit">
                    <button
                      type="button"
                      onClick={() => {
                        setPayModalLease(l);
                        setPayForm({
                          date: new Date().toISOString().split('T')[0],
                          month: new Date().toISOString().slice(0, 7),
                          rentAmount: String(Number(l.monthlyRent || 0)),
                          electricityAmount: String(Number(cycle.electricityBill || 0)),
                          mode: 'UPI',
                          notes: 'Monthly Office Rent & Bijli Payment',
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                    >
                      <IndianRupee size={12} /> Record Rent Payment
                    </button>
                    <button type="button" onClick={async () => { await verticalsService.deleteRentalLease(l.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={15} /></button>
                  </div>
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
      {/* TAB 5: COMPLETE RENT + BIJLI PAYMENT HISTORY EVER */}
      {sub === 'payments' && (() => {
        const allReceipts = leases.flatMap((l) => {
          const cycle = (l.electricityBillingCycle || {}) as Record<string, any>;
          const startDate = l.checkInDate || l.bookingDate || String(l.createdAt || '').slice(0, 10);
          const rentPays = (Array.isArray(cycle.rentPayments) ? cycle.rentPayments : []).map((rp: any) => ({
            ...rp,
            leaseId: l.id,
            houseName: l.houseName,
            tenantName: l.tenantName,
            tenantPhone: l.tenantPhone,
            ownerName: cycle.ownerName || 'Owner',
            startDate,
            type: 'RENT_RECEIPT',
          }));
          const bijliPays = (Array.isArray(cycle.history) ? cycle.history : []).map((bh: any) => ({
            id: bh.id,
            date: String(bh.updatedAt || '').slice(0, 10) || bh.month,
            month: bh.month,
            rentAmount: Number(bh.monthlyRent || l.monthlyRent || 0),
            electricityAmount: Number(bh.electricityBill || 0),
            totalPaid: bh.paymentStatus === 'PAID' ? Number(bh.totalPayable || 0) : 0,
            totalBilled: Number(bh.totalPayable || 0),
            mode: 'METER_BILL',
            paymentStatus: bh.paymentStatus || 'UNPAID',
            notes: `${bh.previousReading}→${bh.currentReading} (${bh.unitsConsumed}u × ₹${bh.ratePerUnit})`,
            leaseId: l.id,
            houseName: l.houseName,
            tenantName: l.tenantName,
            tenantPhone: l.tenantPhone,
            ownerName: cycle.ownerName || 'Owner',
            startDate,
            type: 'BIJLI_CYCLE',
          }));
          return [...rentPays, ...bijliPays];
        });
        const everRentCollected = allReceipts.reduce((s, r) => s + Number(r.totalPaid || 0), 0);
        const everBijliBilled = allReceipts.reduce((s, r) => s + Number(r.electricityAmount || 0), 0);
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Active Leases</span>
                <div className="mono-num mt-1 text-xl font-black text-[#09090B]">{leases.length}</div>
              </div>
              <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Total Collected Ever</span>
                <div className="mono-num mt-1 text-xl font-black text-emerald-700">₹{everRentCollected.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Total Bijli Billed Ever</span>
                <div className="mono-num mt-1 text-xl font-black text-amber-700">₹{everBijliBilled.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Payment Entries</span>
                <div className="mono-num mt-1 text-xl font-black text-[#09090B]">{allReceipts.length}</div>
              </div>
            </div>

            <ModernDataList
              title={`Complete Rent & Electricity Payment History Ever (${allReceipts.length})`}
              subtitle="When lease started, monthly bijli charges, and every payment ever received by date"
              rows={allReceipts}
              getRowId={(r) => `${r.leaseId}-${r.id}`}
              searchKeys={(r) => `${r.houseName} ${r.tenantName} ${r.ownerName} ${r.month} ${r.date} ${r.notes || ''}`}
              columns={[
                {
                  key: 'prop',
                  label: 'Office, Customer & Owner',
                  render: (r) => (
                    <div>
                      <p className="font-bold text-[#09090B] m-0">{r.houseName} • {r.tenantName} ({r.tenantPhone})</p>
                      <p className="text-[11px] text-zinc-500 m-0">Owner: {r.ownerName} • Started: <strong>{r.startDate}</strong></p>
                    </div>
                  ),
                },
                {
                  key: 'when',
                  label: 'Date / Month & Reading',
                  render: (r) => (
                    <div className="text-xs">
                      <p className="font-bold text-[#09090B] m-0">{r.date} ({r.month})</p>
                      <p className="text-[11px] text-zinc-500 m-0">{r.notes || r.mode}</p>
                    </div>
                  ),
                },
                {
                  key: 'amt',
                  label: 'Rent / Bijli / Paid',
                  align: 'right',
                  render: (r) => (
                    <div className="text-right text-xs">
                      <p className="mono-num font-semibold text-zinc-600 m-0">Rent ₹{Number(r.rentAmount || 0).toLocaleString('en-IN')} + Bijli ₹{Number(r.electricityAmount || 0).toLocaleString('en-IN')}</p>
                      <p className="mono-num font-black text-emerald-700 m-0">Paid ₹{Number(r.totalPaid || 0).toLocaleString('en-IN')}</p>
                    </div>
                  ),
                },
                {
                  key: 'act',
                  label: 'Status',
                  align: 'right',
                  render: (r) =>
                    r.type === 'BIJLI_CYCLE' ? (
                      <button
                        type="button"
                        onClick={async () => { await verticalsService.toggleRentalElectricityPayment(r.leaseId, r.id); onRefresh(); }}
                        className={`rounded-full px-2.5 py-0.5 border-0 text-[10px] font-bold cursor-pointer ${r.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}
                      >
                        {r.paymentStatus}
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">PAID ({r.mode})</span>
                    ),
                },
              ]}
            />
          </div>
        );
      })()}

      {/* Record Rent + Bijli Payment Receipt Modal */}
      <ModernModal
        open={Boolean(payModalLease)}
        onClose={() => setPayModalLease(null)}
        title={`Record Rent & Bijli Payment — ${payModalLease?.houseName || ''}`}
        subtitle={`Customer: ${payModalLease?.tenantName || ''} • Lease Started: ${payModalLease?.checkInDate || payModalLease?.bookingDate || ''}`}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!payModalLease) return;
            await verticalsService.recordRentalLeasePayment(payModalLease.id, {
              date: payForm.date,
              month: payForm.month,
              rentAmount: Number(payForm.rentAmount || 0),
              electricityAmount: Number(payForm.electricityAmount || 0),
              totalPaid: Number(payForm.rentAmount || 0) + Number(payForm.electricityAmount || 0),
              mode: payForm.mode,
              notes: payForm.notes,
            });
            setPayModalLease(null);
            setMsg('Rent & Bijli payment receipt saved to permanent history!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500">Payment Date</label>
              <input type="date" required value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500">Billing Month</label>
              <input type="month" required value={payForm.month} onChange={(e) => setPayForm({ ...payForm, month: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500">Rent Paid ₹</label>
              <input type="number" required value={payForm.rentAmount} onChange={(e) => setPayForm({ ...payForm, rentAmount: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500">Bijli Paid ₹</label>
              <input type="number" value={payForm.electricityAmount} onChange={(e) => setPayForm({ ...payForm, electricityAmount: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
          </div>
          <select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold">
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="BANK">Bank Transfer</option>
          </select>
          <input placeholder="Receipt Note / Ref" value={payForm.notes} onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="rounded-xl bg-[#09090B] text-white p-3 text-center text-xs font-bold">
            Total Payment Receipt: ₹{(Number(payForm.rentAmount || 0) + Number(payForm.electricityAmount || 0)).toLocaleString('en-IN')}
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
            Save Payment to Ledger
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
