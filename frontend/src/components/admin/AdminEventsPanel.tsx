'use client';

import React, { useState } from 'react';
import { Crown, Trash2, Users, Server, Calendar } from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';

interface Props {
  eventCatalog: any[];
  eventBookings: any[];
  productions: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminEventsPanel({ eventCatalog, eventBookings, productions, onRefresh, setMsg }: Props) {
  const [subTab, setSubTab] = useState<'bookings' | 'crew' | 'catalog'>('bookings');
  const [bookForm, setBookForm] = useState({
    customerName: '',
    customerPhone: '',
    catalogItemId: '',
    eventDate: new Date().toISOString().split('T')[0],
    advancePaid: '',
    paymentMode: 'UPI',
    venue: '',
  });
  const [catalogForm, setCatalogForm] = useState({
    itemType: 'EVENT',
    name: '',
    categoryName: 'Stage Decoration & Setup',
    rate: '',
    discount: '0',
    setupTime: '4-6 Hours',
    crewSize: '6 Crew Members',
    description: '',
  });
  const [prodForm, setProdForm] = useState({
    name: '',
    clientName: '',
    phone: '',
    venue: '',
    eventDate: new Date().toISOString().split('T')[0],
    budget: '',
  });
  const [crewInput, setCrewInput] = useState<Record<string, { name: string; role: string; phone: string }>>({});
  const [serverInput, setServerInput] = useState<Record<string, { serverName: string; unitType: string; operator: string; rate: string }>>({});

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    const chosen = eventCatalog.find((i) => i.id === bookForm.catalogItemId);
    await verticalsService.bookEvent({
      ...bookForm,
      itemName: chosen?.name || 'Custom Event Package',
      itemType: chosen?.itemType || 'EVENT',
      totalAmount: Number(chosen?.finalPrice || 50000),
      advancePaid: Number(bookForm.advancePaid || 0),
    });
    setBookForm({
      customerName: '',
      customerPhone: '',
      catalogItemId: '',
      eventDate: new Date().toISOString().split('T')[0],
      advancePaid: '',
      paymentMode: 'UPI',
      venue: '',
    });
    setMsg('Event booked & advance invoice recorded!');
    onRefresh();
  }

  async function handleCreateCatalog(e: React.FormEvent) {
    e.preventDefault();
    const rate = Number(catalogForm.rate || 0);
    const discount = Number(catalogForm.discount || 0);
    await verticalsService.createEventCatalogItem({
      ...catalogForm,
      rate,
      discount,
      finalPrice: Math.max(0, rate - discount),
    });
    setCatalogForm({ itemType: 'EVENT', name: '', categoryName: 'Stage Decoration & Setup', rate: '', discount: '0', setupTime: '4-6 Hours', crewSize: '6 Crew Members', description: '' });
    setMsg('Event catalog package added!');
    onRefresh();
  }

  async function handleCreateProd(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createEventProduction({ ...prodForm, budget: Number(prodForm.budget || 0) });
    setProdForm({ name: '', clientName: '', phone: '', venue: '', eventDate: new Date().toISOString().split('T')[0], budget: '' });
    setMsg('Event production created for Crew & Server allocation!');
    onRefresh();
  }

  async function addCrewMember(prod: any) {
    const inp = crewInput[prod.id];
    if (!inp?.name?.trim()) return;
    const prev = Array.isArray(prod.milestones) ? prod.milestones : [];
    await verticalsService.updateEventProduction(prod.id, {
      milestones: [...prev, { name: inp.name.trim(), role: inp.role || 'Stage Crew', phone: inp.phone || '', status: 'ASSIGNED' }],
    });
    setCrewInput({ ...crewInput, [prod.id]: { name: '', role: '', phone: '' } });
    setMsg(`Crew employee "${inp.name}" assigned to ${prod.name}`);
    onRefresh();
  }

  async function addEventServer(prod: any) {
    const inp = serverInput[prod.id];
    if (!inp?.serverName?.trim()) return;
    const prev = Array.isArray(prod.vendorLedger) ? prod.vendorLedger : [];
    await verticalsService.updateEventProduction(prod.id, {
      vendorLedger: [
        ...prev,
        {
          serverName: inp.serverName.trim(),
          unitType: inp.unitType || 'Audio / Lighting Rig',
          operator: inp.operator || 'On-Site Tech',
          rate: Number(inp.rate || 0),
          status: 'DEPLOYED',
        },
      ],
    });
    setServerInput({ ...serverInput, [prod.id]: { serverName: '', unitType: '', operator: '', rate: '' } });
    setMsg(`Event server/equipment "${inp.serverName}" deployed!`);
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {([
          { id: 'bookings', label: `Event Bookings (${eventBookings.length})`, icon: Calendar },
          { id: 'crew', label: `Crew & Servers (${productions.length})`, icon: Server },
          { id: 'catalog', label: `Event Packages (${eventCatalog.length})`, icon: Crown },
        ] as const).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: active ? 'none' : '1px solid #E5E7EB',
                background: active ? '#09090B' : '#ffffff',
                color: active ? '#ffffff' : '#09090B',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'bookings' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
          <form onSubmit={handleBook} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#09090B' }}>Book Event &amp; Advance Bill</h3>
            <input required placeholder="Host / Customer Name" value={bookForm.customerName} onChange={(e) => setBookForm({ ...bookForm, customerName: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
            <input required placeholder="Phone" value={bookForm.customerPhone} onChange={(e) => setBookForm({ ...bookForm, customerPhone: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
            <input placeholder="Event Venue" value={bookForm.venue} onChange={(e) => setBookForm({ ...bookForm, venue: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
            <select required value={bookForm.catalogItemId} onChange={(e) => setBookForm({ ...bookForm, catalogItemId: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
              <option value="">Select Service / Combo Package</option>
              {eventCatalog.map((ev) => (
                <option key={ev.id} value={ev.id}>[{ev.itemType}] {ev.name} — ₹{Number(ev.finalPrice)}</option>
              ))}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input required type="date" value={bookForm.eventDate} onChange={(e) => setBookForm({ ...bookForm, eventDate: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
              <select value={bookForm.paymentMode} onChange={(e) => setBookForm({ ...bookForm, paymentMode: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK">Bank Transfer</option>
              </select>
            </div>
            <input required type="number" placeholder="Advance Paid ₹" value={bookForm.advancePaid} onChange={(e) => setBookForm({ ...bookForm, advancePaid: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
            <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#18181B', color: '#1F2937', fontWeight: 900, fontSize: '12.5px', cursor: 'pointer' }}>Confirm Event Booking</button>
          </form>

          <div className="lg:col-span-2">
            <ModernDataList
              title="Event Bookings & Balance Tracker"
              rows={eventBookings}
              getRowId={(eb) => eb.id}
              searchKeys={(eb) => `${eb.bookingNumber} ${eb.customerName} ${eb.itemName} ${eb.venue}`}
              filterOptions={[
                { value: 'CONFIRMED', label: 'Confirmed' },
                { value: 'SETTLED', label: 'Settled' },
              ]}
              getFilterValue={(eb) => eb.status || 'CONFIRMED'}
              defaultPageSize={5}
              columns={[
                {
                  key: 'booking',
                  label: 'Booking & Host',
                  render: (eb) => (
                    <div>
                      <p className="font-bold text-[#1F2937]">{eb.bookingNumber} • {eb.customerName}</p>
                      <p className="text-[11px] text-[#6B7280]">{eb.itemName} • {eb.eventDate} • {eb.venue}</p>
                    </div>
                  ),
                },
                {
                  key: 'pay',
                  label: 'Advance / Balance',
                  align: 'right',
                  render: (eb) => (
                    <div className="text-right">
                      <p className="mono-num font-bold text-emerald-700">Adv ₹{Number(eb.advancePaid).toLocaleString('en-IN')}</p>
                      <p className={`mono-num text-[11px] font-extrabold ${Number(eb.balanceAmount) > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        Bal ₹{Number(eb.balanceAmount).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'act',
                  label: 'Action',
                  align: 'right',
                  render: (eb) =>
                    Number(eb.balanceAmount) > 0 ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsService.updateEventBooking(eb.id, { advancePaid: Number(eb.totalAmount), status: 'SETTLED' });
                          setMsg(`Marked ${eb.bookingNumber} balance settled`);
                          onRefresh();
                        }}
                        className="rounded-lg border-0 bg-emerald-600 px-2.5 py-1 text-[10.5px] font-extrabold text-white cursor-pointer"
                      >
                        Mark Settled
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">SETTLED</span>
                    ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {subTab === 'crew' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <form onSubmit={handleCreateProd} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', alignItems: 'center' }}>
            <input required placeholder="Production / Event Title" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required placeholder="Client Name" value={prodForm.clientName} onChange={(e) => setProdForm({ ...prodForm, clientName: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input placeholder="Venue" value={prodForm.venue} onChange={(e) => setProdForm({ ...prodForm, venue: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input type="date" value={prodForm.eventDate} onChange={(e) => setProdForm({ ...prodForm, eventDate: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input type="number" placeholder="Budget ₹" value={prodForm.budget} onChange={(e) => setProdForm({ ...prodForm, budget: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <button type="submit" style={{ padding: '9px', borderRadius: '8px', border: 'none', background: '#09090B', color: '#fff', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>+ New Production</button>
          </form>

          {productions.map((prod) => {
            const crewList = Array.isArray(prod.milestones) ? prod.milestones : [];
            const serverList = Array.isArray(prod.vendorLedger) ? prod.vendorLedger : [];
            const ci = crewInput[prod.id] || { name: '', role: '', phone: '' };
            const si = serverInput[prod.id] || { serverName: '', unitType: '', operator: '', rate: '' };
            return (
              <div key={prod.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <strong style={{ fontSize: '14.5px', color: '#09090B' }}>{prod.name}</strong>
                    <div style={{ fontSize: '11.5px', color: '#6B7280' }}>Client: {prod.clientName} • {prod.venue} • {prod.eventDate} • Budget ₹{Number(prod.budget)}</div>
                  </div>
                  <button type="button" onClick={async () => { await verticalsService.deleteEventProduction(prod.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '12px' }}>
                  {/* Crew Employees */}
                  <div style={{ background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#09090B', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Users size={14} color="#18181B" /> Event Crew &amp; Employees ({crewList.length})
                    </div>
                    {crewList.map((c: any, idx: number) => (
                      <div key={idx} style={{ fontSize: '11.5px', padding: '5px 0', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between' }}>
                        <span><strong>{c.name}</strong> ({c.role})</span>
                        <span style={{ color: '#09090B', fontWeight: 700 }}>{c.phone || c.status}</span>
                      </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '5px', marginTop: '8px' }}>
                      <input placeholder="Crew Name" value={ci.name} onChange={(e) => setCrewInput({ ...crewInput, [prod.id]: { ...ci, name: e.target.value } })} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                      <input placeholder="Role / Duty" value={ci.role} onChange={(e) => setCrewInput({ ...crewInput, [prod.id]: { ...ci, role: e.target.value } })} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                      <button type="button" onClick={() => addCrewMember(prod)} style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', background: '#09090B', color: '#fff', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}>Assign</button>
                    </div>
                  </div>

                  {/* Event Servers & Rigs */}
                  <div style={{ background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#09090B', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Server size={14} color="#18181B" /> Event Servers, Sound &amp; Lighting ({serverList.length})
                    </div>
                    {serverList.map((s: any, idx: number) => (
                      <div key={idx} style={{ fontSize: '11.5px', padding: '5px 0', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between' }}>
                        <span><strong>{s.serverName}</strong> • {s.operator}</span>
                        <span style={{ color: '#09090B', fontWeight: 700 }}>₹{Number(s.rate || 0)} ({s.status})</span>
                      </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '5px', marginTop: '8px' }}>
                      <input placeholder="Server / Sound Rig" value={si.serverName} onChange={(e) => setServerInput({ ...serverInput, [prod.id]: { ...si, serverName: e.target.value } })} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                      <input placeholder="Operator Name" value={si.operator} onChange={(e) => setServerInput({ ...serverInput, [prod.id]: { ...si, operator: e.target.value } })} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                      <button type="button" onClick={() => addEventServer(prod)} style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', background: '#18181B', color: '#1F2937', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}>Deploy</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'catalog' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
          <form onSubmit={handleCreateCatalog} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '9px', height: 'fit-content' }}>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Add Event Package / Decor Plan</h3>
            <select value={catalogForm.itemType} onChange={(e) => setCatalogForm({ ...catalogForm, itemType: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
              <option value="EVENT">Single Event Service</option>
              <option value="PACKAGE">Turnkey Combo Plan</option>
            </select>
            <input required placeholder="Package / Stage Name" value={catalogForm.name} onChange={(e) => setCatalogForm({ ...catalogForm, name: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input required type="number" placeholder="Base Rate ₹" value={catalogForm.rate} onChange={(e) => setCatalogForm({ ...catalogForm, rate: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <input placeholder="Crew Size (e.g. 8 Crew)" value={catalogForm.crewSize} onChange={(e) => setCatalogForm({ ...catalogForm, crewSize: e.target.value })} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#09090B', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Save Catalog Item</button>
          </form>
          <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {eventCatalog.map((ev) => (
              <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #E5E7EB', background: '#F8FAFC', fontSize: '12.5px' }}>
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#18181B' }}>{ev.itemType} • {ev.crewSize}</span>
                  <div><strong>{ev.name}</strong></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <strong style={{ color: '#09090B' }}>₹{Number(ev.finalPrice).toLocaleString('en-IN')}</strong>
                  <button type="button" onClick={async () => { await verticalsService.deleteEventCatalogItem(ev.id); onRefresh(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
