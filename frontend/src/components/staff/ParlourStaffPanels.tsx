'use client';

import React, { useMemo, useState } from 'react';
import { Receipt, Trash2, MinusCircle, Package, Award, Sparkles, Plus, RefreshCw, AlertTriangle } from 'lucide-react';
import { staffService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

export function ParlourStaffProductsPos({
  products,
  customers,
  posBills,
  onRefresh,
  setMsg,
}: {
  products: any[];
  customers: any[];
  posBills: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [addModal, setAddModal] = useState(false);
  const [sellModal, setSellModal] = useState(false);
  const [restockTarget, setRestockTarget] = useState<any>(null);
  const [restockQty, setRestockQty] = useState('10');

  const [newProduct, setNewProduct] = useState({ name: '', brand: '', category: 'Skincare & Serum', sellingPrice: '', stockQuantity: '10' });
  const [saleForm, setSaleForm] = useState({ productId: '', qty: '1', customerName: '', customerPhone: '', paymentMethod: 'UPI' });

  const selectedProd = products.find((p) => p.id === (saleForm.productId || products[0]?.id));
  const unitPrice = Number(selectedProd?.sellingPrice || 0);
  const total = unitPrice * Math.max(1, Number(saleForm.qty || 1));

  const lowCount = useMemo(() => products.filter((p) => Number(p.stockQuantity || 0) <= 5).length, [products]);

  async function handleSell(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProd) return;
    const qty = Math.max(1, Number(saleForm.qty || 1));
    await staffService.createPosBill({
      customerName: saleForm.customerName || 'Walk-in Guest',
      customerPhone: saleForm.customerPhone || '',
      paymentMethod: saleForm.paymentMethod,
      subtotal: total,
      grandTotal: total,
      paidAmount: total,
      items: [
        {
          itemType: 'product',
          itemId: selectedProd.id,
          name: selectedProd.name,
          quantity: qty,
          unitPrice,
          totalPrice: total,
        },
      ],
    });
    setSaleForm({ ...saleForm, qty: '1', customerName: '', customerPhone: '' });
    setSellModal(false);
    setMsg(`Retail POS Bill generated: ₹${total.toLocaleString('en-IN')} (${selectedProd.name} x${qty})`);
    onRefresh();
  }

  async function handleRestock(e: React.FormEvent) {
    e.preventDefault();
    if (!restockTarget) return;
    const add = Math.max(1, Number(restockQty || 0));
    await staffService.updateProduct(restockTarget.id, { stockQuantity: Number(restockTarget.stockQuantity || 0) + add });
    setMsg(`Restocked ${restockTarget.name} (+${add})`);
    setRestockTarget(null);
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="kashi-card p-4">
          <p className="text-[11px] font-bold uppercase text-[#6B7280]">Salon SKUs</p>
          <p className="mono-num mt-1 text-xl font-extrabold text-[#09090B]">{products.length}</p>
        </div>
        <div className="kashi-card p-4">
          <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-rose-700">
            <AlertTriangle className="h-3.5 w-3.5" /> Low Stock (&le;5)
          </p>
          <p className="mono-num mt-1 text-xl font-extrabold text-rose-700">{lowCount}</p>
        </div>
        <div className="kashi-card col-span-2 sm:col-span-1 p-4">
          <p className="text-[11px] font-bold uppercase text-[#09090B]">Product POS Bills</p>
          <p className="mono-num mt-1 text-xl font-extrabold text-[#09090B]">{posBills.length}</p>
        </div>
      </div>

      <ModernDataList
        title="Salon Beauty Inventory & Stock"
        subtitle="Manage creams, serums, kits, restocking & instant retail POS sales"
        rows={products}
        getRowId={(p) => p.id}
        searchKeys={(p) => `${p.name} ${p.brand || ''} ${p.category || ''}`}
        filterOptions={[
          { value: 'OK', label: 'Healthy Stock' },
          { value: 'LOW', label: 'Low Stock' },
        ]}
        getFilterValue={(p) => (Number(p.stockQuantity || 0) <= 5 ? 'LOW' : 'OK')}
        headerRight={
          <div className="flex gap-2">
            <button type="button" onClick={() => setSellModal(true)} className="kashi-btn-gold inline-flex items-center gap-1 border-0 px-3.5 py-2 text-xs cursor-pointer">
              <Receipt className="h-3.5 w-3.5" /> Sell Product
            </button>
            <button type="button" onClick={() => setAddModal(true)} className="kashi-btn-primary inline-flex items-center gap-1 border-0 px-3.5 py-2 text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Product
            </button>
          </div>
        }
        columns={[
          {
            key: 'name',
            label: 'Product',
            sortValue: (p) => p.name,
            render: (p) => (
              <div>
                <p className="font-bold text-[#1F2937]">{p.name}</p>
                <p className="text-[11px] text-[#6B7280]">{p.brand || 'Kashi Pro'} • {p.category}</p>
              </div>
            ),
          },
          {
            key: 'stock',
            label: 'Stock',
            align: 'center',
            sortValue: (p) => Number(p.stockQuantity || 0),
            render: (p) => (
              <span className={`mono-num rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                Number(p.stockQuantity || 0) <= 5 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {p.stockQuantity} units
              </span>
            ),
          },
          {
            key: 'price',
            label: 'Price',
            align: 'right',
            sortValue: (p) => Number(p.sellingPrice || 0),
            render: (p) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(p.sellingPrice)}</span>,
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (p) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => { setRestockTarget(p); setRestockQty('10'); }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F4F4F5] px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" /> +Stock
                </button>
                <button
                  type="button"
                  onClick={() => { setSaleForm((s) => ({ ...s, productId: p.id })); setSellModal(true); }}
                  className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  Sell
                </button>
                <button type="button" onClick={async () => { await staffService.deleteProduct(p.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ),
          },
        ]}
      />

      <ModernDataList
        title="Product POS Bills & Receipts"
        rows={posBills}
        getRowId={(b) => b.id}
        searchKeys={(b) => `${b.billNumber} ${b.customerName} ${b.customerPhone || ''}`}
        defaultPageSize={5}
        columns={[
          { key: 'bill', label: 'Bill #', render: (b) => <span className="mono-num font-extrabold text-[#09090B]">{b.billNumber}</span> },
          { key: 'cust', label: 'Customer', render: (b) => <span className="font-bold text-[#1F2937]">{b.customerName}</span> },
          { key: 'items', label: 'Items', render: (b) => <span className="text-[11px] text-[#6B7280]">{(b.items || []).map((i: any) => `${i.name} x${i.quantity}`).join(', ')}</span> },
          { key: 'paid', label: 'Paid', align: 'right', render: (b) => <span className="mono-num font-extrabold text-emerald-700">₹{Number(b.paidAmount).toLocaleString('en-IN')}</span> },
        ]}
      />

      <ModernModal open={addModal} onClose={() => setAddModal(false)} title="Add Beauty Product" subtitle="Add a new cream, serum, kit or styling product">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await staffService.createProduct({ ...newProduct, sellingPrice: Number(newProduct.sellingPrice || 0), stockQuantity: Number(newProduct.stockQuantity || 10) });
            setNewProduct({ name: '', brand: '', category: 'Skincare & Serum', sellingPrice: '', stockQuantity: '10' });
            setAddModal(false);
            setMsg('Beauty product saved!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Brand" value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <input placeholder="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" placeholder="Price ₹" value={newProduct.sellingPrice} onChange={(e) => setNewProduct({ ...newProduct, sellingPrice: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <input required type="number" placeholder="Stock Qty" value={newProduct.stockQuantity} onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          </div>
          <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Product</button>
        </form>
      </ModernModal>

      <ModernModal open={sellModal} onClose={() => setSellModal(false)} title="Sell Product & Issue Customer Bill">
        <form onSubmit={handleSell} className="space-y-3">
          <select value={saleForm.productId || products[0]?.id || ''} onChange={(e) => setSaleForm({ ...saleForm, productId: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
            {products.map((p) => (<option key={p.id} value={p.id}>{p.name} — ₹{Number(p.sellingPrice)} (Stock: {p.stockQuantity})</option>))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Customer Name" list="staff-cust-list" value={saleForm.customerName} onChange={(e) => setSaleForm({ ...saleForm, customerName: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <input placeholder="Phone" value={saleForm.customerPhone} onChange={(e) => setSaleForm({ ...saleForm, customerPhone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <datalist id="staff-cust-list">
              {customers.map((c) => (<option key={c.id} value={c.name} />))}
            </datalist>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="1" value={saleForm.qty} onChange={(e) => setSaleForm({ ...saleForm, qty: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
            <select value={saleForm.paymentMethod} onChange={(e) => setSaleForm({ ...saleForm, paymentMethod: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <button type="submit" className="kashi-btn-gold w-full border-0 py-2.5 text-xs cursor-pointer">
            Sell &amp; Bill ₹{total.toLocaleString('en-IN')}
          </button>
        </form>
      </ModernModal>

      <ModernModal open={Boolean(restockTarget)} onClose={() => setRestockTarget(null)} title={`Restock ${restockTarget?.name || ''}`} maxWidth="max-w-sm">
        <form onSubmit={handleRestock} className="space-y-3">
          <input required type="number" min="1" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-bold" />
          <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Update Stock</button>
        </form>
      </ModernModal>
    </div>
  );
}

export function ParlourStaffStudentsPanel({
  students,
  plans,
  products,
  onRefresh,
  setMsg,
}: {
  students: any[];
  plans: any[];
  products: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [enrollModal, setEnrollModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', phone: '', course: 'Royal Bridal Pro Certification' });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [planToAssign, setPlanToAssign] = useState('');
  const [prodAssign, setProdAssign] = useState({ productId: '', qty: '1' });

  const selectedStudent = students.find((s) => s.id === (selectedId || students[0]?.id));

  async function handleAssignPlan(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudent) return;
    const pid = planToAssign || plans[0]?.id;
    if (!pid) return;
    await staffService.assignStudentPlan(selectedStudent.id, { planId: pid });
    setMsg(`Plan & service limits assigned to ${selectedStudent.name}!`);
    onRefresh();
  }

  async function handleAssignProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudent) return;
    const pid = prodAssign.productId || products[0]?.id;
    const prod = products.find((p) => p.id === pid);
    if (!prod) return;
    await staffService.assignStudentProduct(selectedStudent.id, {
      productId: prod.id,
      productName: prod.name,
      qty: Number(prodAssign.qty || 1),
    });
    setMsg(`${prod.name} kit assigned to ${selectedStudent.name}!`);
    onRefresh();
  }

  async function handleDeductSession(serviceName: string) {
    if (!selectedStudent) return;
    await staffService.deductStudentService(selectedStudent.id, {
      serviceName,
      note: 'Practical session marked by floor trainer',
    });
    setMsg(`Logged 1 class for "${serviceName}" (${selectedStudent.name})!`);
    onRefresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ModernDataList
          title="Parlour Academy Students"
          subtitle="Click any trainee row to assign plan, kit products & deduct live practical classes"
          rows={students}
          getRowId={(st) => st.id}
          activeRowId={selectedStudent?.id || null}
          onRowClick={(st) => setSelectedId(st.id)}
          searchKeys={(st) => `${st.name} ${st.phone} ${st.course} ${st.planName || ''}`}
          defaultPageSize={5}
          headerRight={
            <button type="button" onClick={() => setEnrollModal(true)} className="kashi-btn-primary inline-flex items-center gap-1 border-0 px-3.5 py-2 text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Enroll
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Student',
              sortValue: (st) => st.name,
              render: (st) => (
                <div>
                  <p className="font-bold text-[#1F2937]">{st.name}</p>
                  <p className="text-[11px] text-[#6B7280]">{st.phone}</p>
                </div>
              ),
            },
            {
              key: 'course',
              label: 'Course & Plan',
              render: (st) => (
                <div>
                  <p className="font-semibold text-[#1F2937]">{st.course}</p>
                  {st.planName && <span className="text-[10.5px] font-bold text-[#09090B]">Plan: {st.planName}</span>}
                </div>
              ),
            },
            {
              key: 'del',
              label: 'Action',
              align: 'right',
              render: (st) => (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    staffService.deleteStudent(st.id).then(onRefresh);
                  }}
                  className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ),
            },
          ]}
        />
      </div>

      {/* Selected Student Detail Panel */}
      <div className="lg:col-span-5">
        {selectedStudent && (
          <div className="kashi-card space-y-4 p-5">
            <div>
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#18181B]">Selected Trainee</span>
              <h3 className="m-0 text-lg font-extrabold text-[#09090B]">{selectedStudent.name}</h3>
              <p className="text-xs text-[#6B7280]">{selectedStudent.course} • {selectedStudent.phone}</p>
            </div>

            <form onSubmit={handleAssignPlan} className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#09090B]">
                <Award className="h-3.5 w-3.5 text-[#18181B]" /> Assign Plan &amp; Service Limits
              </p>
              <div className="flex gap-2">
                <select value={planToAssign || plans[0]?.id || ''} onChange={(e) => setPlanToAssign(e.target.value)} className="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs">
                  {plans.map((p) => (<option key={p.id} value={p.id}>{p.name} ({p.tier})</option>))}
                </select>
                <button type="submit" className="kashi-btn-primary border-0 px-3 py-2 text-xs cursor-pointer">Assign</button>
              </div>
            </form>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#09090B]">
                <Sparkles className="h-3.5 w-3.5 text-[#18181B]" /> Service Limits &amp; Live Class Deduction
              </p>
              <div className="space-y-2">
                {(Array.isArray(selectedStudent.serviceQuotas) ? selectedStudent.serviceQuotas : []).map((q: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs">
                    <div>
                      <p className="font-bold text-[#1F2937]">{q.serviceName}</p>
                      <p className="text-[11px] text-[#6B7280]">Used: {q.usedCount}/{q.totalLimit} • <strong className="text-[#09090B]">Left: {q.remainingLimit}</strong></p>
                    </div>
                    <button
                      type="button"
                      disabled={Number(q.remainingLimit) <= 0}
                      onClick={() => handleDeductSession(q.serviceName)}
                      className="inline-flex items-center gap-1 rounded-lg border-0 bg-[#18181B] px-2.5 py-1.5 text-[11px] font-extrabold text-white disabled:opacity-40 cursor-pointer"
                    >
                      <MinusCircle className="h-3 w-3" /> -1 Class
                    </button>
                  </div>
                ))}
                {(!selectedStudent.serviceQuotas || selectedStudent.serviceQuotas.length === 0) && (
                  <p className="text-xs text-[#6B7280]">Assign a plan above to auto-populate practice limits.</p>
                )}
              </div>
            </div>

            <form onSubmit={handleAssignProduct} className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#09090B]">
                <Package className="h-3.5 w-3.5 text-[#18181B]" /> Assign Kit Product ({(selectedStudent.assignedProducts || []).length} issued)
              </p>
              <div className="flex gap-2">
                <select value={prodAssign.productId || products[0]?.id || ''} onChange={(e) => setProdAssign({ ...prodAssign, productId: e.target.value })} className="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs">
                  {products.map((p) => (<option key={p.id} value={p.id}>{p.name} ({p.stockQuantity})</option>))}
                </select>
                <input type="number" min="1" value={prodAssign.qty} onChange={(e) => setProdAssign({ ...prodAssign, qty: e.target.value })} className="w-14 rounded-xl border border-[#E5E7EB] bg-white px-2 py-2 text-xs text-center" />
                <button type="submit" className="kashi-btn-primary border-0 px-3 py-2 text-xs cursor-pointer">Issue</button>
              </div>
            </form>
          </div>
        )}
      </div>

      <ModernModal open={enrollModal} onClose={() => setEnrollModal(false)} title="Enroll Parlour Academy Student">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await staffService.createStudent(newStudent);
            setNewStudent({ name: '', phone: '', course: 'Royal Bridal Pro Certification' });
            setEnrollModal(false);
            setMsg('Academy student enrolled!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <input required placeholder="Student Name" value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <input required placeholder="Phone" value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <input required placeholder="Course" value={newStudent.course} onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
          <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Enroll Student</button>
        </form>
      </ModernModal>
    </div>
  );
}
