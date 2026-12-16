'use client';

import React, { useMemo, useState } from 'react';
import { Receipt, Trash2, Plus, Package, AlertTriangle, CheckCircle2, Mail, Users, RefreshCw, Edit3 } from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export function AdminProductsPosPanel({
  products,
  customers,
  staffList = [],
  onRefresh,
  setMsg,
}: {
  products: any[];
  customers: any[];
  staffList?: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState<any>(null);
  const [restockQty, setRestockQty] = useState('10');

  const [prodForm, setProdForm] = useState({ id: '', name: '', brand: '', category: 'Beauty Products', costPrice: '', sellingPrice: '', stockQuantity: '15', minStockAlert: '5' });
  const [saleForm, setSaleForm] = useState({ customerId: '', customerName: '', customerPhone: '', staffId: '', paymentMethod: 'UPI', paidAmount: '' });
  const [cartItems, setCartItems] = useState<Array<{ productId: string; qty: number }>>([]);
  const [cartProductId, setCartProductId] = useState('');
  const [cartQty, setCartQty] = useState('1');

  const cartLines = cartItems.map((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? { ...line, product, total: Number(product.sellingPrice || 0) * line.qty } : null;
  }).filter(Boolean) as Array<{ productId: string; qty: number; product: any; total: number }>;
  const saleTotal = cartLines.reduce((sum, line) => sum + line.total, 0);

  const stockStats = useMemo(() => {
    const totalSkus = products.length;
    const totalUnits = products.reduce((s, p) => s + Number(p.stockQuantity || 0), 0);
    const lowStock = products.filter((p) => Number(p.stockQuantity || 0) <= Number(p.minStockAlert || 5)).length;
    const valuation = products.reduce((s, p) => s + Number(p.sellingPrice || 0) * Number(p.stockQuantity || 0), 0);
    return { totalSkus, totalUnits, lowStock, valuation };
  }, [products]);

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: prodForm.name,
      brand: prodForm.brand,
      category: prodForm.category,
      costPrice: Number(prodForm.costPrice || 0),
      sellingPrice: Number(prodForm.sellingPrice || 0),
      stockQuantity: Number(prodForm.stockQuantity || 10),
      minStockAlert: Number(prodForm.minStockAlert || 5),
    };
    if (prodForm.id) {
      await adminService.updateProduct(prodForm.id, payload);
      setMsg(`${prodForm.name} updated.`);
    } else {
      await adminService.createProduct(payload);
      setMsg('Product added to Stock Inventory!');
    }
    setProdForm({ id: '', name: '', brand: '', category: 'Beauty Products', costPrice: '', sellingPrice: '', stockQuantity: '15', minStockAlert: '5' });
    setAddModalOpen(false);
    onRefresh();
  }

  async function handleSellProduct(e: React.FormEvent) {
    e.preventDefault();
    if (cartLines.length === 0) {
      setMsg('Add at least one product to the POS cart.');
      return;
    }
    const selectedCustomer = customers.find((c) => c.id === saleForm.customerId);
    const paidAmount = saleForm.paidAmount === '' ? saleTotal : Number(saleForm.paidAmount);
    await adminService.createBill({
      billType: 'PRODUCT',
      customerId: saleForm.customerId || undefined,
      staffId: saleForm.staffId || undefined,
      customerName: selectedCustomer?.name || saleForm.customerName || 'Walk-in Client',
      customerPhone: selectedCustomer?.phone || saleForm.customerPhone || '',
      paymentMethod: saleForm.paymentMethod,
      subtotal: saleTotal,
      grandTotal: saleTotal,
      paidAmount,
      items: cartLines.map((line) => ({
        itemType: 'product',
        itemId: line.product.id,
        name: line.product.name,
        quantity: line.qty,
        unitPrice: Number(line.product.sellingPrice || 0),
        totalPrice: line.total,
      })),
    });
    setSaleForm({ customerId: '', customerName: '', customerPhone: '', staffId: '', paymentMethod: 'UPI', paidAmount: '' });
    setCartItems([]);
    setCartProductId('');
    setCartQty('1');
    setSellModalOpen(false);
    setMsg(`POS Bill generated: ₹${saleTotal.toLocaleString('en-IN')} (${cartLines.length} products)`);
    onRefresh();
  }

  async function handleRestockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!restockTarget) return;
    const added = Math.max(1, Number(restockQty || 0));
    const nextQty = Number(restockTarget.stockQuantity || 0) + added;
    await adminService.updateProduct(restockTarget.id, { stockQuantity: nextQty });
    setMsg(`Restocked ${restockTarget.name}: +${added} (New Stock: ${nextQty})`);
    setRestockTarget(null);
    setRestockQty('10');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {/* Stock Management KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Stock SKUs', value: stockStats.totalSkus, color: 'text-[#09090B]', bg: 'bg-[#F4F4F5]', icon: Package },
          { label: 'Units Available', value: stockStats.totalUnits, color: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2 },
          { label: 'Low Stock Alerts', value: stockStats.lowStock, color: 'text-rose-700', bg: 'bg-rose-50', icon: AlertTriangle },
          { label: 'Inventory Valuation', value: `₹${stockStats.valuation.toLocaleString('en-IN')}`, color: 'text-[#09090B]', bg: 'bg-[#FAFAFA]', icon: Receipt },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="kashi-card flex items-center gap-3 p-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase text-[#6B7280] truncate">{stat.label}</p>
                <p className={`mono-num text-lg font-extrabold ${stat.color}`}>{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Superfast Indexed Stock & Products Table */}
      <ModernDataList
        title="Stock & Beauty Product Inventory"
        subtitle="Real-time SKU stock levels, restocking, pricing & POS product billing"
        rows={products}
        getRowId={(p) => p.id}
        searchKeys={(p) => `${p.name} ${p.sku || ''} ${p.brand || ''} ${p.category || ''}`}
        searchPlaceholder="Search product, SKU, brand..."
        filterOptions={[
          { value: 'IN_STOCK', label: 'In Stock' },
          { value: 'LOW', label: 'Low Stock' },
          { value: 'OUT', label: 'Out of Stock' },
        ]}
        getFilterValue={(p) => {
          const q = Number(p.stockQuantity || 0);
          const min = Number(p.minStockAlert || 5);
          if (q <= 0) return 'OUT';
          if (q <= min) return 'LOW';
          return 'IN_STOCK';
        }}
        headerRight={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSellModalOpen(true)}
              className="kashi-btn-gold inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer"
            >
              <Receipt className="h-3.5 w-3.5" /> Sell Product (POS)
            </button>
            <button
              type="button"
                onClick={() => { setProdForm({ id: '', name: '', brand: '', category: 'Beauty Products', costPrice: '', sellingPrice: '', stockQuantity: '15', minStockAlert: '5' }); setAddModalOpen(true); }}
              className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add SKU
            </button>
          </div>
        }
        columns={[
          {
            key: 'name',
            label: 'Product & Brand',
            sortValue: (p) => p.name,
            render: (p) => (
              <div>
                <p className="font-bold text-[#1F2937]">{p.name}</p>
                <p className="text-[11px] text-[#6B7280]">{p.sku || 'SKU'} • {p.brand || 'Kashi Pro'} • {p.category}</p>
              </div>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (p) => (
              <select
                aria-label={`Change status for ${p.name}`}
                value={p.status || 'active'}
                onChange={async (e) => {
                  const status = e.target.value;
                  try {
                    await adminService.updateProduct(p.id, { status });
                    setMsg(`${p.name} marked ${status}.`);
                    onRefresh();
                  } catch (error) {
                    setMsg(error instanceof Error ? error.message : `Could not update ${p.name} status.`);
                  }
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            ),
          },
          {
            key: 'stock',
            label: 'Stock Level',
            align: 'center',
            sortValue: (p) => Number(p.stockQuantity || 0),
            render: (p) => {
              const q = Number(p.stockQuantity || 0);
              const low = q <= Number(p.minStockAlert || 5);
              return (
                <span className={`mono-num inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  q <= 0 ? 'bg-rose-100 text-rose-800' : low ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {q} units {low ? (q <= 0 ? '• Out' : '• Low') : ''}
                </span>
              );
            },
          },
          {
            key: 'price',
            label: 'Selling Price',
            align: 'right',
            sortValue: (p) => Number(p.sellingPrice || 0),
            render: (p) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(p.sellingPrice).toLocaleString('en-IN')}</span>,
          },
          {
            key: 'actions',
            label: 'Stock Actions',
            align: 'right',
            render: (p) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Edit ${p.name}`}
                  onClick={() => {
                    setProdForm({
                      id: p.id,
                      name: p.name || '',
                      brand: p.brand || '',
                      category: p.category || 'Beauty Products',
                      costPrice: String(Number(p.costPrice || 0)),
                      sellingPrice: String(Number(p.sellingPrice || 0)),
                      stockQuantity: String(Number(p.stockQuantity || 0)),
                      minStockAlert: String(Number(p.minStockAlert || 5)),
                    });
                    setAddModalOpen(true);
                  }}
                  className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestockTarget(p);
                    setRestockQty('10');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-[#e8dcf3]"
                >
                  <RefreshCw className="h-3 w-3" /> Restock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartItems((items) => {
                      const existing = items.find((line) => line.productId === p.id);
                      return existing
                        ? items.map((line) => line.productId === p.id ? { ...line, qty: line.qty + 1 } : line)
                        : [...items, { productId: p.id, qty: 1 }];
                    });
                    setSellModalOpen(true);
                  }}
                  className="rounded-lg bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-bold text-[#09090B] border border-[#E4E4E7] cursor-pointer"
                >
                  Sell
                </button>
                <button
                  type="button"
                  onClick={async () => { await adminService.deleteProduct(p.id); onRefresh(); }}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 border-0 bg-transparent cursor-pointer"
                  title="Delete Product"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ),
          },
        ]}
      />

      {/* Modern Add Product Modal */}
      <ModernModal open={addModalOpen} onClose={() => setAddModalOpen(false)} title={prodForm.id ? `Edit ${prodForm.name}` : 'Add Beauty Product / Stock SKU'} subtitle="Track stock quantities, low-stock threshold and retail pricing">
        <form onSubmit={handleAddProduct} className="space-y-3">
          <input required placeholder="Product Name (e.g. L'Oreal Mythic Serum)" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Brand" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
            <input placeholder="Category (Cream/Serum/Kit)" value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Cost Price ₹" value={prodForm.costPrice} onChange={(e) => setProdForm({ ...prodForm, costPrice: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
            <input required type="number" placeholder="Selling Price ₹ *" value={prodForm.sellingPrice} onChange={(e) => setProdForm({ ...prodForm, sellingPrice: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" placeholder="Opening Stock Qty *" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
            <input type="number" placeholder="Low Stock Alert Threshold" value={prodForm.minStockAlert} onChange={(e) => setProdForm({ ...prodForm, minStockAlert: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#09090B]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddModalOpen(false)} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#6B7280] cursor-pointer">Cancel</button>
            <button type="submit" className="kashi-btn-primary border-0 px-5 py-2 text-xs cursor-pointer">{prodForm.id ? 'Update Product' : 'Save Product'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Modern POS Product Sale Modal */}
      <ModernModal open={sellModalOpen} onClose={() => setSellModalOpen(false)} title="Retail Product Sale & POS Bill" subtitle="Automatically deducts inventory stock and records customer payment">
        <form onSubmit={handleSellProduct} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select value={saleForm.customerId} onChange={(e) => {
              const customer = customers.find((c) => c.id === e.target.value);
              setSaleForm({ ...saleForm, customerId: e.target.value, customerName: customer?.name || '', customerPhone: customer?.phone || '' });
            }} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs">
              <option value="">Walk-in / New Customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
            </select>
            <input placeholder="Customer Name" value={saleForm.customerName} onChange={(e) => setSaleForm({ ...saleForm, customerId: '', customerName: e.target.value })} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs" />
            <input placeholder="Customer Phone" value={saleForm.customerPhone} onChange={(e) => setSaleForm({ ...saleForm, customerPhone: e.target.value })} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={saleForm.staffId} onChange={(e) => setSaleForm({ ...saleForm, staffId: e.target.value })} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs">
              <option value="">Sold By / Employee (Optional)</option>
              {staffList.filter((s) => s.businessVertical !== 'SOFTWARE').map((staff) => <option key={staff.id} value={staff.id}>{staff.name} — {staff.designation || 'Staff'}</option>)}
            </select>
            <select value={saleForm.paymentMethod} onChange={(e) => setSaleForm({ ...saleForm, paymentMethod: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div className="grid grid-cols-[1fr_90px_90px] gap-2">
            <select value={cartProductId} onChange={(e) => setCartProductId(e.target.value)} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs">
              <option value="">Select product...</option>
              {products.filter((p) => Number(p.stockQuantity || 0) > 0 && p.status !== 'inactive').map((p) => (
                <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.sellingPrice)} (Stock {p.stockQuantity})</option>
              ))}
            </select>
            <input type="number" min="1" value={cartQty} onChange={(e) => setCartQty(e.target.value)} className="rounded-xl border border-[#E5E7EB] px-3 py-2.5 text-xs" />
            <button type="button" onClick={() => {
              if (!cartProductId) return;
              const qty = Math.max(1, Number(cartQty || 1));
              setCartItems((items) => {
                const existing = items.find((line) => line.productId === cartProductId);
                return existing
                  ? items.map((line) => line.productId === cartProductId ? { ...line, qty: line.qty + qty } : line)
                  : [...items, { productId: cartProductId, qty }];
              });
              setCartProductId('');
              setCartQty('1');
            }} className="rounded-xl border-0 bg-[#09090B] px-2 text-xs font-bold text-white cursor-pointer">Add</button>
          </div>
          {cartLines.length > 0 && (
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-zinc-200 p-2">
              {cartLines.map((line) => (
                <div key={line.productId} className="flex items-center justify-between rounded-lg bg-zinc-50 px-2.5 py-2 text-xs">
                  <div><strong>{line.product.name}</strong><span className="ml-2 text-zinc-500">× {line.qty}</span></div>
                  <div className="flex items-center gap-2"><strong>₹{line.total.toLocaleString('en-IN')}</strong><button type="button" onClick={() => setCartItems((items) => items.filter((item) => item.productId !== line.productId))} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={12} /></button></div>
                </div>
              ))}
            </div>
          )}
          <input type="number" min="0" placeholder={`Paid Amount (blank = ₹${saleTotal})`} value={saleForm.paidAmount} onChange={(e) => setSaleForm({ ...saleForm, paidAmount: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="rounded-xl bg-[#FAFAFA] p-3 text-right text-xs font-extrabold text-[#09090B]">
            Cart Total: ₹{saleTotal.toLocaleString('en-IN')}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSellModalOpen(false)} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#6B7280] cursor-pointer">Cancel</button>
            <button type="submit" className="kashi-btn-gold border-0 px-5 py-2 text-xs cursor-pointer">Generate Bill ₹{saleTotal.toLocaleString('en-IN')}</button>
          </div>
        </form>
      </ModernModal>

      {/* Restock Modal */}
      <ModernModal open={Boolean(restockTarget)} onClose={() => setRestockTarget(null)} title={`Restock: ${restockTarget?.name || ''}`} subtitle={`Current stock: ${restockTarget?.stockQuantity || 0} units`} maxWidth="max-w-sm">
        <form onSubmit={handleRestockSubmit} className="space-y-3">
          <input required type="number" min="1" placeholder="Quantity to add" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-bold" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRestockTarget(null)} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold cursor-pointer">Cancel</button>
            <button type="submit" className="kashi-btn-primary border-0 px-5 py-2 text-xs cursor-pointer">Add Stock</button>
          </div>
        </form>
      </ModernModal>
    </div>
  );
}

export function AdminStudentsPlansPanel({
  students,
  plans,
  onRefresh,
  setMsg,
}: {
  students: any[];
  plans: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [stuModal, setStuModal] = useState(false);
  const [planModal, setPlanModal] = useState(false);
  const [stuForm, setStuForm] = useState({ name: '', phone: '', email: '', dateOfBirth: '', vertical: 'PARLOUR', course: 'Royal Bridal Pro Certification', totalAmount: '25000', paidAmount: '10000' });
  const [planForm, setPlanForm] = useState({ name: '', tier: 'Basic', price: '15000', durationMonths: '3', quotasText: 'Hair Spa:6, Cleanups & Facial:5, Bridal Makeup:4', imageUrl: '', features: [] as string[] });

  async function handleEnroll(e: React.FormEvent) {
    e.preventDefault();
    await adminService.createStudent({
      ...stuForm,
      totalAmount: Number(stuForm.totalAmount || 0),
      paidAmount: Number(stuForm.paidAmount || 0),
    });
    setStuForm({ name: '', phone: '', email: '', dateOfBirth: '', vertical: 'PARLOUR', course: 'Royal Bridal Pro Certification', totalAmount: '25000', paidAmount: '10000' });
    setStuModal(false);
    setMsg('Student enrolled!');
    onRefresh();
  }

  async function handleAddPlan(e: React.FormEvent) {
    e.preventDefault();
    const includedServices = planForm.quotasText
      .split(',')
      .map((pair) => {
        const [serviceName, limit] = pair.split(':').map((x) => x.trim());
        return serviceName ? { serviceName, limit: Number(limit || 5) } : null;
      })
      .filter(Boolean);
    await adminService.createParlourPlan({
      name: planForm.name,
      tier: planForm.tier,
      price: Number(planForm.price || 0),
      durationMonths: Number(planForm.durationMonths || 3),
      imageUrl: planForm.imageUrl,
      features: planForm.features,
      includedServices,
    });
    setPlanForm({ name: '', tier: 'Basic', price: '15000', durationMonths: '3', quotasText: 'Hair Spa:6, Cleanups & Facial:5', imageUrl: '', features: [] });
    setPlanModal(false);
    setMsg('Academy Plan & Service Limits saved!');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {plans.length > 0 && (
        <div className="kashi-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="m-0 text-sm font-extrabold text-[#1F2937] sm:text-base">Admin Academy Plans &amp; Service Limits ({plans.length})</h3>
            <button type="button" onClick={() => setPlanModal(true)} className="kashi-btn-gold inline-flex items-center gap-1 border-0 px-3.5 py-2 text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> New Plan
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((pl) => (
              <div key={pl.id} className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-[#09090B]">{pl.name}</strong>
                  <button type="button" onClick={async () => { await adminService.deleteParlourPlan(pl.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <p className="mt-0.5 text-[11px] font-bold text-[#09090B]">{pl.tier} • ₹{Number(pl.price).toLocaleString('en-IN')}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(Array.isArray(pl.includedServices) ? pl.includedServices : []).map((sv: any, idx: number) => (
                    <span key={idx} className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[10.5px] font-bold text-[#09090B]">
                      {sv.serviceName}: {sv.limit}x
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ModernDataList
        title="Enrolled Students & Tech Interns"
        subtitle="Filter across Beauty Academy, Computer Training & RB Software Interns"
        rows={students}
        getRowId={(s) => s.id}
        searchKeys={(s) => `${s.name} ${s.phone} ${s.course} ${s.planName || ''} ${s.vertical}`}
        filterOptions={[
          { value: 'PARLOUR', label: 'Beauty Parlour' },
          { value: 'COMPUTER', label: 'Computer Training' },
          { value: 'SOFTWARE', label: 'Software Intern' },
        ]}
        getFilterValue={(s) => s.vertical}
        headerRight={
          <div className="flex gap-2">
            {plans.length === 0 && (
              <button type="button" onClick={() => setPlanModal(true)} className="kashi-btn-gold border-0 px-3 py-2 text-xs cursor-pointer">+ Plan</button>
            )}
            <button type="button" onClick={() => setStuModal(true)} className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Enroll Student
            </button>
          </div>
        }
        columns={[
          {
            key: 'name',
            label: 'Student',
            sortValue: (s) => s.name,
            render: (s) => (
              <div>
                <p className="font-bold text-[#1F2937]">{s.name}</p>
                <p className="text-[11px] text-[#6B7280]">{s.phone} • {s.email}</p>
              </div>
            ),
          },
          {
            key: 'vertical',
            label: 'Track',
            render: (s) => (
              <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#09090B]">
                {s.vertical}
              </span>
            ),
          },
          {
            key: 'course',
            label: 'Course / Plan',
            render: (s) => (
              <div>
                <p className="font-semibold text-[#1F2937]">{s.course}</p>
                {s.planName && <p className="text-[11px] text-[#09090B]">{s.planName}</p>}
              </div>
            ),
          },
          {
            key: 'paid',
            label: 'Fee Paid',
            align: 'right',
            sortValue: (s) => Number(s.paidAmount || 0),
            render: (s) => <span className="mono-num font-extrabold text-emerald-700">₹{Number(s.paidAmount || 0).toLocaleString('en-IN')}</span>,
          },
        ]}
      />

      <ModernModal open={stuModal} onClose={() => setStuModal(false)} title="Enroll Student / Tech Intern" subtitle="Add a Beauty Academy, Computer Course or RB Software Intern">
        <form onSubmit={handleEnroll} className="space-y-3">
          <input required placeholder="Student Name" value={stuForm.name} onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Phone" value={stuForm.phone} onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <select value={stuForm.vertical} onChange={(e) => setStuForm({ ...stuForm, vertical: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <option value="PARLOUR">Beauty Parlour</option>
              <option value="COMPUTER">Computer Course</option>
              <option value="SOFTWARE">Software Intern</option>
            </select>
          </div>
          <input required placeholder="Course Name" value={stuForm.course} onChange={(e) => setStuForm({ ...stuForm, course: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-3">
            <input type="email" placeholder="Student Email" value={stuForm.email} onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <div>
              <label className="block text-[10px] font-bold text-[#6B7280] mb-0.5">Date of Birth (for Birthday Wishes)</label>
              <input type="date" value={stuForm.dateOfBirth} onChange={(e) => setStuForm({ ...stuForm, dateOfBirth: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Total Fee ₹" value={stuForm.totalAmount} onChange={(e) => setStuForm({ ...stuForm, totalAmount: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <input type="number" placeholder="Paid ₹" value={stuForm.paidAmount} onChange={(e) => setStuForm({ ...stuForm, paidAmount: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Enrollment</button>
        </form>
      </ModernModal>

      <ModernModal open={planModal} onClose={() => setPlanModal(false)} title="Create Parlour Plan & Service Quotas" subtitle="Staff can assign these plans to auto-load practice session limits">
        <form onSubmit={handleAddPlan} className="space-y-3">
          <input required placeholder="Plan Name (e.g. Bridal Gold Pack)" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-3">
            <select value={planForm.tier} onChange={(e) => setPlanForm({ ...planForm, tier: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <option value="Basic">Basic Tier</option>
              <option value="Advanced">Advanced Tier</option>
              <option value="Master">Master Pro</option>
            </select>
            <input type="number" placeholder="Plan Fee ₹" value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <input required placeholder="Service:Limit (e.g. Hair Spa:6, Bridal Makeup:8)" value={planForm.quotasText} onChange={(e) => setPlanForm({ ...planForm, quotasText: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <CloudinaryImagePicker
            label="Plan Image (Cloudinary)"
            folder="parlour-plans"
            value={planForm.imageUrl}
            onChange={(url) => setPlanForm({ ...planForm, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Plan Features & Highlights"
            values={planForm.features}
            onChange={(next) => setPlanForm({ ...planForm, features: next })}
          />
          <button type="submit" className="kashi-btn-gold w-full border-0 py-2.5 text-xs cursor-pointer">Create Plan</button>
        </form>
      </ModernModal>
    </div>
  );
}

export function AdminStaffInquiriesPanel({
  staffList,
  inquiries,
  onRefresh,
  setMsg,
}: {
  staffList: any[];
  inquiries: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [staffModal, setStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({ name: '', phone: '', email: '', dateOfBirth: '', designation: 'Senior Stylist', businessVertical: 'BEAUTY', salary: '30000' });

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    await adminService.createStaff({
      ...staffForm,
      salary: Number(staffForm.salary || 0),
      targetBusiness: staffForm.businessVertical === 'BEAUTY' ? 'PARLOUR' : 'SOFTWARE',
    });
    setStaffForm({ name: '', phone: '', email: '', dateOfBirth: '', designation: 'Senior Stylist', businessVertical: 'BEAUTY', salary: '30000' });
    setStaffModal(false);
    setMsg('Team member created! Default password: Staff@123');
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <ModernDataList
        title="Active Staff & Team Roster"
        subtitle="Manage Golden Beauty Parlour specialists and RB Software engineers"
        rows={staffList}
        getRowId={(st) => st.id}
        searchKeys={(st) => `${st.name} ${st.email || ''} ${st.designation || ''} ${st.businessVertical || ''}`}
        filterOptions={[
          { value: 'BEAUTY', label: 'Beauty Parlour' },
          { value: 'SOFTWARE', label: 'RB Software' },
        ]}
        getFilterValue={(st) => st.businessVertical || 'BEAUTY'}
        headerRight={
          <button type="button" onClick={() => setStaffModal(true)} className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer">
            <Users className="h-3.5 w-3.5" /> Add Staff
          </button>
        }
        columns={[
          {
            key: 'name',
            label: 'Employee',
            render: (st) => (
              <div>
                <p className="font-bold text-[#1F2937]">{st.name}</p>
                <p className="text-[11px] text-[#6B7280]">{st.email} • {st.phone}</p>
              </div>
            ),
          },
          {
            key: 'vertical',
            label: 'Vertical & Role',
            render: (st) => (
              <div>
                <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[10.5px] font-bold text-[#09090B]">{st.businessVertical || 'BEAUTY'}</span>
                <p className="mt-1 text-[11px] text-[#6B7280]">{st.designation}</p>
              </div>
            ),
          },
          {
            key: 'salary',
            label: 'Base Salary',
            align: 'right',
            render: (st) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(st.salary || 0).toLocaleString('en-IN')}</span>,
          },
        ]}
      />

      <ModernDataList
        title="Website & Service Desk Inquiries"
        subtitle="Customer requests received from service detail pages & contact desk"
        rows={inquiries}
        getRowId={(inq) => inq.id}
        searchKeys={(inq) => `${inq.customerName} ${inq.customerPhone} ${inq.serviceType} ${inq.serviceName || ''}`}
        filterOptions={[
          { value: 'NEW', label: 'New' },
          { value: 'CONTACTED', label: 'Contacted' },
          { value: 'CONVERTED', label: 'Converted' },
          { value: 'CLOSED', label: 'Closed' },
        ]}
        getFilterValue={(inq) => inq.status || 'NEW'}
        columns={[
          {
            key: 'customer',
            label: 'Client',
            render: (inq) => (
              <div>
                <p className="font-bold text-[#1F2937]">{inq.customerName}</p>
                <p className="text-[11px] text-[#6B7280]">{inq.customerPhone}</p>
                {inq.customerAddress && <p className="text-[11px] text-indigo-700 font-semibold">{inq.customerAddress}</p>}
              </div>
            ),
          },
          {
            key: 'service',
            label: 'Vertical & Notes',
            render: (inq) => (
              <div>
                <p className="font-semibold text-[#09090B]">{inq.serviceType?.toUpperCase()} — {inq.serviceName}</p>
                {inq.notes && <p className="text-[11px] text-[#6B7280]">{inq.notes}</p>}
              </div>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            align: 'right',
            render: (inq) => (
              <select
                value={inq.status || 'NEW'}
                onChange={async (e) => { await adminService.updateInquiry(inq.id, { status: e.target.value }); onRefresh(); }}
                className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B]"
              >
                <option value="NEW">NEW</option>
                <option value="CONTACTED">CONTACTED</option>
                <option value="CONVERTED">CONVERTED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            ),
          },
        ]}
      />

      <ModernModal open={staffModal} onClose={() => setStaffModal(false)} title="Create Staff Account" subtitle="Permitted for Golden Beauty Parlour & RB Software verticals">
        <form onSubmit={handleAddStaff} className="space-y-3">
          <input required placeholder="Full Name" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Phone" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <input required type="email" placeholder="Work Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={staffForm.businessVertical} onChange={(e) => setStaffForm({ ...staffForm, businessVertical: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <option value="BEAUTY">Golden Beauty Parlour</option>
              <option value="SOFTWARE">RB Software Hub</option>
            </select>
            <input placeholder="Designation" value={staffForm.designation} onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Monthly Salary ₹" value={staffForm.salary} onChange={(e) => setStaffForm({ ...staffForm, salary: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <div>
              <label className="block text-[10px] font-bold text-[#6B7280] mb-0.5">Employee Birthday</label>
              <input type="date" value={staffForm.dateOfBirth} onChange={(e) => setStaffForm({ ...staffForm, dateOfBirth: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs" />
            </div>
          </div>
          <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Employee</button>
        </form>
      </ModernModal>
    </div>
  );
}
