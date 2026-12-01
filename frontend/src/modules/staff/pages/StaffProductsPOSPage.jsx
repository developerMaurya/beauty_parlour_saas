/**
 * @file StaffProductsPOSPage.jsx
 * @description Parlour Product Inventory CRUD + Retail POS Sales & Bill History for Salon Staff.
 * Features:
 *   1. Retail POS Billing (Sell Cream, Serum, Powder, Facial Kits -> deducts stock & generates DB Bill)
 *   2. Product Catalog CRUD (Add, Edit, Restock, Delete parlour products with search, category & stock filters + pagination)
 *   3. Sales Bills & Filters (View/Filter/Print past bills from MongoDB with search, date range, payment method & pagination)
 * @module frontend/src/modules/staff/pages/StaffProductsPOSPage
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Edit3,
  Printer,
  Search,
  RotateCcw,
  Receipt,
  Package,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import * as staffProductApi from '../../../services/api/staff/productFetcher.js';
import * as staffCustomerApi from '../../../services/api/staff/customerFetcher.js';
import * as staffStudentApi from '../../../services/api/staff/studentFetcher.js';
import { useToast } from '../../../context/ToastContext.jsx';

export default function StaffProductsPOSPage() {
  const { success, error: toastError } = useToast();

  // Active Section Tab: 'pos' | 'catalog' | 'bills'
  const [activeTab, setActiveTab] = useState('pos');

  // Products Catalog State (DB)
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategory, setProdCategory] = useState('ALL');
  const [prodStockFilter, setProdStockFilter] = useState('ALL');
  const [prodPage, setProdPage] = useState(1);
  const [prodPagination, setProdPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });

  // Product Add/Edit Modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    category: 'Skin Care',
    sku: '',
    costPrice: '',
    sellingPrice: '',
    stockQuantity: 10,
    minStockAlert: 4,
    unit: 'pcs',
    description: '',
    imageUrl: '',
  });

  // POS Cart & Buyer Selection
  const [cart, setCart] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [students, setStudents] = useState([]);
  const [buyerMode, setBuyerMode] = useState('walkin'); // 'customer' | 'student' | 'walkin'
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [billNotes, setBillNotes] = useState('');
  const [billingBusy, setBillingBusy] = useState(false);

  // Bills Ledger State (DB)
  const [bills, setBills] = useState([]);
  const [billsLoading, setBillsLoading] = useState(false);
  const [billSearch, setBillSearch] = useState('');
  const [billTimeRange, setBillTimeRange] = useState('all');
  const [billPayFilter, setBillPayFilter] = useState('ALL');
  const [billPage, setBillPage] = useState(1);
  const [billPagination, setBillPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [billSummary, setBillSummary] = useState({ totalRevenue: 0, totalBills: 0, totalUnitsSold: 0 });
  const [receiptModalBill, setReceiptModalBill] = useState(null);

  const loadProducts = useCallback(async () => {
    try {
      setProductsLoading(true);
      const res = await staffProductApi.getProducts({
        search: prodSearch.trim() || undefined,
        category: prodCategory !== 'ALL' ? prodCategory : undefined,
        stockStatus: prodStockFilter !== 'ALL' ? prodStockFilter : undefined,
        page: prodPage,
        limit: 12,
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      setProducts(list);
      if (res?.pagination) setProdPagination(res.pagination);
    } catch (err) {
      toastError(err?.message || 'Failed to load parlour products');
    } finally {
      setProductsLoading(false);
    }
  }, [prodSearch, prodCategory, prodStockFilter, prodPage, toastError]);

  const loadBuyers = useCallback(async () => {
    try {
      const [cRes, sRes] = await Promise.allSettled([
        staffCustomerApi.getCustomers({ limit: 100 }),
        staffStudentApi.getStudents({ limit: 100 }),
      ]);
      if (cRes.status === 'fulfilled') {
        const list = Array.isArray(cRes.value?.data) ? cRes.value.data : [];
        setCustomers(list);
      }
      if (sRes.status === 'fulfilled') {
        const list = Array.isArray(sRes.value?.data) ? sRes.value.data : [];
        setStudents(list);
      }
    } catch {
      // Non-fatal
    }
  }, []);

  const loadBills = useCallback(async () => {
    try {
      setBillsLoading(true);
      const res = await staffProductApi.getPosBills({
        search: billSearch.trim() || undefined,
        timeRange: billTimeRange,
        paymentMethod: billPayFilter,
        page: billPage,
        limit: 10,
      });
      setBills(Array.isArray(res?.data) ? res.data : []);
      if (res?.pagination) setBillPagination(res.pagination);
      if (res?.summary) setBillSummary(res.summary);
    } catch (err) {
      toastError(err?.message || 'Failed to load retail bills');
    } finally {
      setBillsLoading(false);
    }
  }, [billSearch, billTimeRange, billPayFilter, billPage, toastError]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadBuyers();
  }, [loadBuyers]);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  const categories = useMemo(() => {
    const base = new Set(['Skin Care', 'Hair Care', 'Makeup & Bridal', 'Waxing & Consumables', 'Beauty Products']);
    products.forEach((p) => {
      if (p.category) base.add(p.category);
    });
    return Array.from(base);
  }, [products]);

  // POS Cart Helpers
  const addToCart = (prod) => {
    const stock = Number(prod.stockQuantity || 0);
    if (stock <= 0) {
      toastError(`${prod.name} is currently out of stock`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === prod._id);
      if (idx >= 0) {
        if (prev[idx].quantity >= stock) {
          toastError(`Only ${stock} ${prod.unit || 'pcs'} in stock`);
          return prev;
        }
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          productId: prod._id,
          name: prod.name,
          unitPrice: Number(prod.sellingPrice || 0),
          quantity: 1,
          maxStock: stock,
          unit: prod.unit || 'pcs',
        },
      ];
    });
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (next > item.maxStock) {
            toastError(`Max available stock is ${item.maxStock}`);
            return item;
          }
          return { ...item, quantity: next };
        })
        .filter(Boolean)
    );
  };

  const subtotal = useMemo(() => cart.reduce((s, item) => s + item.unitPrice * item.quantity, 0), [cart]);
  const discountVal = Math.max(0, Math.min(subtotal, Number(discountAmount) || 0));
  const taxVal = Math.round((subtotal - discountVal) * ((Number(taxRate) || 0) / 100));
  const grandTotal = Math.max(0, subtotal - discountVal + taxVal);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toastError('Add at least 1 product to generate a bill');
      return;
    }

    let customerId = null;
    let studentId = null;
    let customerName = walkinName.trim() || 'Walk-in Client';
    let customerPhone = walkinPhone.trim() || '';

    if (buyerMode === 'customer' && selectedCustomerId) {
      const c = customers.find((x) => x._id === selectedCustomerId);
      if (c) {
        customerId = c._id;
        customerName = c.name;
        customerPhone = c.phone || '';
      }
    } else if (buyerMode === 'student' && selectedStudentId) {
      const st = students.find((x) => x._id === selectedStudentId);
      if (st) {
        studentId = st._id;
        customerName = `${st.name} (Student)`;
        customerPhone = st.phone || '';
      }
    }

    try {
      setBillingBusy(true);
      const res = await staffProductApi.createPosBill({
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })),
        customerId,
        studentId,
        customerName,
        customerPhone,
        paymentMethod,
        discountTotal: discountVal,
        taxRate: Number(taxRate) || 0,
        notes: billNotes,
      });
      if (res?.data) {
        setReceiptModalBill(res.data);
      }
      setCart([]);
      setDiscountAmount(0);
      setWalkinName('');
      setWalkinPhone('');
      setBillNotes('');
      success(res?.message || 'Bill generated & stock deducted!');
      await Promise.all([loadProducts(), loadBills()]);
    } catch (err) {
      toastError(err?.message || 'Billing failed');
    } finally {
      setBillingBusy(false);
    }
  };

  // Product CRUD Handlers
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      brand: '',
      category: 'Skin Care',
      sku: '',
      costPrice: '',
      sellingPrice: '',
      stockQuantity: 10,
      minStockAlert: 4,
      unit: 'pcs',
      description: '',
      imageUrl: '',
    });
    setProdModalOpen(true);
  };

  const openEditProductModal = (p) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name || '',
      brand: p.brand || '',
      category: p.category || 'Skin Care',
      sku: p.sku || '',
      costPrice: p.costPrice ?? 0,
      sellingPrice: p.sellingPrice ?? 0,
      stockQuantity: p.stockQuantity ?? 0,
      minStockAlert: p.minStockAlert ?? 5,
      unit: p.unit || 'pcs',
      description: p.description || '',
      imageUrl: p.imageUrl || '',
    });
    setProdModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!prodForm.name.trim() || prodForm.sellingPrice === '') {
      toastError('Product name and selling price are required');
      return;
    }
    try {
      setSavingProduct(true);
      if (editingProduct) {
        await staffProductApi.updateProduct(editingProduct._id, prodForm);
        success(`Updated "${prodForm.name}"`);
      } else {
        await staffProductApi.createProduct(prodForm);
        success(`Added "${prodForm.name}" to Parlour Catalog`);
      }
      setProdModalOpen(false);
      await loadProducts();
    } catch (err) {
      toastError(err?.message || 'Could not save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Delete product "${p.name}" from database?`)) return;
    try {
      await staffProductApi.deleteProduct(p._id);
      success(`Removed "${p.name}"`);
      loadProducts();
    } catch (err) {
      toastError(err?.message || 'Delete failed');
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* ── TOP HEADER (Luminous White + Kashi Hairline) ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '16px',
          padding: '20px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: '#fdf4ff', border: '1px solid #f1e4f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            🛍️
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', fontWeight: '800', margin: 0, color: '#1f0728' }}>
              Parlour Products, Retail POS & Bills
            </h1>
            <p style={{ margin: '2px 0 0', color: '#6b5b76', fontSize: '13px' }}>
              Sell cream, serum, compact powder & kits, manage DB stock CRUD, and print bills
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', background: '#fffdfa', border: '1px solid #f1e4f3', padding: '4px', borderRadius: '10px', gap: '4px' }}>
            {[
              { id: 'pos', label: `POS Counter (${cart.length})` },
              { id: 'catalog', label: `Product Catalog (${prodPagination.total || products.length})` },
              { id: 'bills', label: `Bills & Sales (${billPagination.total || bills.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  background: activeTab === t.id ? '#3a034e' : 'transparent',
                  color: activeTab === t.id ? '#ffffff' : '#475569',
                  border: 'none',
                  padding: '7px 13px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openAddProductModal}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              background: '#3a034e',
              color: '#ffffff',
              border: 'none',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          TAB 1: RETAIL POS COUNTER (SELL ANY PRODUCT + PRINT BILL)
         ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'pos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '18px', alignItems: 'start' }}>
          {/* Left: Product Grid */}
          <div style={{ gridColumn: 'span 1', background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
                <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '11px' }} />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => {
                    setProdSearch(e.target.value);
                    setProdPage(1);
                  }}
                  placeholder="Search cream, serum, powder..."
                  style={{ ...inputStyle, paddingLeft: '32px' }}
                />
              </div>
              <select
                value={prodCategory}
                onChange={(e) => {
                  setProdCategory(e.target.value);
                  setProdPage(1);
                }}
                style={{ ...inputStyle, width: 'auto' }}
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {productsLoading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#831843', fontWeight: '700' }}>Loading products...</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: '12px' }}>
                {products.map((p) => {
                  const stock = Number(p.stockQuantity || 0);
                  const outOfStock = stock <= 0;
                  return (
                    <div
                      key={p._id}
                      style={{
                        border: '1px solid #f1e4f3',
                        borderRadius: '12px',
                        padding: '12px',
                        background: '#fffdfa',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '10.5px', fontWeight: '700', color: '#831843', background: '#fdf4ff', padding: '2px 7px', borderRadius: '5px' }}>
                            {p.category}
                          </span>
                          <span style={{ fontSize: '10.5px', fontWeight: '700', color: outOfStock ? '#b91c1c' : stock <= 5 ? '#a55908' : '#15803d' }}>
                            Stock: {stock} {p.unit}
                          </span>
                        </div>
                        <div style={{ fontWeight: '800', fontSize: '13px', color: '#1f0728', lineHeight: '1.35' }}>{p.name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{p.brand} • {p.sku}</div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f1e4f3' }}>
                        <strong style={{ fontSize: '15px', color: '#3a034e' }}>₹{Number(p.sellingPrice || 0).toLocaleString('en-IN')}</strong>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => addToCart(p)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: outOfStock ? '#e2e8f0' : '#3a034e',
                            color: outOfStock ? '#94a3b8' : '#fff',
                            fontWeight: '700',
                            fontSize: '12px',
                            cursor: outOfStock ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {outOfStock ? 'Out of Stock' : '+ Sell'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: POS Cart & Billing Form */}
          <form onSubmit={handleCheckout} style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1e4f3', paddingBottom: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#1f0728', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <ShoppingCart size={17} color="#3a034e" /> Counter Bill ({cart.length} items)
              </h2>
              {cart.length > 0 && (
                <button type="button" onClick={() => setCart([])} style={{ background: 'none', border: 'none', color: '#b91c1c', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                  Clear
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b', background: '#fffdfa', borderRadius: '10px', border: '1px dashed #e2e8f0', fontSize: '13px' }}>
                Click &quot;+ Sell&quot; on any cream, serum, compact powder or kit to build a bill.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                {cart.map((item) => (
                  <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '9px', background: '#fffdfa', border: '1px solid #f1e4f3', gap: '8px' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: '700', fontSize: '12.5px', color: '#1f0728' }}>{item.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>₹{item.unitPrice} × {item.quantity} = ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button type="button" onClick={() => updateCartQty(item.productId, -1)} style={qtyBtnStyle}><Minus size={12} /></button>
                      <strong style={{ fontSize: '12.5px', minWidth: '18px', textAlign: 'center' }}>{item.quantity}</strong>
                      <button type="button" onClick={() => updateCartQty(item.productId, 1)} style={qtyBtnStyle}><Plus size={12} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Buyer Selector */}
            <div style={{ borderTop: '1px solid #f1e4f3', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={labelSm}>Select Buyer Type</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[
                  { id: 'walkin', label: 'Walk-In' },
                  { id: 'customer', label: `Customer (${customers.length})` },
                  { id: 'student', label: `Student (${students.length})` },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBuyerMode(m.id)}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '7px',
                      border: buyerMode === m.id ? '1px solid #3a034e' : '1px solid #e2e8f0',
                      background: buyerMode === m.id ? '#fdf4ff' : '#fff',
                      color: buyerMode === m.id ? '#3a034e' : '#475569',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {buyerMode === 'customer' && (
                <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} style={inputStyle}>
                  <option value="">Choose Salon Customer...</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                  ))}
                </select>
              )}

              {buyerMode === 'student' && (
                <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} style={inputStyle}>
                  <option value="">Choose Academy Student...</option>
                  {students.map((st) => (
                    <option key={st._id} value={st._id}>{st.name} ({st.studentId})</option>
                  ))}
                </select>
              )}

              {buyerMode === 'walkin' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input type="text" placeholder="Client Name (Walk-in)" value={walkinName} onChange={(e) => setWalkinName(e.target.value)} style={inputStyle} />
                  <input type="tel" placeholder="Phone Number" value={walkinPhone} onChange={(e) => setWalkinPhone(e.target.value)} style={inputStyle} />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={labelSm}>Payment</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={inputStyle}>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                  </select>
                </div>
                <div>
                  <label style={labelSm}>Discount (₹)</label>
                  <input type="number" min={0} value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>GST %</label>
                  <input type="number" min={0} max={28} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} style={inputStyle} />
                </div>
              </div>

              <input type="text" placeholder="Invoice note (optional)" value={billNotes} onChange={(e) => setBillNotes(e.target.value)} style={inputStyle} />
            </div>

            {/* Totals & Checkout CTA */}
            <div style={{ background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '10px', padding: '12px', fontSize: '12.5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                <span>Discount</span><span>- ₹{discountVal.toLocaleString('en-IN')}</span>
              </div>
              {taxVal > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>GST ({taxRate}%)</span><span>+ ₹{taxVal.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '16px', color: '#3a034e', borderTop: '1px solid #f1e4f3', paddingTop: '6px', marginTop: '4px' }}>
                <span>Total Payable</span><span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={billingBusy || cart.length === 0}
              style={{
                padding: '11px 16px',
                borderRadius: '10px',
                border: 'none',
                background: cart.length === 0 ? '#cbd5e1' : '#3a034e',
                color: '#ffffff',
                fontWeight: '800',
                fontSize: '13.5px',
                cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {billingBusy ? 'Generating Bill...' : 'Complete Sale & Print Bill'}
            </button>
          </form>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TAB 2: PRODUCT INVENTORY CATALOG (FULL DB CRUD)
         ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'catalog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #f1e4f3', padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 0 }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '11px' }} />
              <input
                type="text"
                value={prodSearch}
                onChange={(e) => {
                  setProdSearch(e.target.value);
                  setProdPage(1);
                }}
                placeholder="Search product, SKU or brand..."
                style={{ ...inputStyle, paddingLeft: '32px' }}
              />
            </div>

            <select value={prodCategory} onChange={(e) => { setProdCategory(e.target.value); setProdPage(1); }} style={{ ...inputStyle, width: 'auto' }}>
              <option value="ALL">All Categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>

            <select value={prodStockFilter} onChange={(e) => { setProdStockFilter(e.target.value); setProdPage(1); }} style={{ ...inputStyle, width: 'auto' }}>
              <option value="ALL">All Stock Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock (&le; 5)</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>

            <button
              type="button"
              onClick={() => { setProdSearch(''); setProdCategory('ALL'); setProdStockFilter('ALL'); setProdPage(1); }}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', overflow: 'hidden', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)' }}>
            <div className="responsive-table-wrap" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '940px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 14px', width: '115px', whiteSpace: 'nowrap' }}>SKU</th>
                    <th style={{ padding: '12px 14px', minWidth: '230px' }}>Product & Brand</th>
                    <th style={{ padding: '12px 14px', minWidth: '140px' }}>Category</th>
                    <th style={{ padding: '12px 14px', width: '110px', whiteSpace: 'nowrap' }}>Cost Price</th>
                    <th style={{ padding: '12px 14px', width: '115px', whiteSpace: 'nowrap' }}>Selling Price</th>
                    <th style={{ padding: '12px 14px', width: '125px', whiteSpace: 'nowrap' }}>Stock Level</th>
                    <th style={{ padding: '12px 14px', width: '140px', textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#64748b' }}>No products found. Click &quot;+ Add Product&quot; to add one.</td></tr>
                  ) : (
                    products.map((p) => {
                      const stock = Number(p.stockQuantity || 0);
                      return (
                        <tr key={p._id} style={{ borderBottom: '1px solid #f8fafc' }}>
                          <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontWeight: '700', color: '#3a034e' }}>{p.sku}</td>
                          <td style={{ padding: '11px 14px' }}>
                            <div style={{ fontWeight: '800', color: '#1f0728' }}>{p.name}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{p.brand}</div>
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <span style={{ fontSize: '11px', fontWeight: '700', background: '#fdf4ff', color: '#831843', padding: '2px 8px', borderRadius: '6px' }}>{p.category}</span>
                          </td>
                          <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', color: '#64748b' }}>₹{Number(p.costPrice || 0).toLocaleString('en-IN')}</td>
                          <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontWeight: '800', color: '#15803d' }}>₹{Number(p.sellingPrice || 0).toLocaleString('en-IN')}</td>
                          <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                            <span style={{ fontSize: '11px', fontWeight: '800', padding: '3px 8px', borderRadius: '6px', background: stock <= 0 ? '#fef2f2' : stock <= 5 ? '#fffbeb' : '#ecfdf5', color: stock <= 0 ? '#b91c1c' : stock <= 5 ? '#a55908' : '#15803d' }}>
                              {stock} {p.unit || 'pcs'}
                            </span>
                          </td>
                          <td style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button type="button" onClick={() => openEditProductModal(p)} style={{ padding: '5px 10px', borderRadius: '7px', border: '1px solid #e2e8f0', background: '#fff', color: '#3a034e', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Edit3 size={12} /> Edit
                              </button>
                              <button type="button" onClick={() => handleDeleteProduct(p)} style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {prodPagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid #f1e4f3', background: '#fffdfa' }}>
                <span style={{ fontSize: '12px', color: '#6b5b76', fontWeight: '600' }}>Page {prodPagination.page} of {prodPagination.totalPages}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" disabled={prodPagination.page <= 1} onClick={() => setProdPage((p) => Math.max(1, p - 1))} style={pageBtnStyle}>Prev</button>
                  <button type="button" disabled={prodPagination.page >= prodPagination.totalPages} onClick={() => setProdPage((p) => Math.min(prodPagination.totalPages, p + 1))} style={pageBtnStyle}>Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TAB 3: RETAIL SALES BILLS & FILTERS (DB BACKED)
         ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'bills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Summary Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
            <div style={statBoxStyle}>
              <div style={statLabelStyle}>Total Bills (Filtered)</div>
              <div style={{ fontSize: '22px', fontWeight: '900', color: '#3a034e' }}>{billSummary.totalBills}</div>
            </div>
            <div style={statBoxStyle}>
              <div style={statLabelStyle}>Units Sold</div>
              <div style={{ fontSize: '22px', fontWeight: '900', color: '#831843' }}>{billSummary.totalUnitsSold} pcs</div>
            </div>
            <div style={statBoxStyle}>
              <div style={statLabelStyle}>Total Retail Revenue</div>
              <div style={{ fontSize: '22px', fontWeight: '900', color: '#15803d' }}>₹{(billSummary.totalRevenue || 0).toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Bills Filter Bar */}
          <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #f1e4f3', padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 0 }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '11px' }} />
              <input
                type="text"
                value={billSearch}
                onChange={(e) => { setBillSearch(e.target.value); setBillPage(1); }}
                placeholder="Search bill #, buyer name, phone or product..."
                style={{ ...inputStyle, paddingLeft: '32px' }}
              />
            </div>

            <select value={billTimeRange} onChange={(e) => { setBillTimeRange(e.target.value); setBillPage(1); }} style={{ ...inputStyle, width: 'auto' }}>
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>

            <select value={billPayFilter} onChange={(e) => { setBillPayFilter(e.target.value); setBillPage(1); }} style={{ ...inputStyle, width: 'auto' }}>
              <option value="ALL">All Payment Modes</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>

            <button
              type="button"
              onClick={() => { setBillSearch(''); setBillTimeRange('all'); setBillPayFilter('ALL'); setBillPage(1); }}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          {/* Bills Table */}
          <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', overflow: 'hidden', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)' }}>
            <div className="responsive-table-wrap" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '940px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 14px', width: '130px', whiteSpace: 'nowrap' }}>Bill #</th>
                    <th style={{ padding: '12px 14px', minWidth: '185px' }}>Buyer & Phone</th>
                    <th style={{ padding: '12px 14px', minWidth: '240px' }}>Products Purchased</th>
                    <th style={{ padding: '12px 14px', width: '110px', whiteSpace: 'nowrap' }}>Payment</th>
                    <th style={{ padding: '12px 14px', width: '120px', whiteSpace: 'nowrap' }}>Grand Total</th>
                    <th style={{ padding: '12px 14px', width: '125px', whiteSpace: 'nowrap' }}>Date</th>
                    <th style={{ padding: '12px 14px', width: '110px', textAlign: 'right', whiteSpace: 'nowrap' }}>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {billsLoading ? (
                    <tr><td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#831843', fontWeight: '700' }}>Loading bills...</td></tr>
                  ) : bills.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#64748b' }}>No product bills found for this filter.</td></tr>
                  ) : (
                    bills.map((b) => (
                      <tr key={b._id} style={{ borderBottom: '1px solid #f8fafc' }}>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontWeight: '800', color: '#3a034e' }}>{b.billNumber}</td>
                        <td style={{ padding: '11px 14px' }}>
                          <div style={{ fontWeight: '700', color: '#1f0728' }}>{b.customerName || 'Walk-in Client'}</div>
                          {b.customerPhone && <div style={{ fontSize: '11px', color: '#64748b' }}>📞 {b.customerPhone}</div>}
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          {(b.items || []).map((it, idx) => (
                            <div key={idx} style={{ fontSize: '12px', color: '#334155' }}>
                              • <strong>{it.name}</strong> × {it.quantity}
                            </div>
                          ))}
                        </td>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700', background: '#fdf4ff', color: '#831843', padding: '2px 8px', borderRadius: '5px' }}>{b.paymentMethod}</span>
                        </td>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontWeight: '800', color: '#15803d', fontSize: '13.5px' }}>
                          ₹{Number(b.grandTotal || 0).toLocaleString('en-IN')}
                        </td>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', color: '#64748b' }}>
                          {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => setReceiptModalBill(b)}
                            style={{ padding: '5px 10px', borderRadius: '7px', border: '1px solid #f1e4f3', background: '#fffdfa', color: '#3a034e', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Printer size={12} /> Bill
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {billPagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid #f1e4f3', background: '#fffdfa' }}>
                <span style={{ fontSize: '12px', color: '#6b5b76', fontWeight: '600' }}>Page {billPagination.page} of {billPagination.totalPages}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" disabled={billPagination.page <= 1} onClick={() => setBillPage((p) => Math.max(1, p - 1))} style={pageBtnStyle}>Prev</button>
                  <button type="button" disabled={billPagination.page >= billPagination.totalPages} onClick={() => setBillPage((p) => Math.min(billPagination.totalPages, p + 1))} style={pageBtnStyle}>Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL: ADD / EDIT PARLOUR PRODUCT ── */}
      {prodModalOpen && (
        <div style={modalOverlayStyle} onClick={(e) => e.target === e.currentTarget && setProdModalOpen(false)}>
          <div style={modalCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#1f0728' }}>
                {editingProduct ? `Edit Product (${editingProduct.sku})` : 'Add New Parlour Product'}
              </h2>
              <button type="button" onClick={() => setProdModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={18} /></button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={labelSm}>Product Name *</label>
                <input type="text" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} placeholder="e.g. Lotus Gold Cream / Argan Hair Serum" style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Brand</label>
                  <input type="text" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} placeholder="e.g. L’Oréal / O3+" style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Category</label>
                  <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} style={inputStyle}>
                    <option value="Skin Care">Skin Care (Cream / Facial)</option>
                    <option value="Hair Care">Hair Care (Serum / Spa)</option>
                    <option value="Makeup & Bridal">Makeup & Bridal (Powder / Foundation)</option>
                    <option value="Waxing & Consumables">Waxing & Consumables</option>
                    <option value="Beauty Products">Beauty Products</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Cost Price (₹)</label>
                  <input type="number" min={0} value={prodForm.costPrice} onChange={(e) => setProdForm({ ...prodForm, costPrice: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Selling Price (₹) *</label>
                  <input type="number" required min={0} value={prodForm.sellingPrice} onChange={(e) => setProdForm({ ...prodForm, sellingPrice: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Stock Qty</label>
                  <input type="number" min={0} value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Unit</label>
                  <input type="text" value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })} placeholder="pcs / bottle / jar" style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>SKU Code</label>
                  <input type="text" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} placeholder="Auto-generated if empty" style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelSm}>Description</label>
                <input type="text" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} placeholder="Product details..." style={inputStyle} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setProdModalOpen(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={savingProduct} style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', cursor: 'pointer' }}>
                  {savingProduct ? 'Saving...' : editingProduct ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: PRINTABLE RECEIPT / INVOICE ── */}
      {receiptModalBill && (
        <div style={modalOverlayStyle} onClick={(e) => e.target === e.currentTarget && setReceiptModalBill(null)}>
          <div style={{ ...modalCardStyle, maxWidth: '460px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1e4f3', paddingBottom: '10px', marginBottom: '14px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '17px', fontWeight: '900', color: '#3a034e' }}>Golden Beauty Parlour — Bill</h2>
                <div style={{ fontSize: '12px', color: '#6b5b76' }}>Receipt #{receiptModalBill.billNumber}</div>
              </div>
              <button type="button" onClick={() => setReceiptModalBill(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={18} /></button>
            </div>

            <div style={{ fontSize: '12.5px', color: '#1f0728', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
              <div><strong>Buyer:</strong> {receiptModalBill.customerName || 'Walk-in Client'} {receiptModalBill.customerPhone ? `(${receiptModalBill.customerPhone})` : ''}</div>
              <div><strong>Date:</strong> {receiptModalBill.createdAt ? new Date(receiptModalBill.createdAt).toLocaleString() : new Date().toLocaleString()}</div>
              <div><strong>Payment Mode:</strong> {receiptModalBill.paymentMethod} • <strong>Billed By:</strong> {receiptModalBill.billedByName || 'Staff Counter'}</div>
            </div>

            <div style={{ borderTop: '1px dashed #cbd5e1', borderBottom: '1px dashed #cbd5e1', padding: '10px 0', marginBottom: '12px' }}>
              {(receiptModalBill.items || []).map((it, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '5px' }}>
                  <span>{it.name} × {it.quantity}</span>
                  <strong>₹{Number(it.totalPrice || it.unitPrice * it.quantity).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>₹{Number(receiptModalBill.subtotal || 0).toLocaleString('en-IN')}</span></div>
              {receiptModalBill.discountTotal > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>- ₹{Number(receiptModalBill.discountTotal).toLocaleString('en-IN')}</span></div>}
              {receiptModalBill.taxTotal > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax</span><span>+ ₹{Number(receiptModalBill.taxTotal).toLocaleString('en-IN')}</span></div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '900', color: '#15803d', borderTop: '1px solid #f1e4f3', paddingTop: '6px', marginTop: '4px' }}>
                <span>Grand Total Paid</span><span>₹{Number(receiptModalBill.grandTotal || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => window.print()} style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Printer size={14} /> Print Receipt
              </button>
              <button type="button" onClick={() => setReceiptModalBill(null)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: '700', cursor: 'pointer' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelSm = { display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#6b5b76', marginBottom: '4px' };
const inputStyle = { width: '100%', padding: '8px 11px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '13px', color: '#1f0728', outline: 'none', boxSizing: 'border-box' };
const qtyBtnStyle = { width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#fff', color: '#3a034e', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
const pageBtnStyle = { padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#3a034e', fontSize: '12px', fontWeight: '700', cursor: 'pointer' };
const statBoxStyle = { background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '14px', padding: '14px 18px' };
const statLabelStyle = { fontSize: '11.5px', fontWeight: '700', color: '#6b5b76', textTransform: 'uppercase' };
const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' };
const modalCardStyle = { background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', padding: '24px', width: '100%', maxWidth: '540px', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.18)' };
