'use client';

import React, { useEffect, useState } from 'react';
import {
  Camera,
  Car,
  HardHat,
  IndianRupee,
  Plus,
  Search,
  Sun,
  Trash2,
  TrendingUp,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { verticalsOpsService } from '@/services/apiServices';
import { ModernModal } from '@/components/shell/ModernModal';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { parseSafeNumber } from '@/lib/format';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

const inputCls =
  'w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#09090B] focus:border-[#09090B] focus:bg-white focus:outline-none';
const btnDarkCls =
  'inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer transition hover:bg-zinc-800';
const cardCls = 'rounded-2xl border border-[#E6E0D5] bg-white p-5 shadow-2xs';

function PanelToolbar({
  title,
  subtitle,
  icon: Icon,
  search,
  onSearchChange,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  search?: string;
  onSearchChange?: (v: string) => void;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={`${cardCls} flex flex-wrap items-center justify-between gap-3`}>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#09090B] text-white shrink-0">
          <Icon size={18} />
        </div>
        <div>
          <h2 className="text-base font-black text-[#09090B] m-0">{title}</h2>
          <p className="text-xs text-zinc-500 m-0">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
        {onSearchChange && (
          <div className="relative min-w-[210px] flex-1 sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={search || ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search records..."
              className={`${inputCls} pl-8`}
            />
          </div>
        )}
        {actionLabel && onAction && (
          <button type="button" onClick={onAction} className={btnDarkCls}>
            <Plus size={14} /> {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. ELECTRONICS, ELECTRICAL & SOLAR ADMIN PANEL
// ═════════════════════════════════════════════════════════════════════════════

export type ElectronicsSubTab = 'products' | 'orders' | 'repairs' | 'solar' | 'suppliers';

export function AdminElectronicsPanel({
  setMsg,
  initialSubTab = 'products',
}: {
  setMsg: (m: string) => void;
  initialSubTab?: ElectronicsSubTab;
}) {
  const [sub, setSub] = useState<ElectronicsSubTab>(initialSubTab);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState<null | 'product' | 'category' | 'order' | 'repair' | 'solar' | 'supplier'>(null);

  const [summary, setSummary] = useState<any>({});
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [repairs, setRepairs] = useState<any[]>([]);
  const [solar, setSolar] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [newCat, setNewCat] = useState({ name: '', verticalTag: 'ELECTRONICS' });
  const [newProd, setNewProd] = useState({ name: '', brand: '', categoryId: '', shopPrice: '', onlinePrice: '', stockQty: '10', gstRate: '18', warrantyMonths: '12', imageUrl: '', features: [] as string[], isSolar: false });
  const [newOrder, setNewOrder] = useState({ customerName: '', customerPhone: '', shippingAddress: '', productId: '', qty: '1', orderSource: 'POS_SHOP' });
  const [newRepair, setNewRepair] = useState({ customerName: '', customerPhone: '', deviceType: '', problemReported: '', labourCharge: '500' });
  const [newSolar, setNewSolar] = useState({ customerName: '', customerPhone: '', address: '', capacityKw: '3', quotedAmount: '175000', subsidyAmount: '78000' });
  const [newSupplier, setNewSupplier] = useState({ name: '', contactPerson: '', phone: '', gstNumber: '' });

  useEffect(() => { setSub(initialSubTab); }, [initialSubTab]);

  async function load() {
    try {
      const [sRes, catRes, pRes, oRes, rRes, solRes, supRes] = await Promise.all([
        verticalsOpsService.getElectronicsSummary(),
        verticalsOpsService.getElectronicsCategories(),
        verticalsOpsService.getElectronicsProducts({ search, sortBy: 'createdAt', sortOrder: 'desc' }),
        verticalsOpsService.getElectronicsOrders({ search }),
        verticalsOpsService.getRepairJobs({ search }),
        verticalsOpsService.getSolarProjects({ search }),
        verticalsOpsService.listSuppliers({ search }),
      ]);
      setSummary(sRes.data || {});
      setCategories(catRes.data || []);
      setProducts(pRes.data || []);
      setOrders(oRes.data || []);
      setRepairs(rRes.data || []);
      setSolar(solRes.data || []);
      setSuppliers(supRes.data || []);
    } catch (e: any) {
      setMsg(e?.message || 'Could not load electronics data');
    }
  }

  useEffect(() => { load(); }, [search]);

  const primaryActionLabel =
    sub === 'products'
      ? 'Add Product SKU'
      : sub === 'orders'
        ? 'New GST Bill'
        : sub === 'repairs'
          ? 'New Job Card'
          : sub === 'solar'
            ? 'Add Solar Lead'
            : 'Add Supplier';

  const openPrimaryModal = () => {
    setModalOpen(sub === 'products' ? 'product' : sub === 'orders' ? 'order' : sub === 'repairs' ? 'repair' : sub === 'solar' ? 'solar' : 'supplier');
  };

  return (
    <div className="space-y-4">
      <PanelToolbar
        title="Electronics, Electrical & Solar Control"
        subtitle="Products, GST POS/Online orders, technician job cards, rooftop solar subsidy & suppliers"
        icon={Zap}
        search={search}
        onSearchChange={setSearch}
        actionLabel={primaryActionLabel}
        onAction={openPrimaryModal}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Active SKUs', value: summary.totalProducts ?? products.length },
          { label: 'Low Stock Alerts', value: summary.lowStockCount ?? 0 },
          { label: 'Total Sales Revenue', value: `₹${Number(summary.salesRevenue || 0).toLocaleString('en-IN')}` },
          { label: 'Repairs / Solar', value: `${summary.openRepairs ?? 0} Open / ${summary.totalSolarKw ?? 0} kW` },
        ].map((k) => (
          <div key={k.label} className={cardCls}>
            <span className="text-[11px] font-bold uppercase text-zinc-500">{k.label}</span>
            <p className="mono-num mt-1 text-xl font-black text-[#09090B] m-0">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['products', 'orders', 'repairs', 'solar', 'suppliers'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSub(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                sub === t ? 'bg-[#09090B] text-white border-0' : 'border border-[#E6E0D5] bg-white text-[#09090B]'
              }`}
            >
              {t === 'products' ? `Products (${products.length})` : t === 'orders' ? `Orders (${orders.length})` : t === 'repairs' ? `Repairs (${repairs.length})` : t === 'solar' ? `Solar (${solar.length})` : `Suppliers (${suppliers.length})`}
            </button>
          ))}
        </div>
        {sub === 'products' && (
          <button type="button" onClick={() => setModalOpen('category')} className="rounded-xl border border-[#E6E0D5] bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">
            + Category ({categories.length})
          </button>
        )}
      </div>

      {sub === 'products' && (
        <ModernDataList
          title="Electronics, Appliances & Solar SKUs"
          subtitle="Unified stock ledger — ACs, Coolers, Fridges, TVs, Inverters & Solar Kits"
          rows={products}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.name || ''} ${p.brand || ''} ${p.categoryName || ''} ${p.sku || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('product')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Product
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Product & Brand',
              sortValue: (p) => p.name || '',
              render: (p) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{p.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{p.brand} • {p.categoryName} • SKU {p.sku}</p>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Price & Stock',
              sortValue: (p) => parseSafeNumber(p.onlinePrice || p.shopPrice),
              render: (p) => (
                <div>
                  <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(p.onlinePrice || p.shopPrice).toLocaleString('en-IN')}</span>
                  <span className="block text-[11px] text-zinc-500">Stock: {parseSafeNumber(p.stockQty)}</span>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${parseSafeNumber(p.stockQty) > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {parseSafeNumber(p.stockQty) > 0 ? 'IN STOCK' : 'LOW STOCK'}
                </span>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <div className="inline-flex items-center gap-1.5">
                  <button type="button" onClick={() => { verticalsOpsService.updateElectronicsProduct(p.id, { stockQty: parseSafeNumber(p.stockQty) + 5 }).then(load); }} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">+5 Stock</button>
                  <button type="button" onClick={() => { verticalsOpsService.deleteElectronicsProduct(p.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {sub === 'orders' && (
        <ModernDataList
          title="Electronics Online & Counter Orders"
          rows={orders}
          getRowId={(o) => o.id}
          searchKeys={(o) => `${o.orderNumber || ''} ${o.customerName || ''} ${o.customerPhone || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('order')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Quick POS Bill
            </button>
          }
          columns={[
            {
              key: 'customer',
              label: 'Order & Customer',
              sortValue: (o) => o.customerName || '',
              render: (o) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{o.orderNumber} — {o.customerName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{o.customerPhone} • {o.orderSource}</p>
                </div>
              ),
            },
            {
              key: 'amount',
              label: 'Total / Paid / Due',
              sortValue: (o) => parseSafeNumber(o.grandTotal),
              render: (o) => (
                <span className="mono-num font-bold text-[#09090B]">
                  ₹{parseSafeNumber(o.grandTotal).toLocaleString('en-IN')} <span className="text-[11px] font-normal text-zinc-500">(Due ₹{parseSafeNumber(o.dueAmount).toLocaleString('en-IN')})</span>
                </span>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (o) => (
                <select value={o.orderStatus} onChange={async (e) => { await verticalsOpsService.updateElectronicsOrder(o.id, { orderStatus: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['PENDING', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'INSTALLED', 'CANCELLED'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (o) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteElectronicsOrder(o.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'repairs' && (
        <ModernDataList
          title="Appliance Repair Job Cards"
          rows={repairs}
          getRowId={(r) => r.id}
          searchKeys={(r) => `${r.jobNumber || ''} ${r.deviceType || ''} ${r.customerName || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('repair')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> New Repair Job
            </button>
          }
          columns={[
            {
              key: 'job',
              label: 'Job & Device',
              render: (r) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{r.jobNumber} • {r.deviceType}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{r.customerName} • {r.problemReported}</p>
                </div>
              ),
            },
            {
              key: 'est',
              label: 'Estimate',
              render: (r) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(r.totalEstimate).toLocaleString('en-IN')}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <select value={r.status} onChange={async (e) => { await verticalsOpsService.updateRepairJob(r.id, { status: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['RECEIVED', 'DIAGNOSED', 'REPAIRING', 'WAITING_PARTS', 'READY', 'DELIVERED'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (r) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteRepairJob(r.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'solar' && (
        <ModernDataList
          title="Rooftop Solar & PM Subsidy Projects"
          rows={solar}
          getRowId={(s) => s.id}
          searchKeys={(s) => `${s.leadNumber || ''} ${s.customerName || ''} ${s.address || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('solar')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Solar Lead
            </button>
          }
          columns={[
            {
              key: 'lead',
              label: 'Client & Capacity',
              render: (s) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{s.leadNumber} • {s.customerName} ({parseSafeNumber(s.capacityKw)} kW)</p>
                  <p className="text-[11px] text-zinc-500 m-0">{s.address}</p>
                </div>
              ),
            },
            {
              key: 'quote',
              label: 'Quote / Subsidy',
              render: (s) => (
                <span className="mono-num font-bold text-[#09090B]">
                  ₹{parseSafeNumber(s.quotedAmount).toLocaleString('en-IN')} <span className="text-[11px] font-normal text-emerald-700">(Subsidy ₹{parseSafeNumber(s.subsidyAmount).toLocaleString('en-IN')})</span>
                </span>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (s) => (
                <select value={s.installationStatus} onChange={async (e) => { await verticalsOpsService.updateSolarProject(s.id, { installationStatus: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['SURVEY', 'QUOTED', 'APPROVED', 'INSTALLED', 'SUBSIDY_FILED', 'COMPLETED'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (s) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteSolarProject(s.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'suppliers' && (
        <ModernDataList
          title="Electronics & Electrical Suppliers"
          rows={suppliers}
          getRowId={(sup) => sup.id}
          searchKeys={(sup) => `${sup.name || ''} ${sup.contactPerson || ''} ${sup.phone || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('supplier')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Supplier
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Supplier',
              render: (sup) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{sup.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{sup.contactPerson} • {sup.phone}</p>
                </div>
              ),
            },
            {
              key: 'gst',
              label: 'GSTIN',
              render: (sup) => <span className="mono-num text-xs text-zinc-600">{sup.gstNumber || 'N/A'}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ACTIVE</span>,
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (sup) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteSupplier(sup.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {/* Slide-over Modals */}
      <ModernModal open={modalOpen === 'category'} onClose={() => setModalOpen(null)} title="Add Electronics Category">
        <form onSubmit={async (e) => { e.preventDefault(); await verticalsOpsService.createElectronicsCategory(newCat); setNewCat({ name: '', verticalTag: 'ELECTRONICS' }); setModalOpen(null); setMsg('Category created'); load(); }} className="space-y-3">
          <input required placeholder="Category Name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} className={inputCls} />
          <select value={newCat.verticalTag} onChange={(e) => setNewCat({ ...newCat, verticalTag: e.target.value })} className={inputCls}>
            {['ELECTRONICS', 'ELECTRICAL', 'SOLAR', 'APPLIANCE'].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Category</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'product'} onClose={() => setModalOpen(null)} title="Add Electronics / Solar SKU">
        <form onSubmit={async (e) => {
          e.preventDefault();
          const cat = categories.find((c) => c.id === newProd.categoryId);
          const specsObj = newProd.features.reduce<Record<string, string>>((acc, f, idx) => {
            acc[`Feature ${idx + 1}`] = f;
            return acc;
          }, {});
          await verticalsOpsService.createElectronicsProduct({
            name: newProd.name,
            brand: newProd.brand,
            categoryId: newProd.categoryId,
            categoryName: cat?.name || 'General Electronics',
            shopPrice: Number(newProd.shopPrice || 0),
            onlinePrice: Number(newProd.onlinePrice || newProd.shopPrice || 0),
            stockQty: Number(newProd.stockQty || 0),
            gstRate: Number(newProd.gstRate || 18),
            warrantyMonths: Number(newProd.warrantyMonths || 12),
            imageUrl: newProd.imageUrl,
            specs: specsObj,
            isSolar: newProd.isSolar,
          });
          setNewProd({ name: '', brand: '', categoryId: '', shopPrice: '', onlinePrice: '', stockQty: '10', gstRate: '18', warrantyMonths: '12', imageUrl: '', features: [], isSolar: false });
          setModalOpen(null);
          setMsg('Product SKU created');
          load();
        }} className="space-y-3">
          <select value={newProd.categoryId} onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })} className={inputCls}>
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="Product Name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input placeholder="Brand" value={newProd.brand} onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Initial Stock" value={newProd.stockQty} onChange={(e) => setNewProd({ ...newProd, stockQty: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Shop Price ₹" value={newProd.shopPrice} onChange={(e) => setNewProd({ ...newProd, shopPrice: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Online Price ₹" value={newProd.onlinePrice} onChange={(e) => setNewProd({ ...newProd, onlinePrice: e.target.value })} className={inputCls} />
          </div>
          <CloudinaryImagePicker
            label="Product Photo (Cloudinary)"
            folder="electronics-catalog"
            value={newProd.imageUrl}
            onChange={(url) => setNewProd({ ...newProd, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Product Technical Specs & Highlights"
            values={newProd.features}
            onChange={(next) => setNewProd({ ...newProd, features: next })}
            placeholder="e.g. 5-Star Copper Condenser, 10-Yr Compressor Warranty"
            suggestions={['100% Copper Coil', 'GST Invoice Included', 'Free Installation Support', 'Voltage Stabilizer Free']}
          />
          <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={newProd.isSolar} onChange={(e) => setNewProd({ ...newProd, isSolar: e.target.checked })} /> Solar / Subsidy Eligible</label>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Product SKU</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'order'} onClose={() => setModalOpen(null)} title="Create POS / Online GST Bill">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createElectronicsOrder({ customerName: newOrder.customerName, customerPhone: newOrder.customerPhone, shippingAddress: newOrder.shippingAddress, orderSource: newOrder.orderSource, items: [{ productId: newOrder.productId, qty: Number(newOrder.qty || 1) }] });
          setNewOrder({ customerName: '', customerPhone: '', shippingAddress: '', productId: '', qty: '1', orderSource: 'POS_SHOP' });
          setModalOpen(null);
          setMsg('GST Invoice created & inventory deducted');
          load();
        }} className="space-y-3">
          <select required value={newOrder.productId} onChange={(e) => setNewOrder({ ...newOrder, productId: e.target.value })} className={inputCls}>
            <option value="">Select Product SKU</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} (₹{p.shopPrice})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Customer Name" value={newOrder.customerName} onChange={(e) => setNewOrder({ ...newOrder, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone" value={newOrder.customerPhone} onChange={(e) => setNewOrder({ ...newOrder, customerPhone: e.target.value })} className={inputCls} />
            <input type="number" min={1} placeholder="Qty" value={newOrder.qty} onChange={(e) => setNewOrder({ ...newOrder, qty: e.target.value })} className={inputCls} />
            <select value={newOrder.orderSource} onChange={(e) => setNewOrder({ ...newOrder, orderSource: e.target.value })} className={inputCls}>
              <option value="POS_SHOP">POS_SHOP</option>
              <option value="ONLINE">ONLINE</option>
              <option value="WHOLESALE">WHOLESALE</option>
            </select>
          </div>
          <input placeholder="Address" value={newOrder.shippingAddress} onChange={(e) => setNewOrder({ ...newOrder, shippingAddress: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Generate Invoice</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'repair'} onClose={() => setModalOpen(null)} title="Register Repair Job Card">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createRepairJob({ ...newRepair, labourCharge: Number(newRepair.labourCharge || 0) });
          setNewRepair({ customerName: '', customerPhone: '', deviceType: '', problemReported: '', labourCharge: '500' });
          setModalOpen(null);
          setMsg('Repair job card registered');
          load();
        }} className="space-y-3">
          <input required placeholder="Customer Name" value={newRepair.customerName} onChange={(e) => setNewRepair({ ...newRepair, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone" value={newRepair.customerPhone} onChange={(e) => setNewRepair({ ...newRepair, customerPhone: e.target.value })} className={inputCls} />
          <input required placeholder="Device (AC / Inverter / TV)" value={newRepair.deviceType} onChange={(e) => setNewRepair({ ...newRepair, deviceType: e.target.value })} className={inputCls} />
          <input required placeholder="Fault / Issue" value={newRepair.problemReported} onChange={(e) => setNewRepair({ ...newRepair, problemReported: e.target.value })} className={inputCls} />
          <input type="number" placeholder="Labour Charge ₹" value={newRepair.labourCharge} onChange={(e) => setNewRepair({ ...newRepair, labourCharge: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}><Wrench size={14} /> Create Job Card</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'solar'} onClose={() => setModalOpen(null)} title="Add Solar Rooftop Lead">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createSolarProject({ ...newSolar, capacityKw: Number(newSolar.capacityKw || 3), quotedAmount: Number(newSolar.quotedAmount || 0), subsidyAmount: Number(newSolar.subsidyAmount || 0) });
          setNewSolar({ customerName: '', customerPhone: '', address: '', capacityKw: '3', quotedAmount: '175000', subsidyAmount: '78000' });
          setModalOpen(null);
          setMsg('Solar lead added');
          load();
        }} className="space-y-3">
          <input required placeholder="Owner Name" value={newSolar.customerName} onChange={(e) => setNewSolar({ ...newSolar, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone" value={newSolar.customerPhone} onChange={(e) => setNewSolar({ ...newSolar, customerPhone: e.target.value })} className={inputCls} />
          <input required placeholder="Site Address" value={newSolar.address} onChange={(e) => setNewSolar({ ...newSolar, address: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="number" placeholder="kW" value={newSolar.capacityKw} onChange={(e) => setNewSolar({ ...newSolar, capacityKw: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Quote ₹" value={newSolar.quotedAmount} onChange={(e) => setNewSolar({ ...newSolar, quotedAmount: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Subsidy ₹" value={newSolar.subsidyAmount} onChange={(e) => setNewSolar({ ...newSolar, subsidyAmount: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}><Sun size={14} /> Save Solar Lead</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'supplier'} onClose={() => setModalOpen(null)} title="Add Distributor / Supplier">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createSupplier(newSupplier);
          setNewSupplier({ name: '', contactPerson: '', phone: '', gstNumber: '' });
          setModalOpen(null);
          setMsg('Supplier saved');
          load();
        }} className="space-y-3">
          <input required placeholder="Company Name" value={newSupplier.name} onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })} className={inputCls} />
          <input placeholder="Contact Person" value={newSupplier.contactPerson} onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })} className={inputCls} />
          <input placeholder="Phone" value={newSupplier.phone} onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })} className={inputCls} />
          <input placeholder="GSTIN" value={newSupplier.gstNumber} onChange={(e) => setNewSupplier({ ...newSupplier, gstNumber: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}><Truck size={14} /> Save Supplier</button>
        </form>
      </ModernModal>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. BUILDING CONSTRUCTION CONSULTANCY ADMIN PANEL
// ═════════════════════════════════════════════════════════════════════════════

export type ConstructionSubTab = 'projects' | 'rates' | 'visits' | 'contractors';

export function AdminConstructionPanel({
  setMsg,
  initialSubTab = 'projects',
}: {
  setMsg: (m: string) => void;
  initialSubTab?: ConstructionSubTab;
}) {
  const [sub, setSub] = useState<ConstructionSubTab>(initialSubTab);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState<null | ConstructionSubTab>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [rates, setRates] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [contractors, setContractors] = useState<any[]>([]);

  const [newProj, setNewProj] = useState({ projectName: '', customerName: '', customerPhone: '', siteLocation: '', builtUpAreaSqFt: '1500', floorsCount: '2' });
  const [newRate, setNewRate] = useState({ materialName: '', category: 'CEMENT', unit: 'Bag', marketRate: '', ourRate: '' });
  const [newVisit, setNewVisit] = useState({ customerName: '', customerPhone: '', siteLocation: '', preferredDate: '', assignedEngineer: '' });
  const [newContractor, setNewContractor] = useState({ name: '', phone: '', trade: 'MASON', baseRate: '240' });

  useEffect(() => { setSub(initialSubTab); }, [initialSubTab]);

  async function load() {
    try {
      const [p, r, v, c] = await Promise.all([
        verticalsOpsService.getConstructionProjects({ search }),
        verticalsOpsService.getMaterialRates({ search }),
        verticalsOpsService.getSiteVisits({ search }),
        verticalsOpsService.getContractors({ search }),
      ]);
      setProjects(p.data || []);
      setRates(r.data || []);
      setVisits(v.data || []);
      setContractors(c.data || []);
    } catch (e: any) {
      setMsg(e?.message || 'Unable to load construction data');
    }
  }

  useEffect(() => { load(); }, [search]);

  return (
    <div className="space-y-4">
      <PanelToolbar
        title="Building Construction & Architectural Consultancy"
        subtitle="Floor-by-floor milestones, material rates, engineer site visits & contractors"
        icon={HardHat}
        search={search}
        onSearchChange={setSearch}
        actionLabel={sub === 'projects' ? 'New Project & BOQ' : sub === 'rates' ? 'Add Material Rate' : sub === 'visits' ? 'Schedule Site Visit' : 'Add Contractor'}
        onAction={() => setModalOpen(sub)}
      />

      <div className="flex flex-wrap gap-1.5">
        {(['projects', 'rates', 'visits', 'contractors'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSub(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              sub === t ? 'bg-[#09090B] text-white border-0' : 'border border-[#E6E0D5] bg-white text-[#09090B]'
            }`}
          >
            {t === 'projects' ? `Sites & BOQ (${projects.length})` : t === 'rates' ? `Rates (${rates.length})` : t === 'visits' ? `Site Visits (${visits.length})` : `Contractors (${contractors.length})`}
          </button>
        ))}
      </div>

      {sub === 'projects' && (
        <ModernDataList
          title="Supervised Construction Sites & BOQ"
          rows={projects}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.projectCode || ''} ${p.projectName || ''} ${p.siteLocation || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('projects')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Site Project
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Site & Location',
              render: (p) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{p.projectCode} • {p.projectName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{p.siteLocation} • {parseSafeNumber(p.builtUpAreaSqFt).toLocaleString('en-IN')} SqFt</p>
                </div>
              ),
            },
            {
              key: 'budget',
              label: 'Paid / Quoted',
              render: (p) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(p.paidAmount).toLocaleString('en-IN')} / ₹{parseSafeNumber(p.quotedAmount).toLocaleString('en-IN')}</span>,
            },
            {
              key: 'status',
              label: 'Stage Status',
              render: (p) => (
                <select value={p.currentStage} onChange={async (e) => { await verticalsOpsService.updateConstructionProject(p.id, { currentStage: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['PLANNING', 'FOUNDATION', 'COLUMN', 'BEAM', 'SLAB', 'BRICKWORK', 'PLASTER', 'ELECTRICAL', 'PLUMBING', 'FLOORING', 'PAINTING', 'FINISHING', 'HANDED_OVER'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteConstructionProject(p.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'rates' && (
        <ModernDataList
          title="Material Benchmark Rate Matrix"
          rows={rates}
          getRowId={(r) => r.id}
          searchKeys={(r) => `${r.materialName || ''} ${r.category || ''} ${r.unit || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('rates')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Material Rate
            </button>
          }
          columns={[
            {
              key: 'mat',
              label: 'Material & Unit',
              render: (r) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{r.materialName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{r.category} • Unit: {r.unit}</p>
                </div>
              ),
            },
            {
              key: 'rates',
              label: 'Market → Our Rate',
              render: (r) => (
                <span className="mono-num font-bold text-[#09090B]">
                  <span className="line-through text-zinc-400 mr-1.5">₹{parseSafeNumber(r.marketRate).toLocaleString('en-IN')}</span>
                  ₹{parseSafeNumber(r.ourRate).toLocaleString('en-IN')}
                </span>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">LIVE RATE</span>,
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (r) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteMaterialRate(r.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'visits' && (
        <ModernDataList
          title="Engineer Site Visits & Audits"
          rows={visits}
          getRowId={(v) => v.id}
          searchKeys={(v) => `${v.visitNumber || ''} ${v.customerName || ''} ${v.assignedEngineer || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('visits')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Schedule Visit
            </button>
          }
          columns={[
            {
              key: 'visit',
              label: 'Client & Engineer',
              render: (v) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{v.visitNumber} • {v.customerName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{v.preferredDate} • {v.assignedEngineer || 'Unassigned'}</p>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (v) => (
                <select value={v.status} onChange={async (e) => { await verticalsOpsService.updateSiteVisit(v.id, { status: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['REQUESTED', 'SCHEDULED', 'COMPLETED', 'CANCELLED'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (v) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteSiteVisit(v.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'contractors' && (
        <ModernDataList
          title="Construction Contractors & Labour Ledger"
          rows={contractors}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name || ''} ${c.trade || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('contractors')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Contractor
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Contractor & Trade',
              render: (c) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{c.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{c.trade} • {c.phone || 'N/A'}</p>
                </div>
              ),
            },
            {
              key: 'rate',
              label: 'Rate & Paid',
              render: (c) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(c.baseRate)}/{c.rateType || 'SqFt'} (Paid ₹{parseSafeNumber(c.totalPaid).toLocaleString('en-IN')})</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ACTIVE</span>,
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteContractor(c.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      <ModernModal open={modalOpen === 'projects'} onClose={() => setModalOpen(null)} title="New Construction Project & BOQ">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createConstructionProject({ ...newProj, builtUpAreaSqFt: Number(newProj.builtUpAreaSqFt || 1500), floorsCount: Number(newProj.floorsCount || 1) });
          setNewProj({ projectName: '', customerName: '', customerPhone: '', siteLocation: '', builtUpAreaSqFt: '1500', floorsCount: '2' });
          setModalOpen(null); setMsg('Project & BOQ created'); load();
        }} className="space-y-3">
          <input required placeholder="Project Title" value={newProj.projectName} onChange={(e) => setNewProj({ ...newProj, projectName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Client Name" value={newProj.customerName} onChange={(e) => setNewProj({ ...newProj, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone" value={newProj.customerPhone} onChange={(e) => setNewProj({ ...newProj, customerPhone: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Built-up SqFt" value={newProj.builtUpAreaSqFt} onChange={(e) => setNewProj({ ...newProj, builtUpAreaSqFt: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Floors" value={newProj.floorsCount} onChange={(e) => setNewProj({ ...newProj, floorsCount: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Site Location" value={newProj.siteLocation} onChange={(e) => setNewProj({ ...newProj, siteLocation: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Create Project</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'rates'} onClose={() => setModalOpen(null)} title="Add Material Benchmark Rate">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createMaterialRate({ ...newRate, marketRate: Number(newRate.marketRate || 0), ourRate: Number(newRate.ourRate || newRate.marketRate || 0) });
          setNewRate({ materialName: '', category: 'CEMENT', unit: 'Bag', marketRate: '', ourRate: '' });
          setModalOpen(null); setMsg('Material rate saved'); load();
        }} className="space-y-3">
          <input required placeholder="Material Name" value={newRate.materialName} onChange={(e) => setNewRate({ ...newRate, materialName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <select value={newRate.category} onChange={(e) => setNewRate({ ...newRate, category: e.target.value })} className={inputCls}>
              {['CEMENT', 'STEEL', 'SAND', 'GITTI', 'BRICK', 'PLUMBING', 'ELECTRICAL', 'FINISHING'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input placeholder="Unit" value={newRate.unit} onChange={(e) => setNewRate({ ...newRate, unit: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Market Rate ₹" value={newRate.marketRate} onChange={(e) => setNewRate({ ...newRate, marketRate: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Our Rate ₹" value={newRate.ourRate} onChange={(e) => setNewRate({ ...newRate, ourRate: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Rate</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'visits'} onClose={() => setModalOpen(null)} title="Schedule Engineer Site Visit">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createSiteVisit(newVisit);
          setNewVisit({ customerName: '', customerPhone: '', siteLocation: '', preferredDate: '', assignedEngineer: '' });
          setModalOpen(null); setMsg('Site visit scheduled'); load();
        }} className="space-y-3">
          <input required placeholder="Client Name" value={newVisit.customerName} onChange={(e) => setNewVisit({ ...newVisit, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone" value={newVisit.customerPhone} onChange={(e) => setNewVisit({ ...newVisit, customerPhone: e.target.value })} className={inputCls} />
          <input required placeholder="Site Address" value={newVisit.siteLocation} onChange={(e) => setNewVisit({ ...newVisit, siteLocation: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required type="date" value={newVisit.preferredDate} onChange={(e) => setNewVisit({ ...newVisit, preferredDate: e.target.value })} className={inputCls} />
            <input placeholder="Assigned Engineer" value={newVisit.assignedEngineer} onChange={(e) => setNewVisit({ ...newVisit, assignedEngineer: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Visit</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'contractors'} onClose={() => setModalOpen(null)} title="Add Labour Contractor">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createContractor({ ...newContractor, baseRate: Number(newContractor.baseRate || 0) });
          setNewContractor({ name: '', phone: '', trade: 'MASON', baseRate: '240' });
          setModalOpen(null); setMsg('Contractor added'); load();
        }} className="space-y-3">
          <input required placeholder="Contractor Name" value={newContractor.name} onChange={(e) => setNewContractor({ ...newContractor, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input placeholder="Phone" value={newContractor.phone} onChange={(e) => setNewContractor({ ...newContractor, phone: e.target.value })} className={inputCls} />
            <select value={newContractor.trade} onChange={(e) => setNewContractor({ ...newContractor, trade: e.target.value })} className={inputCls}>
              {['MASON', 'ELECTRICAL', 'PLUMBING', 'TILE', 'PAINTING', 'CARPENTER'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <input type="number" placeholder="Base Rate ₹" value={newContractor.baseRate} onChange={(e) => setNewContractor({ ...newContractor, baseRate: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Contractor</button>
        </form>
      </ModernModal>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. PHOTOGRAPHY & VIDEOGRAPHY ADMIN PANEL
// ═════════════════════════════════════════════════════════════════════════════

export type VideographySubTab = 'bookings' | 'packages' | 'equipment';

export function AdminVideographyPanel({
  setMsg,
  initialSubTab = 'bookings',
}: {
  setMsg: (m: string) => void;
  initialSubTab?: VideographySubTab;
}) {
  const [sub, setSub] = useState<VideographySubTab>(initialSubTab);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState<null | VideographySubTab>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);

  const [newBooking, setNewBooking] = useState({ customerName: '', customerPhone: '', packageName: '', primaryEventDate: '', venue: '', totalAmount: '45000', advancePaid: '15000' });
  const [newPkg, setNewPkg] = useState({ name: '', basePrice: '35000', discount: '5000', teamSize: '2 Photo + 1 Drone', albumDetails: '40 Sheet Canvera Luxury Album', imageUrl: '', deliverables: [] as string[], description: '' });
  const [newEq, setNewEq] = useState({ name: '', equipmentType: 'CAMERA', serialNumber: '' });

  useEffect(() => { setSub(initialSubTab); }, [initialSubTab]);

  async function load() {
    try {
      const [p, b, eq] = await Promise.all([
        verticalsOpsService.getPhotographyPackages({ search }),
        verticalsOpsService.getPhotographyBookings({ search }),
        verticalsOpsService.getCameraEquipment({ search }),
      ]);
      setPackages(p.data || []);
      setBookings(b.data || []);
      setEquipment(eq.data || []);
    } catch (e: any) {
      setMsg(e?.message || 'Unable to load videography data');
    }
  }

  useEffect(() => { load(); }, [search]);

  return (
    <div className="space-y-4">
      <PanelToolbar
        title="Photography, Drone & 4K Videography Studio"
        subtitle="Multi-function shoots, deliverables pipeline, wedding packages & studio camera gear"
        icon={Camera}
        search={search}
        onSearchChange={setSearch}
        actionLabel={sub === 'bookings' ? 'New Shoot Booking' : sub === 'packages' ? 'Add Shoot Package' : 'Add Camera Gear'}
        onAction={() => setModalOpen(sub)}
      />

      <div className="flex flex-wrap gap-1.5">
        {(['bookings', 'packages', 'equipment'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSub(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              sub === t ? 'bg-[#09090B] text-white border-0' : 'border border-[#E6E0D5] bg-white text-[#09090B]'
            }`}
          >
            {t === 'bookings' ? `Bookings (${bookings.length})` : t === 'packages' ? `Packages (${packages.length})` : `Camera Gear (${equipment.length})`}
          </button>
        ))}
      </div>

      {sub === 'bookings' && (
        <ModernDataList
          title="Shoot Bookings & Post-Production Pipeline"
          rows={bookings}
          getRowId={(b) => b.id}
          searchKeys={(b) => `${b.bookingNumber || ''} ${b.customerName || ''} ${b.primaryEventDate || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('bookings')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> New Shoot Booking
            </button>
          }
          columns={[
            {
              key: 'booking',
              label: 'Client & Event Date',
              render: (b) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{b.bookingNumber} • {b.customerName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{b.primaryEventDate} • {b.venue || 'Venue'}</p>
                </div>
              ),
            },
            {
              key: 'finance',
              label: 'Total / Profit',
              render: (b) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(b.totalAmount).toLocaleString('en-IN')} <span className="text-[11px] font-normal text-emerald-700">(Profit ₹{parseSafeNumber(b.netProfit).toLocaleString('en-IN')})</span></span>,
            },
            {
              key: 'status',
              label: 'Delivery Status',
              render: (b) => (
                <select value={b.deliveryStatus} onChange={async (e) => { await verticalsOpsService.updatePhotographyBooking(b.id, { deliveryStatus: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['BOOKED', 'SHOT_COMPLETE', 'EDITING', 'REVIEW', 'DELIVERED'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (b) => (
                <button type="button" onClick={() => { verticalsOpsService.deletePhotographyBooking(b.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'packages' && (
        <ModernDataList
          title="Cinema & Wedding Shoot Packages"
          rows={packages}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.name || ''} ${p.tier || ''} ${p.teamSize || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('packages')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Package
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Package & Crew',
              render: (p) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{p.name} ({p.tier})</p>
                  <p className="text-[11px] text-zinc-500 m-0">{p.teamSize}</p>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Package Rate',
              render: (p) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(p.finalPrice).toLocaleString('en-IN')}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ACTIVE</span>,
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <button type="button" onClick={() => { verticalsOpsService.deletePhotographyPackage(p.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'equipment' && (
        <ModernDataList
          title="Camera, Lens & Drone Inventory"
          rows={equipment}
          getRowId={(eq) => eq.id}
          searchKeys={(eq) => `${eq.name || ''} ${eq.equipmentType || ''} ${eq.serialNumber || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('equipment')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Gear
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Gear & Type',
              render: (eq) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{eq.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{eq.equipmentType} {eq.serialNumber ? `• SN: ${eq.serialNumber}` : ''}</p>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (eq) => (
                <select value={eq.availabilityStatus} onChange={async (e) => { await verticalsOpsService.updateCameraEquipment(eq.id, { availabilityStatus: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['AVAILABLE', 'ISSUED', 'MAINTENANCE'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (eq) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteCameraEquipment(eq.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      <ModernModal open={modalOpen === 'bookings'} onClose={() => setModalOpen(null)} title="Quick Shoot Booking">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createPhotographyBooking({ ...newBooking, totalAmount: Number(newBooking.totalAmount || 0), advancePaid: Number(newBooking.advancePaid || 0) });
          setNewBooking({ customerName: '', customerPhone: '', packageName: '', primaryEventDate: '', venue: '', totalAmount: '45000', advancePaid: '15000' });
          setModalOpen(null); setMsg('Shoot booking confirmed'); load();
        }} className="space-y-3">
          <input required placeholder="Client / Bride-Groom Name" value={newBooking.customerName} onChange={(e) => setNewBooking({ ...newBooking, customerName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Phone" value={newBooking.customerPhone} onChange={(e) => setNewBooking({ ...newBooking, customerPhone: e.target.value })} className={inputCls} />
            <input required type="date" value={newBooking.primaryEventDate} onChange={(e) => setNewBooking({ ...newBooking, primaryEventDate: e.target.value })} className={inputCls} />
            <input placeholder="Package" value={newBooking.packageName} onChange={(e) => setNewBooking({ ...newBooking, packageName: e.target.value })} className={inputCls} />
            <input placeholder="Venue" value={newBooking.venue} onChange={(e) => setNewBooking({ ...newBooking, venue: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Total ₹" value={newBooking.totalAmount} onChange={(e) => setNewBooking({ ...newBooking, totalAmount: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Advance ₹" value={newBooking.advancePaid} onChange={(e) => setNewBooking({ ...newBooking, advancePaid: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Booking</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'packages'} onClose={() => setModalOpen(null)} title="Create Wedding / Film Package">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createPhotographyPackage({ ...newPkg, basePrice: Number(newPkg.basePrice || 0), discount: Number(newPkg.discount || 0) });
          setNewPkg({ name: '', basePrice: '35000', discount: '5000', teamSize: '2 Photo + 1 Drone', albumDetails: '40 Sheet Canvera Luxury Album', imageUrl: '', deliverables: [], description: '' });
          setModalOpen(null); setMsg('Package added'); load();
        }} className="space-y-3">
          <input required placeholder="Package Name" value={newPkg.name} onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required type="number" placeholder="Price ₹" value={newPkg.basePrice} onChange={(e) => setNewPkg({ ...newPkg, basePrice: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Discount ₹" value={newPkg.discount} onChange={(e) => setNewPkg({ ...newPkg, discount: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Team Size & Cameras" value={newPkg.teamSize} onChange={(e) => setNewPkg({ ...newPkg, teamSize: e.target.value })} className={inputCls} />
          <input placeholder="Album & Video Specs" value={newPkg.albumDetails} onChange={(e) => setNewPkg({ ...newPkg, albumDetails: e.target.value })} className={inputCls} />
          <CloudinaryImagePicker
            label="Package Showcase Photo (Cloudinary)"
            folder="videography-packages"
            value={newPkg.imageUrl}
            onChange={(url) => setNewPkg({ ...newPkg, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Included Deliverables & Features"
            values={newPkg.deliverables}
            onChange={(next) => setNewPkg({ ...newPkg, deliverables: next })}
            suggestions={['4K Full Wedding Film', '3-Min Drone Teaser', '5 Instagram Reels', 'Canvera Velvet Album']}
          />
          <textarea rows={2} placeholder="What events are covered..." value={newPkg.description} onChange={(e) => setNewPkg({ ...newPkg, description: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Package</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'equipment'} onClose={() => setModalOpen(null)} title="Add Studio Gear">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createCameraEquipment(newEq);
          setNewEq({ name: '', equipmentType: 'CAMERA', serialNumber: '' });
          setModalOpen(null); setMsg('Gear added'); load();
        }} className="space-y-3">
          <input required placeholder="Gear Name" value={newEq.name} onChange={(e) => setNewEq({ ...newEq, name: e.target.value })} className={inputCls} />
          <select value={newEq.equipmentType} onChange={(e) => setNewEq({ ...newEq, equipmentType: e.target.value })} className={inputCls}>
            {['CAMERA', 'LENS', 'DRONE', 'GIMBAL', 'LIGHT', 'MIC', 'TRIPOD'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input placeholder="Serial Number" value={newEq.serialNumber} onChange={(e) => setNewEq({ ...newEq, serialNumber: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Equipment</button>
        </form>
      </ModernModal>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. CAR BOOKING & VEHICLE FLEET ADMIN PANEL
// ═════════════════════════════════════════════════════════════════════════════

export type CarBookingSubTab = 'vehicles' | 'bookings' | 'categories';

export function AdminCarBookingPanel({
  setMsg,
  initialSubTab = 'bookings',
}: {
  setMsg: (m: string) => void;
  initialSubTab?: CarBookingSubTab;
}) {
  const [sub, setSub] = useState<CarBookingSubTab>(initialSubTab);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState<null | CarBookingSubTab>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);

  const [newVehicle, setNewVehicle] = useState({ vehicleName: '', vehicleNumber: '', driverName: '', seatingCapacity: '7', ratePerEvent: '6500', ratePerDay: '5000', categoryId: '', imageUrl: '', features: [] as string[], decorationIncluded: true });
  const [newCat, setNewCat] = useState({ name: '', usageType: 'DULHA_LUXURY', baseEventRate: '8500' });
  const [newBooking, setNewBooking] = useState({ customerName: '', customerPhone: '', eventDate: '', pickupLocation: '', dropLocation: '', vehicleIds: [] as string[], totalAmount: '12500', advancePaid: '5000' });

  useEffect(() => { setSub(initialSubTab); }, [initialSubTab]);

  async function load() {
    try {
      const [c, v, b] = await Promise.all([
        verticalsOpsService.getVehicleCategories(),
        verticalsOpsService.getVehicles({ search }),
        verticalsOpsService.getVehicleBookings({ search }),
      ]);
      setCategories(c.data || []);
      setVehicles(v.data || []);
      setBookings(b.data || []);
    } catch (e: any) {
      setMsg(e?.message || 'Unable to load fleet data');
    }
  }

  useEffect(() => { load(); }, [search]);

  return (
    <div className="space-y-4">
      <PanelToolbar
        title="Car Booking, Dulha Luxury & Baraat Fleet"
        subtitle="Multi-vehicle wedding convoys, conflict prevention & driver expense profit ledger"
        icon={Car}
        search={search}
        onSearchChange={setSearch}
        actionLabel={sub === 'bookings' ? 'Book Fleet Convoy' : sub === 'vehicles' ? 'Add Fleet Vehicle' : 'Add Category'}
        onAction={() => setModalOpen(sub)}
      />

      <div className="flex flex-wrap gap-1.5">
        {(['bookings', 'vehicles', 'categories'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSub(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              sub === t ? 'bg-[#09090B] text-white border-0' : 'border border-[#E6E0D5] bg-white text-[#09090B]'
            }`}
          >
            {t === 'bookings' ? `Bookings (${bookings.length})` : t === 'vehicles' ? `Vehicles (${vehicles.length})` : `Categories (${categories.length})`}
          </button>
        ))}
      </div>

      {sub === 'bookings' && (
        <ModernDataList
          title="Car Convoy & Wedding Fleet Bookings"
          rows={bookings}
          getRowId={(b) => b.id}
          searchKeys={(b) => `${b.bookingNumber || ''} ${b.customerName || ''} ${b.pickupLocation || ''} ${b.dropLocation || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('bookings')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Book Fleet Convoy
            </button>
          }
          columns={[
            {
              key: 'booking',
              label: 'Client & Route',
              render: (b) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{b.bookingNumber} • {b.customerName} ({b.eventDate})</p>
                  <p className="text-[11px] text-zinc-500 m-0">{b.pickupLocation} → {b.dropLocation}</p>
                </div>
              ),
            },
            {
              key: 'amount',
              label: 'Total / Profit',
              render: (b) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(b.totalAmount).toLocaleString('en-IN')} <span className="text-[11px] font-normal text-emerald-700">(Net ₹{parseSafeNumber(b.netProfit).toLocaleString('en-IN')})</span></span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (b) => (
                <select value={b.status} onChange={async (e) => { await verticalsOpsService.updateVehicleBooking(b.id, { status: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['ENQUIRY', 'QUOTED', 'CONFIRMED', 'ON_TRIP', 'COMPLETED', 'CANCELLED'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (b) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteVehicleBooking(b.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'vehicles' && (
        <ModernDataList
          title="Fleet Vehicles Master Registry"
          rows={vehicles}
          getRowId={(v) => v.id}
          searchKeys={(v) => `${v.vehicleName || ''} ${v.vehicleNumber || ''} ${v.driverName || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('vehicles')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Fleet Vehicle
            </button>
          }
          columns={[
            {
              key: 'veh',
              label: 'Vehicle & Driver',
              render: (v) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{v.vehicleName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{v.vehicleNumber} • Driver: {v.driverName || 'Assigned'}</p>
                </div>
              ),
            },
            {
              key: 'rate',
              label: 'Event Rate',
              render: (v) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(v.ratePerEvent).toLocaleString('en-IN')}/evt</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (v) => (
                <select value={v.status} onChange={async (e) => { await verticalsOpsService.updateVehicle(v.id, { status: e.target.value }); load(); }} className={`${inputCls} w-auto py-1 text-[11px] font-bold`}>
                  {['AVAILABLE', 'BOOKED', 'ON_TRIP', 'MAINTENANCE'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (v) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteVehicle(v.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      {sub === 'categories' && (
        <ModernDataList
          title="Vehicle Fleet Categories"
          rows={categories}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name || ''} ${c.usageType || ''}`}
          headerRight={
            <button type="button" onClick={() => setModalOpen('categories')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Add Category
            </button>
          }
          columns={[
            {
              key: 'cat',
              label: 'Category Name & Type',
              render: (c) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{c.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{c.usageType}</p>
                </div>
              ),
            },
            {
              key: 'rate',
              label: 'Base Event Rate',
              render: (c) => <span className="mono-num font-bold text-[#09090B]">₹{parseSafeNumber(c.baseEventRate).toLocaleString('en-IN')}/evt</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">ACTIVE</span>,
            },
            {
              key: 'manage',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <button type="button" onClick={() => { verticalsOpsService.deleteVehicleCategory(c.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
              ),
            },
          ]}
        />
      )}

      <ModernModal open={modalOpen === 'bookings'} onClose={() => setModalOpen(null)} title="Book Multi-Vehicle Convoy">
        <form onSubmit={async (e) => {
          e.preventDefault();
          try {
            await verticalsOpsService.createVehicleBooking({ ...newBooking, bookingSource: 'OFFICE_DESK', totalAmount: Number(newBooking.totalAmount || 0), advancePaid: Number(newBooking.advancePaid || 0) });
            setNewBooking({ customerName: '', customerPhone: '', eventDate: '', pickupLocation: '', dropLocation: '', vehicleIds: [], totalAmount: '12500', advancePaid: '5000' });
            setModalOpen(null); setMsg('Fleet booking saved'); load();
          } catch (err: any) { setMsg(err?.message || 'Double-booking conflict'); }
        }} className="space-y-3">
          <input required placeholder="Customer Name" value={newBooking.customerName} onChange={(e) => setNewBooking({ ...newBooking, customerName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Phone" value={newBooking.customerPhone} onChange={(e) => setNewBooking({ ...newBooking, customerPhone: e.target.value })} className={inputCls} />
            <input required type="date" value={newBooking.eventDate} onChange={(e) => setNewBooking({ ...newBooking, eventDate: e.target.value })} className={inputCls} />
            <input required placeholder="Pickup" value={newBooking.pickupLocation} onChange={(e) => setNewBooking({ ...newBooking, pickupLocation: e.target.value })} className={inputCls} />
            <input required placeholder="Drop Venue" value={newBooking.dropLocation} onChange={(e) => setNewBooking({ ...newBooking, dropLocation: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Total ₹" value={newBooking.totalAmount} onChange={(e) => setNewBooking({ ...newBooking, totalAmount: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Advance ₹" value={newBooking.advancePaid} onChange={(e) => setNewBooking({ ...newBooking, advancePaid: e.target.value })} className={inputCls} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vehicles.map((v) => {
              const picked = newBooking.vehicleIds.includes(v.id);
              return (
                <button key={v.id} type="button" onClick={() => setNewBooking({ ...newBooking, vehicleIds: picked ? newBooking.vehicleIds.filter((x) => x !== v.id) : [...newBooking.vehicleIds, v.id] })} className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${picked ? 'bg-[#09090B] text-white border-[#09090B]' : 'bg-[#FAF8F5] text-[#09090B] border-[#D4CFC5]'}`}>
                  {v.vehicleNumber}
                </button>
              );
            })}
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Confirm Convoy Booking</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'vehicles'} onClose={() => setModalOpen(null)} title="Add Fleet Vehicle">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createVehicle({ ...newVehicle, seatingCapacity: Number(newVehicle.seatingCapacity || 5), ratePerEvent: Number(newVehicle.ratePerEvent || 0), ratePerDay: Number(newVehicle.ratePerDay || 0) });
          setNewVehicle({ vehicleName: '', vehicleNumber: '', driverName: '', seatingCapacity: '7', ratePerEvent: '6500', ratePerDay: '5000', categoryId: '', imageUrl: '', features: [], decorationIncluded: true });
          setModalOpen(null); setMsg('Vehicle added'); load();
        }} className="space-y-3">
          <select value={newVehicle.categoryId} onChange={(e) => setNewVehicle({ ...newVehicle, categoryId: e.target.value })} className={inputCls}>
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="Vehicle Name" value={newVehicle.vehicleName} onChange={(e) => setNewVehicle({ ...newVehicle, vehicleName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Reg No (UP65...)" value={newVehicle.vehicleNumber} onChange={(e) => setNewVehicle({ ...newVehicle, vehicleNumber: e.target.value })} className={inputCls} />
            <input placeholder="Driver Name" value={newVehicle.driverName} onChange={(e) => setNewVehicle({ ...newVehicle, driverName: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Rate / Event ₹" value={newVehicle.ratePerEvent} onChange={(e) => setNewVehicle({ ...newVehicle, ratePerEvent: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Seating Capacity" value={newVehicle.seatingCapacity} onChange={(e) => setNewVehicle({ ...newVehicle, seatingCapacity: e.target.value })} className={inputCls} />
          </div>
          <CloudinaryImagePicker
            label="Car / Fleet Photo (Cloudinary)"
            folder="car-fleet"
            value={newVehicle.imageUrl}
            onChange={(url) => setNewVehicle({ ...newVehicle, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Vehicle Amenities & Features"
            values={newVehicle.features}
            onChange={(next) => setNewVehicle({ ...newVehicle, features: next })}
            suggestions={['Dual-Zone Climate AC', 'Floral Dulha Ribbon Decor', 'Uniformed Chauffeur', 'Bluetooth Music System']}
          />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Vehicle</button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'categories'} onClose={() => setModalOpen(null)} title="Add Vehicle Category">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createVehicleCategory({ ...newCat, baseEventRate: Number(newCat.baseEventRate || 0) });
          setNewCat({ name: '', usageType: 'DULHA_LUXURY', baseEventRate: '8500' });
          setModalOpen(null); setMsg('Category created'); load();
        }} className="space-y-3">
          <input required placeholder="Category Name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} className={inputCls} />
          <select value={newCat.usageType} onChange={(e) => setNewCat({ ...newCat, usageType: e.target.value })} className={inputCls}>
            {['DULHA_LUXURY', 'DULHAN_CAR', 'BARAAT_SUV', 'BARAAT_BUS', 'LOADING_PICKUP'].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <input type="number" placeholder="Base Rate ₹" value={newCat.baseEventRate} onChange={(e) => setNewCat({ ...newCat, baseEventRate: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}>Save Category</button>
        </form>
      </ModernModal>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. UNIFIED CROSS-VERTICAL ACCOUNTS, EXPENSES & P&L REPORT PANEL
// ═════════════════════════════════════════════════════════════════════════════

export function AdminAccountsPnlPanel({ setMsg }: { setMsg: (m: string) => void }) {
  const [pnl, setPnl] = useState<any>({ verticals: [], totals: {} });
  const [expenses, setExpenses] = useState<any[]>([]);
  const [filterVert, setFilterVert] = useState('');
  const [search, setSearch] = useState('');
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [newExp, setNewExp] = useState({ vertical: 'PARLOUR', title: '', amount: '', paidTo: '', category: 'operational' });

  async function load() {
    try {
      const [pnlRes, expRes] = await Promise.all([
        verticalsOpsService.getCrossVerticalPnl(),
        verticalsOpsService.getVerticalExpenses({ vertical: filterVert, search }),
      ]);
      setPnl(pnlRes.data || { verticals: [], totals: {} });
      setExpenses(expRes.data || []);
    } catch (e: any) {
      setMsg(e?.message || 'Unable to load P&L ledger');
    }
  }

  useEffect(() => { load(); }, [filterVert, search]);

  return (
    <div className="space-y-4">
      <PanelToolbar
        title="Cross-Vertical Accounts, Expenses & Profit/Loss"
        subtitle="Real-time consolidated revenue, collection, expenses & net profit across all 9 businesses"
        icon={TrendingUp}
        search={search}
        onSearchChange={setSearch}
        actionLabel="Record Expense"
        onAction={() => setExpModalOpen(true)}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Business Revenue', value: `₹${Number(pnl.totals?.totalRevenue || 0).toLocaleString('en-IN')}` },
          { label: 'Collected Payments', value: `₹${Number(pnl.totals?.totalCollected || 0).toLocaleString('en-IN')}` },
          { label: 'Total Expenses', value: `₹${Number(pnl.totals?.totalExpenses || 0).toLocaleString('en-IN')}` },
          { label: 'Net Operating Profit', value: `₹${Number(pnl.totals?.totalNetProfit || 0).toLocaleString('en-IN')}` },
        ].map((k) => (
          <div key={k.label} className={cardCls}>
            <span className="text-[11px] font-bold uppercase text-zinc-500">{k.label}</span>
            <p className="mono-num mt-1 text-xl font-black text-[#09090B] m-0">{k.value}</p>
          </div>
        ))}
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <h3 className="text-sm font-black text-[#09090B] mb-3 m-0">9-Vertical P&amp;L Breakdown</h3>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E6E0D5] text-left text-zinc-500">
              <th className="py-2.5 pr-3">Business Vertical</th>
              <th className="py-2.5 px-3">Orders / Bookings</th>
              <th className="py-2.5 px-3">Total Revenue</th>
              <th className="py-2.5 px-3">Expenses</th>
              <th className="py-2.5 pl-3">Net Profit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {(pnl.verticals || []).map((v: any) => (
              <tr key={v.vertical}>
                <td className="py-2.5 pr-3 font-extrabold text-[#09090B]">{v.label}</td>
                <td className="py-2.5 px-3">{v.bookingsOrOrders}</td>
                <td className="py-2.5 px-3 mono-num">₹{Number(v.revenue).toLocaleString('en-IN')}</td>
                <td className="py-2.5 px-3 mono-num text-rose-600">₹{Number(v.expenses).toLocaleString('en-IN')}</td>
                <td className={`py-2.5 pl-3 mono-num font-black ${v.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  ₹{Number(v.netProfit).toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModernDataList
        title="Cross-Vertical Expense Ledger"
        subtitle="Track operational payouts, vendor bills & staff reimbursements"
        rows={expenses}
        getRowId={(ex) => ex.id}
        searchKeys={(ex) => `${ex.vertical || ''} ${ex.title || ''} ${ex.paidTo || ''}`}
        headerRight={
          <div className="flex items-center gap-2">
            <select value={filterVert} onChange={(e) => setFilterVert(e.target.value)} className={`${inputCls} w-auto`}>
              <option value="">All Verticals</option>
              {['PARLOUR', 'EVENT', 'RENT', 'SOFTWARE', 'ELECTRONICS', 'CONSTRUCTION', 'VIDEOGRAPHY', 'CAR_BOOKING'].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <button type="button" onClick={() => setExpModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
              <Plus size={14} /> Record Expense
            </button>
          </div>
        }
        columns={[
          {
            key: 'title',
            label: 'Expense & Vendor',
            render: (ex) => (
              <div>
                <p className="font-bold text-[#09090B] m-0">{ex.title}</p>
                <p className="text-[11px] text-zinc-500 m-0">Paid to: {ex.paidTo || 'Vendor'} • {ex.vertical}</p>
              </div>
            ),
          },
          {
            key: 'amt',
            label: 'Amount',
            render: (ex) => <span className="mono-num font-bold text-rose-600">₹{parseSafeNumber(ex.amount).toLocaleString('en-IN')}</span>,
          },
          {
            key: 'status',
            label: 'Status',
            render: () => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">RECORDED</span>,
          },
          {
            key: 'manage',
            label: 'Manage',
            align: 'right',
            render: (ex) => (
              <button type="button" onClick={() => { verticalsOpsService.deleteVerticalExpense(ex.id).then(load); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
            ),
          },
        ]}
      />

      <ModernModal open={expModalOpen} onClose={() => setExpModalOpen(false)} title="Record Vertical Expense">
        <form onSubmit={async (e) => {
          e.preventDefault();
          await verticalsOpsService.createVerticalExpense({ ...newExp, amount: Number(newExp.amount) });
          setNewExp({ ...newExp, title: '', amount: '', paidTo: '' });
          setExpModalOpen(false);
          setMsg('Expense recorded & P&L refreshed');
          load();
        }} className="space-y-3">
          <select value={newExp.vertical} onChange={(e) => setNewExp({ ...newExp, vertical: e.target.value })} className={inputCls}>
            {['PARLOUR', 'EVENT', 'PLOTTING', 'RENT', 'SOFTWARE', 'ELECTRONICS', 'CONSTRUCTION', 'VIDEOGRAPHY', 'CAR_BOOKING', 'GENERAL'].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <input required placeholder="Expense Title" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required type="number" placeholder="Amount ₹" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} className={inputCls} />
            <input placeholder="Paid To" value={newExp.paidTo} onChange={(e) => setNewExp({ ...newExp, paidTo: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className={`${btnDarkCls} w-full justify-center py-2.5`}><IndianRupee size={14} /> Save Expense</button>
        </form>
      </ModernModal>
    </div>
  );
}
