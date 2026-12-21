'use client';

import React, { useMemo, useState } from 'react';
import {
  Armchair,
  Check,
  ClipboardList,
  Edit3,
  Eye,
  Film,
  FolderTree,
  Image as ImageIcon,
  Layers,
  Loader2,
  PhoneCall,
  Plus,
  Receipt,
  Scissors,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  UserPlus,
  Wrench,
  Youtube,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { formatOptionalPrice, resolveServicePricing } from '@/lib/format';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { BillReceiptModal } from '@/components/admin/BillReceiptModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type ParlourTabKey =
  | 'parlour-dashboard'
  | 'parlour-categories'
  | 'parlour-packages'
  | 'parlour-services'
  | 'parlour-offers'
  | 'parlour-products'
  | 'parlour-sell'
  | 'parlour-customers'
  | 'parlour-bills'
  | 'parlour-inquiries'
  | 'parlour-accessories'
  | 'parlour-purchases'
  | 'parlour-gallery';

interface Props {
  activeTab: ParlourTabKey;
  onSelectTab: (next: ParlourTabKey) => void;
  parlourDash: any;
  categories: any[];
  services: any[];
  packages: any[];
  offers: any[];
  products: any[];
  customers: any[];
  bills: any[];
  inquiries: any[];
  galleryItems: any[];
  accessories: any[];
  purchases: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

function formatAddressText(addr: any): string {
  if (!addr) return '';
  if (typeof addr === 'string') return addr;
  if (typeof addr === 'object') {
    return Object.values(addr)
      .filter((v) => typeof v === 'string' && v.trim())
      .join(', ');
  }
  return '';
}

function formatDateShort(d?: string | Date | null): string {
  if (!d) return 'Open';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toYoutubeEmbed(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.includes('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (u.pathname.includes('/embed/')) return url.trim();
    }
  } catch {
    return null;
  }
  return null;
}

export function AdminParlourWorkspace({
  activeTab,
  onSelectTab,
  parlourDash,
  categories,
  services,
  packages,
  offers,
  products,
  customers,
  bills,
  inquiries,
  galleryItems,
  accessories,
  purchases,
  onRefresh,
  setMsg,
}: Props) {
  const stats = parlourDash?.stats || {};
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');
  const { deleteTarget, setDeleteTarget, deleting, confirmDelete, runAction } = useCrudRunner(
    setMsg,
    onRefresh,
  );

  // ── 0. DYNAMIC CATEGORIES STATE (NO HARDCODED LIST) ────────────────────────
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    id: '',
    name: '',
    description: '',
    sortOrder: '0',
    status: 'active',
  });

  function openNewCategoryModal() {
    setFormError('');
    setCategoryForm({ id: '', name: '', description: '', sortOrder: String(categories.length + 1), status: 'active' });
    setCategoryModalOpen(true);
  }

  function openEditCategoryModal(c: any) {
    setFormError('');
    setCategoryForm({
      id: c.id,
      name: c.name || '',
      description: c.description || '',
      sortOrder: String(c.sortOrder ?? 0),
      status: String(c.status || 'active').toLowerCase(),
    });
    setCategoryModalOpen(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: categoryForm.name.trim(),
        description: categoryForm.description,
        sortOrder: Number(categoryForm.sortOrder || 0),
        status: categoryForm.status,
      };
      if (categoryForm.id) {
        await adminService.updateParlourCategory(categoryForm.id, payload);
        setMsg(`Category "${payload.name}" updated.`);
      } else {
        await adminService.createParlourCategory(payload);
        setMsg(`Category "${payload.name}" created.`);
      }
      setCategoryModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save category';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 1. SERVICES STATE ──────────────────────────────────────────────────────
  const [viewService, setViewService] = useState<any | null>(null);
  const [viewPackage, setViewPackage] = useState<any | null>(null);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState<{
    id: string;
    name: string;
    categoryId: string;
    price: string;
    discountPrice: string;
    durationMinutes: string;
    description: string;
    imageUrl: string;
    features: string[];
    homeServiceAllowed: boolean;
    status: string;
    options: Array<{ name: string; price: string; durationMinutes: string }>;
  }>({
    id: '',
    name: '',
    categoryId: '',
    price: '',
    discountPrice: '',
    durationMinutes: '45',
    description: '',
    imageUrl: '',
    features: [],
    homeServiceAllowed: false,
    status: 'active',
    options: [],
  });

  function openNewServiceModal() {
    setFormError('');
    const firstActiveCat = categories.find((c) => String(c.status || 'active').toLowerCase() === 'active') || categories[0];
    setServiceForm({
      id: '',
      name: '',
      categoryId: firstActiveCat?.id || '',
      price: '',
      discountPrice: '',
      durationMinutes: '45',
      description: '',
      imageUrl: '',
      features: [],
      homeServiceAllowed: false,
      status: 'active',
      options: [],
    });
    setServiceModalOpen(true);
  }

  function openEditServiceModal(s: any) {
    setFormError('');
    setServiceForm({
      id: s.id,
      name: s.name || '',
      categoryId: s.categoryId || s.category?.id || categories[0]?.id || '',
      price: Number(s.price || 0) > 0 ? String(Number(s.price)) : '',
      discountPrice: Number(s.discountPrice || 0) > 0 ? String(Number(s.discountPrice)) : '',
      durationMinutes: String(s.durationMinutes || 45),
      description: s.description || '',
      imageUrl: s.imageUrl || '',
      features: Array.isArray(s.features) ? s.features : [],
      homeServiceAllowed: Boolean(s.homeServiceAllowed),
      status: s.status || 'active',
      options: Array.isArray(s.options)
        ? s.options.map((o: any) => ({
            name: o.name || '',
            price: Number(o.price || 0) > 0 ? String(Number(o.price)) : '',
            durationMinutes: String(o.durationMinutes || ''),
          }))
        : [],
    });
    setServiceModalOpen(true);
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceForm.categoryId) {
      const m = 'Please create & select a category first.';
      setFormError(m);
      setMsg(m);
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: serviceForm.name.trim(),
        categoryId: serviceForm.categoryId,
        price: serviceForm.price ? Number(serviceForm.price) : 0,
        discountPrice: serviceForm.discountPrice ? Number(serviceForm.discountPrice) : 0,
        durationMinutes: Number(serviceForm.durationMinutes || 45),
        description: serviceForm.description,
        imageUrl: serviceForm.imageUrl,
        features: serviceForm.features,
        homeServiceAllowed: serviceForm.homeServiceAllowed,
        status: serviceForm.status,
        options: serviceForm.options
          .filter((o) => o.name.trim())
          .map((o) => ({
            name: o.name.trim(),
            price: o.price ? Number(o.price) : 0,
            durationMinutes: o.durationMinutes ? Number(o.durationMinutes) : 0,
          })),
      };

      if (serviceForm.id) {
        await adminService.updateParlourService(serviceForm.id, payload);
        setMsg(`Service "${payload.name}" updated.`);
      } else {
        await adminService.createParlourService(payload);
        setMsg(`Service "${payload.name}" added.`);
      }
      setServiceModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save service';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 2. PACKAGES / PLANS STATE (Bundled Multi-Services + Details) ───────────
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [packageForm, setPackageForm] = useState<{
    id: string;
    name: string;
    price: string;
    discountPrice: string;
    originalPrice: string;
    durationMinutes: string;
    validityDays: string;
    description: string;
    imageUrl: string;
    features: string[];
    serviceIds: string[];
    homeServiceAllowed: boolean;
    status: string;
    priceOptions: Array<{ name: string; price: string; durationMinutes: string }>;
  }>({
    id: '',
    name: '',
    price: '',
    discountPrice: '',
    originalPrice: '',
    durationMinutes: '120',
    validityDays: '90',
    description: '',
    imageUrl: '',
    features: [],
    serviceIds: [],
    homeServiceAllowed: false,
    status: 'active',
    priceOptions: [],
  });

  function openNewPackageModal() {
    setFormError('');
    setPackageForm({
      id: '',
      name: '',
      price: '',
      discountPrice: '',
      originalPrice: '',
      durationMinutes: '120',
      validityDays: '90',
      description: '',
      imageUrl: '',
      features: [],
      serviceIds: [],
      homeServiceAllowed: false,
      status: 'active',
      priceOptions: [],
    });
    setPackageModalOpen(true);
  }

  function openEditPackageModal(p: any) {
    setFormError('');
    setPackageForm({
      id: p.id,
      name: p.name || '',
      price: Number(p.price || 0) > 0 ? String(Number(p.price)) : '',
      discountPrice: Number(p.discountPrice || 0) > 0 ? String(Number(p.discountPrice)) : '',
      originalPrice: Number(p.originalPrice || 0) > 0 ? String(Number(p.originalPrice)) : '',
      durationMinutes: String(p.durationMinutes || 120),
      validityDays: String(p.validityDays || 90),
      description: p.description || '',
      imageUrl: p.imageUrl || '',
      features: Array.isArray(p.features) ? p.features : Array.isArray(p.customText) ? p.customText : [],
      serviceIds: Array.isArray(p.serviceIds) ? p.serviceIds : [],
      homeServiceAllowed: Boolean(p.homeServiceAllowed),
      status: p.status || 'active',
      priceOptions: Array.isArray(p.priceOptions)
        ? p.priceOptions.map((o: any) => ({
            name: o.name || '',
            price: Number(o.price || 0) > 0 ? String(Number(o.price)) : '',
            durationMinutes: String(o.durationMinutes || ''),
          }))
        : [],
    });
    setPackageModalOpen(true);
  }

  async function handleSavePackage(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: packageForm.name.trim(),
        price: packageForm.price ? Number(packageForm.price) : 0,
        discountPrice: packageForm.discountPrice ? Number(packageForm.discountPrice) : 0,
        originalPrice: packageForm.originalPrice ? Number(packageForm.originalPrice) : 0,
        durationMinutes: Number(packageForm.durationMinutes || 120),
        validityDays: Number(packageForm.validityDays || 90),
        description: packageForm.description,
        imageUrl: packageForm.imageUrl,
        features: packageForm.features,
        serviceIds: packageForm.serviceIds,
        homeServiceAllowed: packageForm.homeServiceAllowed,
        status: packageForm.status,
        priceOptions: packageForm.priceOptions
          .filter((o) => o.name.trim())
          .map((o) => ({
            name: o.name.trim(),
            price: o.price ? Number(o.price) : 0,
            durationMinutes: o.durationMinutes ? Number(o.durationMinutes) : 0,
          })),
      };

      if (packageForm.id) {
        await adminService.updateParlourPackage(packageForm.id, payload);
        setMsg(`Package "${payload.name}" updated.`);
      } else {
        await adminService.createParlourPackage(payload);
        setMsg(`Package "${payload.name}" created.`);
      }
      setPackageModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save package';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3. OFFERS STATE ────────────────────────────────────────────────────────
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerForm, setOfferForm] = useState({
    id: '',
    name: '',
    serviceId: '',
    serviceName: '',
    discountType: 'optional',
    discountValue: '',
    minimumAmount: '',
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: '',
    description: '',
    status: 'active',
  });

  function openNewOfferModal() {
    setFormError('');
    setOfferForm({
      id: '',
      name: '',
      serviceId: '',
      serviceName: '',
      discountType: 'optional',
      discountValue: '',
      minimumAmount: '',
      validFrom: new Date().toISOString().split('T')[0],
      validUntil: '',
      description: '',
      status: 'active',
    });
    setOfferModalOpen(true);
  }

  function openEditOfferModal(o: any) {
    setFormError('');
    setOfferForm({
      id: o.id,
      name: o.name || '',
      serviceId: Array.isArray(o.serviceIds) && o.serviceIds[0] ? String(o.serviceIds[0]) : '',
      serviceName: o.serviceName || '',
      discountType: o.discountType || 'optional',
      discountValue: Number(o.discountValue || 0) > 0 ? String(Number(o.discountValue)) : '',
      minimumAmount: Number(o.minimumAmount || 0) > 0 ? String(Number(o.minimumAmount)) : '',
      validFrom: o.validFrom ? String(o.validFrom).slice(0, 10) : new Date().toISOString().split('T')[0],
      validUntil: o.validUntil ? String(o.validUntil).slice(0, 10) : '',
      description: o.description || '',
      status: o.status || 'active',
    });
    setOfferModalOpen(true);
  }

  async function handleSaveOffer(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const matchedService = services.find((s) => s.id === offerForm.serviceId);
      const payload = {
        name: offerForm.name.trim(),
        serviceIds: offerForm.serviceId ? [offerForm.serviceId] : [],
        serviceName: offerForm.serviceName.trim() || matchedService?.name || 'All Parlour Services',
        discountType: offerForm.discountType,
        discountValue: offerForm.discountValue ? Number(offerForm.discountValue) : 0,
        minimumAmount: offerForm.minimumAmount ? Number(offerForm.minimumAmount) : 0,
        validFrom: offerForm.validFrom || new Date().toISOString().split('T')[0],
        validUntil: offerForm.validUntil || null,
        description: offerForm.description,
        status: offerForm.status,
      };
      if (offerForm.id) {
        await adminService.updateParlourOffer(offerForm.id, payload);
        setMsg(`Offer "${payload.name}" updated.`);
      } else {
        await adminService.createParlourOffer(payload);
        setMsg(`Offer "${payload.name}" created.`);
      }
      setOfferModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save offer';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 4. PRODUCTS & POS SELL STATE ───────────────────────────────────────────
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    sku: '',
    category: '',
    brand: '',
    costPrice: '',
    sellingPrice: '',
    stockQuantity: '10',
    minStockAlert: '5',
    unit: 'pcs',
    imageUrl: '',
    description: '',
    status: 'active',
  });

  const [sellCart, setSellCart] = useState<
    Array<{ key: string; itemType: 'product' | 'service' | 'package'; itemId: string; name: string; unitPrice: number; quantity: number }>
  >([]);
  const [sellSearch, setSellSearch] = useState('');
  const [sellCatalogTab, setSellCatalogTab] = useState<'ALL' | 'PRODUCT' | 'PACKAGE' | 'SERVICE'>('ALL');
  const [sellCustomerMode, setSellCustomerMode] = useState<'existing' | 'new'>('existing');
  const [sellCustomerId, setSellCustomerId] = useState('');
  const [sellNewCustomer, setSellNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [sellDiscount, setSellDiscount] = useState('0');
  const [sellPaidAmount, setSellPaidAmount] = useState('');
  const [sellPaymentMethod, setSellPaymentMethod] = useState('Cash');
  const [sellNotes, setSellNotes] = useState('');
  const [selling, setSelling] = useState(false);

  const cartSubtotal = sellCart.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const cartDiscountNum = Math.max(0, Math.min(cartSubtotal, Number(sellDiscount || 0)));
  const cartGrandTotal = Math.max(0, cartSubtotal - cartDiscountNum);
  const cartPaidNum =
    sellPaidAmount !== '' ? Math.max(0, Math.min(cartGrandTotal, Number(sellPaidAmount))) : cartGrandTotal;
  const cartBalanceDue = Math.max(0, cartGrandTotal - cartPaidNum);

  function addToSellCart(item: {
    key: string;
    itemType: 'product' | 'service' | 'package';
    itemId: string;
    name: string;
    unitPrice: number;
  }) {
    setSellCart((prev) => {
      const idx = prev.findIndex((x) => x.key === item.key);
      if (idx >= 0) return prev.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + 1 } : x));
      return [...prev, { ...item, quantity: 1 }];
    });
  }

  async function handleCompleteSale(e: React.FormEvent) {
    e.preventDefault();
    if (sellCart.length === 0) {
      setMsg('Add at least 1 product or service to sell.');
      return;
    }
    if (sellCustomerMode === 'new' && (!sellNewCustomer.name.trim() || !sellNewCustomer.phone.trim())) {
      setMsg('Enter Customer Name & Phone to create customer.');
      return;
    }
    setSelling(true);
    try {
      const res = await adminService.sellParlourItems({
        customerId: sellCustomerMode === 'existing' ? sellCustomerId || undefined : undefined,
        newCustomer: sellCustomerMode === 'new' ? sellNewCustomer : undefined,
        items: sellCart.map((c) => ({
          itemType: c.itemType,
          itemId: c.itemId,
          name: c.name,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
        })),
        discountTotal: cartDiscountNum,
        paidAmount: cartPaidNum,
        paymentMethod: sellPaymentMethod,
        notes: sellNotes,
      });
      setSellCart([]);
      setSellCustomerId('');
      setSellNewCustomer({ name: '', phone: '', email: '' });
      setSellCustomerMode('existing');
      setSellDiscount('0');
      setSellPaidAmount('');
      setSellNotes('');
      setMsg(`Bill ${res?.data?.billNumber || ''} generated.`);
      if (res?.data) setViewBill(res.data);
      await onRefresh();
    } catch (err: any) {
      setMsg(err?.message || 'Unable to complete sale');
    } finally {
      setSelling(false);
    }
  }

  function openNewProductModal() {
    setProductForm({
      id: '',
      name: '',
      sku: '',
      category: '',
      brand: '',
      costPrice: '',
      sellingPrice: '',
      stockQuantity: '10',
      minStockAlert: '5',
      unit: 'pcs',
      imageUrl: '',
      description: '',
      status: 'active',
    });
    setProductModalOpen(true);
  }

  function openEditProductModal(p: any) {
    setProductForm({
      id: p.id,
      name: p.name || '',
      sku: p.sku || '',
      category: p.category || 'Beauty Products',
      brand: p.brand || '',
      costPrice: Number(p.costPrice || 0) > 0 ? String(Number(p.costPrice)) : '',
      sellingPrice: Number(p.sellingPrice || 0) > 0 ? String(Number(p.sellingPrice)) : '',
      stockQuantity: String(Number(p.stockQuantity || 0)),
      minStockAlert: String(Number(p.minStockAlert || 5)),
      unit: p.unit || 'pcs',
      imageUrl: p.imageUrl || '',
      description: p.description || '',
      status: p.status || 'active',
    });
    setProductModalOpen(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        sku: productForm.sku || undefined,
        category: productForm.category || 'General',
        brand: productForm.brand,
        costPrice: productForm.costPrice ? Number(productForm.costPrice) : 0,
        sellingPrice: productForm.sellingPrice ? Number(productForm.sellingPrice) : 0,
        stockQuantity: Number(productForm.stockQuantity || 0),
        minStockAlert: Number(productForm.minStockAlert || 5),
        unit: productForm.unit || 'pcs',
        imageUrl: productForm.imageUrl,
        description: productForm.description,
        status: productForm.status,
      };
      if (productForm.id) {
        await adminService.updateParlourProduct(productForm.id, payload);
        setMsg(`Product "${payload.name}" updated.`);
      } else {
        await adminService.createParlourProduct(payload);
        setMsg(`Product "${payload.name}" added.`);
      }
      setProductModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save product';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 5. CUSTOMERS STATE ─────────────────────────────────────────────────────
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    id: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    dateOfBirth: '',
    notes: '',
    status: 'active',
  });
  const [historyModal, setHistoryModal] = useState<any | null>(null);

  function openNewCustomerModal() {
    setFormError('');
    setCustomerForm({ id: '', name: '', phone: '', email: '', address: '', dateOfBirth: '', notes: '', status: 'active' });
    setCustomerModalOpen(true);
  }

  function openEditCustomerModal(c: any) {
    setFormError('');
    setCustomerForm({
      id: c.id,
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      address: formatAddressText(c.address),
      dateOfBirth: c.dateOfBirth ? String(c.dateOfBirth).slice(0, 10) : '',
      notes: c.notes || '',
      status: c.status || 'active',
    });
    setCustomerModalOpen(true);
  }

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: customerForm.name.trim(),
        phone: customerForm.phone.trim(),
        email: customerForm.email,
        address: customerForm.address,
        dateOfBirth: customerForm.dateOfBirth || null,
        notes: customerForm.notes,
        status: customerForm.status,
      };
      if (customerForm.id) {
        await adminService.updateParlourCustomer(customerForm.id, payload);
        setMsg(`Customer "${payload.name}" updated.`);
      } else {
        await adminService.createParlourCustomer(payload);
        setMsg(`Customer "${payload.name}" created.`);
      }
      setCustomerModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save customer';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 6. BILLS & INQUIRIES MODALS ────────────────────────────────────────────
  const [collectBill, setCollectBill] = useState<any | null>(null);
  const [collectAmount, setCollectAmount] = useState('');
  const [collectMethod, setCollectMethod] = useState('Cash');
  const [collectNotes, setCollectNotes] = useState('');
  const [viewBill, setViewBill] = useState<any | null>(null);

  async function handleCollectBillPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!collectBill) return;
    setFormError('');
    setSavingForm(true);
    try {
      await adminService.updateParlourBillPayment(collectBill.id, {
        addAmount: Number(collectAmount || 0),
        paymentMethod: collectMethod,
        notes: collectNotes,
      });
      setMsg(`Payment updated for ${collectBill.billNumber}.`);
      setCollectBill(null);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to update payment';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    id: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    serviceName: '',
    preferredDate: '',
    preferredTime: '',
    budget: '',
    status: 'NEW',
    followUpDate: '',
    notes: '',
  });

  function openNewInquiryModal() {
    setInquiryForm({
      id: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerAddress: '',
      serviceName: services[0]?.name || '',
      preferredDate: '',
      preferredTime: '',
      budget: '',
      status: 'NEW',
      followUpDate: '',
      notes: '',
    });
    setInquiryModalOpen(true);
  }

  function openEditInquiryModal(iq: any) {
    setInquiryForm({
      id: iq.id,
      customerName: iq.customerName || '',
      customerPhone: iq.customerPhone || '',
      customerEmail: iq.customerEmail || '',
      customerAddress: iq.customerAddress || '',
      serviceName: iq.serviceName || '',
      preferredDate: iq.preferredDate || '',
      preferredTime: iq.preferredTime || '',
      budget: iq.budget || '',
      status: iq.status || 'NEW',
      followUpDate: iq.followUpDate || '',
      notes: iq.notes || '',
    });
    setInquiryModalOpen(true);
  }

  async function handleSaveInquiry(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      if (inquiryForm.id) {
        await adminService.updateParlourInquiry(inquiryForm.id, {
          status: inquiryForm.status,
          serviceName: inquiryForm.serviceName,
          preferredDate: inquiryForm.preferredDate,
          preferredTime: inquiryForm.preferredTime,
          budget: inquiryForm.budget,
          followUpDate: inquiryForm.followUpDate,
          notes: inquiryForm.notes,
        });
        setMsg('Inquiry updated.');
      } else {
        await adminService.createParlourInquiry(inquiryForm);
        setMsg('Inquiry saved.');
      }
      setInquiryModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save inquiry';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 7. GALLERY STATE (Photos & Videos via Cloud) ───────────────────────────
  const [galleryFilter, setGalleryFilter] = useState<'ALL' | 'PHOTO' | 'VIDEO' | 'YOUTUBE_VIDEO'>('ALL');
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    id: '',
    mediaType: 'PHOTO' as 'PHOTO' | 'VIDEO' | 'YOUTUBE_VIDEO',
    title: '',
    category: '',
    url: '',
    notes: '',
    status: 'active',
  });

  async function handleGalleryCloudUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const res: any = await adminService.uploadMediaFile(file, 'parlour-gallery');
      const url = res?.url || res?.data?.url || '';
      if (url) {
        const isVideo = file.type.startsWith('video/');
        setGalleryForm((prev) => ({
          ...prev,
          mediaType: isVideo ? 'VIDEO' : 'PHOTO',
          url,
          title: prev.title || file.name.replace(/\.[^.]+$/, ''),
        }));
        setMsg(`${isVideo ? 'Video' : 'Photo'} uploaded to Cloud!`);
      }
    } catch (err: any) {
      setMsg(err?.message || 'Cloud upload failed');
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  }

  async function handleSaveGallery(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      if (galleryForm.id) {
        await adminService.updateParlourGalleryItem(galleryForm.id, galleryForm);
        setMsg('Gallery item updated.');
      } else {
        await adminService.createParlourGalleryItem(galleryForm);
        setMsg('Added to Parlour Gallery.');
      }
      setGalleryModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save gallery item';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  const visibleGallery = useMemo(
    () => galleryItems.filter((g) => galleryFilter === 'ALL' || g.mediaType === galleryFilter),
    [galleryItems, galleryFilter],
  );

  // ── 8. ACCESSORIES & EQUIPMENT EXPENSE LEDGER ──────────────────────────────
  const [accessoryModalOpen, setAccessoryModalOpen] = useState(false);
  const [accessoryForm, setAccessoryForm] = useState({
    id: '',
    name: '',
    category: 'Equipment',
    quantity: '1',
    basePrice: '',
    discountAmount: '',
    deliveryCharge: '',
    additionalExpense: '',
    purchasedFrom: '',
    description: '',
    imageUrl: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    condition: 'good',
    status: 'active',
  });

  const accNetPreview = useMemo(() => {
    const qty = Math.max(1, Number(accessoryForm.quantity || 1));
    const base = Math.max(0, Number(accessoryForm.basePrice || 0));
    const disc = Math.max(0, Number(accessoryForm.discountAmount || 0));
    const deliv = Math.max(0, Number(accessoryForm.deliveryCharge || 0));
    const extra = Math.max(0, Number(accessoryForm.additionalExpense || 0));
    return Math.max(0, base * qty - disc + deliv + extra);
  }, [accessoryForm]);

  function openNewAccessoryModal() {
    setFormError('');
    setAccessoryForm({
      id: '',
      name: '',
      category: 'Equipment',
      quantity: '1',
      basePrice: '',
      discountAmount: '',
      deliveryCharge: '',
      additionalExpense: '',
      purchasedFrom: '',
      description: '',
      imageUrl: '',
      purchaseDate: new Date().toISOString().slice(0, 10),
      condition: 'good',
      status: 'active',
    });
    setAccessoryModalOpen(true);
  }

  function openEditAccessoryModal(a: any) {
    setFormError('');
    setAccessoryForm({
      id: a.id,
      name: a.name || '',
      category: a.category || 'Equipment',
      quantity: String(a.quantity || 1),
      basePrice: Number(a.basePrice || 0) > 0 ? String(Number(a.basePrice)) : '',
      discountAmount: Number(a.discountAmount || 0) > 0 ? String(Number(a.discountAmount)) : '',
      deliveryCharge: Number(a.deliveryCharge || 0) > 0 ? String(Number(a.deliveryCharge)) : '',
      additionalExpense: Number(a.additionalExpense || 0) > 0 ? String(Number(a.additionalExpense)) : '',
      purchasedFrom: a.purchasedFrom || '',
      description: a.description || '',
      imageUrl: a.imageUrl || '',
      purchaseDate: a.purchaseDate || new Date().toISOString().slice(0, 10),
      condition: a.condition || 'good',
      status: a.status || 'active',
    });
    setAccessoryModalOpen(true);
  }

  async function handleSaveAccessory(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: accessoryForm.name.trim(),
        category: accessoryForm.category || 'Equipment',
        quantity: Math.max(1, Number(accessoryForm.quantity || 1)),
        basePrice: accessoryForm.basePrice ? Number(accessoryForm.basePrice) : 0,
        discountAmount: accessoryForm.discountAmount ? Number(accessoryForm.discountAmount) : 0,
        deliveryCharge: accessoryForm.deliveryCharge ? Number(accessoryForm.deliveryCharge) : 0,
        additionalExpense: accessoryForm.additionalExpense ? Number(accessoryForm.additionalExpense) : 0,
        purchasedFrom: accessoryForm.purchasedFrom.trim(),
        description: accessoryForm.description,
        imageUrl: accessoryForm.imageUrl,
        purchaseDate: accessoryForm.purchaseDate,
        condition: accessoryForm.condition,
        status: accessoryForm.status,
      };
      if (accessoryForm.id) {
        await adminService.updateParlourAccessory(accessoryForm.id, payload);
        setMsg(`Accessory "${payload.name}" updated.`);
      } else {
        await adminService.createParlourAccessory(payload);
        setMsg(`Accessory "${payload.name}" saved.`);
      }
      setAccessoryModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save accessory';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 9. PURCHASE PLAN & MAINTENANCE TRACKER ─────────────────────────────────
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [purchaseForm, setPurchaseForm] = useState({
    id: '',
    itemName: '',
    requestType: 'NEW_PRODUCT',
    reason: '',
    linkedItemId: '',
    linkedItemName: '',
    quantity: '1',
    vendorName: '',
    estimatedCost: '',
    actualCost: '',
    discountAmount: '',
    extraCharge: '',
    priority: 'MEDIUM',
    targetDate: new Date().toISOString().slice(0, 10),
    notes: '',
    status: 'PENDING',
  });

  function openNewPurchaseModal(preset?: Partial<typeof purchaseForm>) {
    setFormError('');
    setPurchaseForm({
      id: '',
      itemName: '',
      requestType: 'NEW_PRODUCT',
      reason: '',
      linkedItemId: '',
      linkedItemName: '',
      quantity: '1',
      vendorName: '',
      estimatedCost: '',
      actualCost: '',
      discountAmount: '',
      extraCharge: '',
      priority: 'MEDIUM',
      targetDate: new Date().toISOString().slice(0, 10),
      notes: '',
      status: 'PENDING',
      ...preset,
    });
    setPurchaseModalOpen(true);
  }

  function openEditPurchaseModal(p: any) {
    setFormError('');
    setPurchaseForm({
      id: p.id,
      itemName: p.itemName || '',
      requestType: p.requestType || 'NEW_PRODUCT',
      reason: p.reason || '',
      linkedItemId: p.linkedItemId || '',
      linkedItemName: p.linkedItemName || '',
      quantity: String(p.quantity || 1),
      vendorName: p.vendorName || '',
      estimatedCost: Number(p.estimatedCost || 0) > 0 ? String(Number(p.estimatedCost)) : '',
      actualCost: Number(p.actualCost || 0) > 0 ? String(Number(p.actualCost)) : '',
      discountAmount: Number(p.discountAmount || 0) > 0 ? String(Number(p.discountAmount)) : '',
      extraCharge: Number(p.extraCharge || 0) > 0 ? String(Number(p.extraCharge)) : '',
      priority: p.priority || 'MEDIUM',
      targetDate: p.targetDate || new Date().toISOString().slice(0, 10),
      notes: p.notes || '',
      status: p.status || 'PENDING',
    });
    setPurchaseModalOpen(true);
  }

  async function handleSavePurchase(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        itemName: purchaseForm.itemName.trim(),
        requestType: purchaseForm.requestType,
        reason: purchaseForm.reason.trim(),
        linkedItemId: purchaseForm.linkedItemId,
        linkedItemName: purchaseForm.linkedItemName,
        quantity: Math.max(1, Number(purchaseForm.quantity || 1)),
        vendorName: purchaseForm.vendorName.trim(),
        estimatedCost: purchaseForm.estimatedCost ? Number(purchaseForm.estimatedCost) : 0,
        actualCost: purchaseForm.actualCost ? Number(purchaseForm.actualCost) : 0,
        discountAmount: purchaseForm.discountAmount ? Number(purchaseForm.discountAmount) : 0,
        extraCharge: purchaseForm.extraCharge ? Number(purchaseForm.extraCharge) : 0,
        priority: purchaseForm.priority,
        targetDate: purchaseForm.targetDate,
        notes: purchaseForm.notes,
        status: purchaseForm.status,
      };
      if (purchaseForm.id) {
        await adminService.updateParlourPurchase(purchaseForm.id, payload);
        setMsg(`Purchase/maintenance "${payload.itemName}" updated.`);
      } else {
        await adminService.createParlourPurchase(payload);
        setMsg(`Purchase/maintenance "${payload.itemName}" added.`);
      }
      setPurchaseModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save purchase entry';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* 1. PARLOUR DASHBOARD */}
      {activeTab === 'parlour-dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Categories', value: stats.categoriesCount ?? categories.length, sub: 'Dynamic DB groups', tab: 'parlour-categories' as ParlourTabKey },
              { label: 'Packages', value: stats.packagesCount ?? packages.length, sub: `${packages.filter((p) => p.status === 'active').length} active plans`, tab: 'parlour-packages' as ParlourTabKey },
              { label: 'Services', value: stats.servicesCount ?? services.length, sub: `${stats.activeServicesCount ?? services.filter((s) => s.status === 'active').length} active`, tab: 'parlour-services' as ParlourTabKey },
              { label: 'Offers', value: stats.activeOffersCount ?? offers.length, sub: `${stats.expiredOffersCount ?? 0} expired`, tab: 'parlour-offers' as ParlourTabKey },
              { label: 'Products', value: stats.productsCount ?? products.length, sub: `${stats.lowStockCount ?? 0} low stock`, tab: 'parlour-products' as ParlourTabKey },
              { label: 'Collected', value: `₹${Number(stats.totalCollected || 0).toLocaleString('en-IN')}`, sub: `Due ₹${Number(stats.totalBalanceDue || 0).toLocaleString('en-IN')}`, tab: 'parlour-bills' as ParlourTabKey },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => onSelectTab(k.tab)}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left cursor-pointer hover:border-indigo-400 transition"
              >
                <span className="text-[10.5px] font-bold uppercase text-slate-500">{k.label}</span>
                <p className="mono-num mt-1 text-xl font-bold text-[#0F172A] m-0">{k.value}</p>
                <span className="mt-0.5 block text-[11px] text-slate-500">{k.sub}</span>
              </button>
            ))}
          </div>

          {/* Parlour Home: Live Services & Packages Showcase with Full Price & Discount */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Active Services &amp; Pricing</h3>
                <button type="button" onClick={() => onSelectTab('parlour-services')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  Manage All ({services.length}) →
                </button>
              </div>
              <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                {services.length === 0 ? (
                  <p className="text-xs text-slate-500">No services added yet.</p>
                ) : (
                  services.slice(0, 6).map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-[#0F172A] m-0 truncate">{s.name}</p>
                        <p className="text-[11px] text-slate-500 m-0 truncate">
                          {s.category?.name || 'Service'} • {s.durationMinutes || 45}m
                          {Array.isArray(s.options) && s.options.length > 0 ? ` • ${s.options.length} options` : ''}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <PriceCutDisplay price={s.price} discountPrice={s.discountPrice} align="right" size="xs" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Active Packages &amp; Plans</h3>
                <button type="button" onClick={() => onSelectTab('parlour-packages')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  Manage All ({packages.length}) →
                </button>
              </div>
              <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                {packages.length === 0 ? (
                  <p className="text-xs text-slate-500">No packages created yet.</p>
                ) : (
                  packages.slice(0, 6).map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200/70 bg-indigo-50/40 px-3 py-2.5 text-xs">
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-[#0F172A] m-0 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 m-0 truncate">
                          {(p.includedServices || []).length} services • {p.validityDays || 90}d valid
                        </p>
                      </div>
                      <div className="shrink-0">
                        <PriceCutDisplay price={p.price} discountPrice={p.discountPrice} originalPrice={p.originalPrice} align="right" size="xs" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Recent Bills</h3>
                <button type="button" onClick={() => onSelectTab('parlour-bills')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  View All →
                </button>
              </div>
              <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                {bills.length === 0 ? (
                  <p className="text-xs text-slate-500">No bills recorded yet.</p>
                ) : (
                  bills.slice(0, 6).map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
                      <div>
                        <p className="font-bold text-[#0F172A] m-0">{b.billNumber} • {b.customerName}</p>
                        <p className="text-[11px] text-slate-500 m-0">{b.paymentMethod} • {formatDateShort(b.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="mono-num font-bold text-emerald-700 m-0">₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}</p>
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          b.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : b.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {b.paymentStatus}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Recent Inquiries</h3>
                <button type="button" onClick={() => onSelectTab('parlour-inquiries')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  View All →
                </button>
              </div>
              <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                {inquiries.length === 0 ? (
                  <p className="text-xs text-slate-500">No inquiries yet.</p>
                ) : (
                  inquiries.slice(0, 6).map((iq) => (
                    <div key={iq.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-[#0F172A] m-0 truncate">{iq.customerName} ({iq.customerPhone || 'No phone'})</p>
                        <p className="text-[11px] text-slate-500 m-0 truncate">{iq.serviceName}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-800">
                        {iq.status || 'NEW'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1b. DYNAMIC CATEGORIES LIST */}
      {activeTab === 'parlour-categories' && (
        <ModernDataList
          title="Service Categories"
          rows={categories}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name} ${c.slug || ''} ${c.description || ''}`}
          filterOptions={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          getFilterValue={(c) => String(c.status || 'active').toLowerCase()}
          headerRight={
            <button type="button" onClick={openNewCategoryModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Category
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Category Name & Description',
              sortValue: (c) => c.name,
              render: (c) => (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                    <FolderTree size={15} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#09090B]">{c.name}</span>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">
                        {c.servicesCount ?? services.filter((s) => s.categoryId === c.id).length} services
                      </span>
                    </div>
                    {c.description && <p className="text-[11px] text-zinc-500 m-0 mt-0.5">{c.description}</p>}
                  </div>
                </div>
              ),
            },
            {
              key: 'sortOrder',
              label: 'Order',
              align: 'center',
              sortValue: (c) => Number(c.sortOrder || 0),
              render: (c) => <span className="mono-num font-bold text-zinc-700">#{c.sortOrder ?? 0}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (c) => (
                <select
                  value={String(c.status || 'active').toLowerCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourCategory(c.id, { status: nextStatus });
                      return `${c.name} marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditCategoryModal(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Category "${c.name}"?`,
                        description: 'This removes the category from your database. Any linked services must be reassigned first.',
                        onConfirm: async () => {
                          await adminService.deleteParlourCategory(c.id);
                          setMsg(`Deleted category "${c.name}"`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 2. PACKAGES / PLANS LIST (BUNDLED MULTI-SERVICES + OPTIONS + FEATURES) */}
      {activeTab === 'parlour-packages' && (
        <ModernDataList
          title="Packages & Plans"
          rows={packages}
          getRowId={(p) => p.id}
          onViewRow={(p) => setViewPackage(p)}
          searchKeys={(p) =>
            `${p.name} ${p.description || ''} ${(p.includedServices || []).map((srv: any) => srv.name).join(' ')} ${(p.features || []).join(' ')}`
          }
          filterOptions={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          getFilterValue={(p) => String(p.status || 'active').toLowerCase()}
          headerRight={
            <button type="button" onClick={openNewPackageModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Package
            </button>
          }
          columns={[
            {
              key: 'image',
              label: 'Image',
              render: (p) =>
                p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="h-12 w-12 rounded-xl border border-zinc-200 object-cover shrink-0" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                    <Layers size={18} />
                  </div>
                ),
            },
            {
              key: 'name',
              label: 'Package',
              sortValue: (p) => p.name,
              render: (p) => (
                <div className="min-w-0">
                  <div className="font-bold text-[#09090B]">{p.name}</div>
                  <div className="mt-0.5 text-[11px] font-semibold text-indigo-700">
                    {(p.includedServices || []).length} Included Service{(p.includedServices || []).length === 1 ? '' : 's'}
                  </div>
                </div>
              ),
            },
            {
              key: 'duration',
              label: 'Duration / Validity',
              align: 'center',
              sortValue: (p) => Number(p.durationMinutes || 120),
              render: (p) => (
                <span className="mono-num text-xs font-semibold text-zinc-700 whitespace-nowrap">
                  {p.durationMinutes || 120}m • {p.validityDays || 90}d
                </span>
              ),
            },
            {
              key: 'price',
              label: 'Price & Discount',
              align: 'right',
              sortValue: (p) => resolveServicePricing(p.price, p.discountPrice, p.originalPrice).finalPrice,
              render: (p) => (
                <PriceCutDisplay price={p.price} discountPrice={p.discountPrice} originalPrice={p.originalPrice} align="right" size="sm" />
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <select
                  value={String(p.status || 'active').toLowerCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourPackage(p.id, { status: nextStatus });
                      return `${p.name} marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditPackageModal(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Package "${p.name}"?`,
                        description: 'Are you sure you want to delete this parlour package from the database?',
                        onConfirm: async () => {
                          await adminService.deleteParlourPackage(p.id);
                          setMsg(`Deleted package "${p.name}"`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    title="Delete Package"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 3. SERVICES LIST (FULL SERVICE DETAILS: IMAGE, PRICE, OPTIONS, FEATURES) */}
      {activeTab === 'parlour-services' && (
        <ModernDataList
          title="Services"
          rows={services}
          getRowId={(s) => s.id}
          onViewRow={(s) => setViewService(s)}
          searchKeys={(s) => `${s.name} ${s.category?.name || ''} ${s.description || ''} ${(s.features || []).join(' ')}`}
          filterOptions={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          getFilterValue={(s) => String(s.status || 'active').toLowerCase()}
          headerRight={
            <button type="button" onClick={openNewServiceModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Service
            </button>
          }
          columns={[
            {
              key: 'image',
              label: 'Image',
              render: (s) =>
                s.imageUrl ? (
                  <img src={s.imageUrl} alt={s.name} className="h-12 w-12 rounded-xl border border-zinc-200 object-cover shrink-0" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-rose-50 text-rose-700">
                    <Scissors size={18} />
                  </div>
                ),
            },
            {
              key: 'name',
              label: 'Service & Category',
              sortValue: (s) => s.name,
              render: (s) => (
                <div className="min-w-0">
                  <div className="font-bold text-[#09090B]">{s.name}</div>
                  {s.category?.name && (
                    <span className="mt-1 inline-block rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      {s.category.name}
                    </span>
                  )}
                </div>
              ),
            },
            {
              key: 'duration',
              label: 'Duration',
              align: 'center',
              sortValue: (s) => Number(s.durationMinutes || 45),
              render: (s) => (
                <span className="mono-num text-xs font-semibold text-zinc-700 whitespace-nowrap">
                  {s.durationMinutes || 45} min
                </span>
              ),
            },
            {
              key: 'price',
              label: 'Price & Discount',
              align: 'right',
              sortValue: (s) => resolveServicePricing(s.price, s.discountPrice).finalPrice,
              render: (s) => (
                <PriceCutDisplay price={s.price} discountPrice={s.discountPrice} align="right" size="sm" />
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (s) => (
                <select
                  value={String(s.status || 'active').toLowerCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourService(s.id, { status: nextStatus });
                      return `${s.name} marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (s) => (
                <div className="inline-flex items-center gap-1.5">
                  <button type="button" onClick={() => openEditServiceModal(s)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Service "${s.name}"?`,
                        description: 'Are you sure you want to permanently remove this service?',
                        onConfirm: async () => {
                          await adminService.deleteParlourService(s.id);
                          setMsg(`Deleted "${s.name}"`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 4. OFFERS LIST */}
      {activeTab === 'parlour-offers' && (
        <ModernDataList
          title="Offers"
          rows={offers}
          getRowId={(o) => o.id}
          searchKeys={(o) => `${o.name} ${o.serviceName || ''} ${o.description || ''}`}
          filterOptions={[
            { value: 'active', label: 'Active' },
            { value: 'expired', label: 'Expired' },
            { value: 'scheduled', label: 'Scheduled' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          getFilterValue={(o) => o.effectiveStatus || 'active'}
          headerRight={
            <button type="button" onClick={openNewOfferModal} className={btnPrimaryCls}>
              <Plus size={14} /> Create Offer
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Offer & Service Name',
              sortValue: (o) => o.name,
              render: (o) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{o.name}</p>
                  <p className="text-[11px] text-indigo-700 font-semibold m-0 mt-0.5">{o.serviceName || 'All Services'}</p>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Price Option',
              render: (o) => {
                const v = Number(o.discountValue || 0);
                if (o.discountType === 'optional' || v <= 0) {
                  return <span className="text-[11px] font-semibold text-zinc-500">Optional</span>;
                }
                const txt =
                  o.discountType === 'percentage'
                    ? `${v}% OFF`
                    : o.discountType === 'fixed_price'
                      ? `₹${v.toLocaleString('en-IN')}`
                      : `₹${v.toLocaleString('en-IN')} OFF`;
                return <span className="mono-num font-bold text-emerald-700">{txt}</span>;
              },
            },
            {
              key: 'dates',
              label: 'From → To',
              render: (o) => (
                <div className="text-[11px] text-zinc-600">
                  {formatDateShort(o.validFrom)} → {o.validUntil ? formatDateShort(o.validUntil) : 'Open'}
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (o) => (
                <div className="inline-flex items-center gap-1.5">
                  <select
                    value={String(o.status || 'active').toLowerCase()}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      void runAction(async () => {
                        await adminService.updateParlourOffer(o.id, { status: nextStatus });
                        return `${o.name} updated.`;
                      });
                    }}
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  {o.isExpired && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">Expired</span>
                  )}
                </div>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (o) => (
                <div className="inline-flex items-center gap-1.5">
                  <button type="button" onClick={() => openEditOfferModal(o)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Offer "${o.name}"?`,
                        description: 'Are you sure you want to delete this offer?',
                        onConfirm: async () => {
                          await adminService.deleteParlourOffer(o.id);
                          setMsg(`Deleted "${o.name}"`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 5. PRODUCTS LIST (SEPARATE FROM SELL TAB) */}
      {activeTab === 'parlour-products' && (
        <ModernDataList
          title="Products"
          rows={products}
          getRowId={(p) => p.id}
          searchKeys={(p) => `${p.name} ${p.sku || ''} ${p.brand || ''} ${p.category || ''}`}
          filterOptions={[
            { value: 'IN_STOCK', label: 'In Stock' },
            { value: 'LOW', label: 'Low Stock' },
            { value: 'OUT', label: 'Out of Stock' },
          ]}
          getFilterValue={(p) => {
            const q = Number(p.stockQuantity || 0);
            const min = Number(p.minStockAlert || 5);
            return q <= 0 ? 'OUT' : q <= min ? 'LOW' : 'IN_STOCK';
          }}
          headerRight={
            <button type="button" onClick={openNewProductModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Product
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Product',
              sortValue: (p) => p.name,
              render: (p) => (
                <div className="flex items-center gap-2.5">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-10 w-10 rounded-lg border border-zinc-200 object-cover shrink-0" />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500">
                      <ShoppingBag size={15} />
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-[#09090B] m-0">{p.name}</p>
                    <p className="text-[11px] text-zinc-500 m-0">{p.sku || 'SKU'} • {p.brand || p.category}</p>
                  </div>
                </div>
              ),
            },
            {
              key: 'stock',
              label: 'Stock',
              align: 'center',
              sortValue: (p) => Number(p.stockQuantity || 0),
              render: (p) => {
                const q = Number(p.stockQuantity || 0);
                const low = q <= Number(p.minStockAlert || 5);
                return (
                  <span className={`mono-num rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    q <= 0 ? 'bg-rose-100 text-rose-800' : low ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {q} {p.unit || 'pcs'}
                  </span>
                );
              },
            },
            {
              key: 'price',
              label: 'Price',
              align: 'right',
              sortValue: (p) => Number(p.sellingPrice || 0),
              render: (p) =>
                Number(p.sellingPrice || 0) > 0 ? (
                  <span className="mono-num font-bold text-[#09090B]">₹{Number(p.sellingPrice).toLocaleString('en-IN')}</span>
                ) : (
                  <span className="text-[11px] text-zinc-500">Optional</span>
                ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <select
                  value={String(p.status || 'active').toLowerCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourProduct(p.id, { status: nextStatus });
                      return `${p.name} marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await adminService.updateParlourProduct(p.id, { stockQuantity: Number(p.stockQuantity || 0) + 5 });
                        return `+5 stock added to ${p.name}`;
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    +5
                  </button>
                  <button type="button" onClick={() => openEditProductModal(p)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Product "${p.name}"?`,
                        description: 'This deletes the product from inventory.',
                        onConfirm: async () => {
                          await adminService.deleteParlourProduct(p.id);
                          setMsg(`Deleted "${p.name}"`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 6. DEDICATED SELL TAB (MULTI-SELECT PRODUCTS, PACKAGES & SERVICES + FULL BILL) */}
      {activeTab === 'parlour-sell' && (
        <div className="grid gap-4 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={sellSearch}
                  onChange={(e) => setSellSearch(e.target.value)}
                  placeholder="Search products, packages or services..."
                  className={`${inputCls} pl-8`}
                />
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                {(['ALL', 'PRODUCT', 'PACKAGE', 'SERVICE'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSellCatalogTab(t)}
                    className={`rounded-lg px-2.5 py-1.5 font-bold border-0 cursor-pointer ${
                      sellCatalogTab === t ? 'bg-[#09090B] text-white' : 'bg-transparent text-slate-600'
                    }`}
                  >
                    {t === 'ALL' ? 'All' : t === 'PRODUCT' ? `Products (${products.length})` : t === 'PACKAGE' ? `Packages (${packages.length})` : `Services (${services.length})`}
                  </button>
                ))}
              </div>
            </div>

            {(sellCatalogTab === 'ALL' || sellCatalogTab === 'PRODUCT') && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0F172A] m-0">Select Products (Multi-Select)</h3>
                  <span className="text-[11px] font-semibold text-slate-500">{products.length} items</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 max-h-[310px] overflow-y-auto pr-1">
                  {products
                    .filter((p) => {
                      const q = sellSearch.trim().toLowerCase();
                      if (!q) return true;
                      return `${p.name} ${p.brand || ''} ${p.category || ''} ${p.sku || ''}`.toLowerCase().includes(q);
                    })
                    .map((p) => {
                      const cartItem = sellCart.find((c) => c.key === `product:${p.id}`);
                      const isSelected = Boolean(cartItem);
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition ${
                            isSelected ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.name} className="h-10 w-10 rounded-lg object-cover shrink-0 border border-slate-200" />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500">
                                <ShoppingBag size={15} />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                {isSelected && (
                                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                                    <Check size={10} />
                                  </span>
                                )}
                                <p className="font-bold text-[#09090B] m-0 truncate">{p.name}</p>
                              </div>
                              <p className="text-[10.5px] text-slate-500 m-0">
                                Stock: {Number(p.stockQuantity || 0)} • ₹{Number(p.sellingPrice || 0).toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                          {isSelected && cartItem ? (
                            <div className="inline-flex items-center gap-1 shrink-0 rounded-lg bg-white border border-indigo-200 px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSellCart((prev) =>
                                    prev.map((x) => (x.key === cartItem.key ? { ...x, quantity: x.quantity - 1 } : x)).filter((x) => x.quantity > 0),
                                  )
                                }
                                className="h-5 w-5 rounded border-0 bg-slate-100 font-bold text-[#09090B] cursor-pointer"
                              >
                                -
                              </button>
                              <span className="mono-num w-4 text-center font-bold text-indigo-700">{cartItem.quantity}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSellCart((prev) =>
                                    prev.map((x) => (x.key === cartItem.key ? { ...x, quantity: x.quantity + 1 } : x)),
                                  )
                                }
                                className="h-5 w-5 rounded border-0 bg-indigo-600 font-bold text-white cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                addToSellCart({
                                  key: `product:${p.id}`,
                                  itemType: 'product',
                                  itemId: p.id,
                                  name: p.name,
                                  unitPrice: Number(p.sellingPrice || 0),
                                })
                              }
                              className="shrink-0 rounded-lg bg-[#09090B] border-0 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-zinc-800"
                            >
                              + Select
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {(sellCatalogTab === 'ALL' || sellCatalogTab === 'PACKAGE') && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0F172A] m-0">Select Packages / Plans (Multi-Select)</h3>
                  <span className="text-[11px] font-semibold text-slate-500">{packages.length} plans</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 max-h-[210px] overflow-y-auto pr-1">
                  {packages
                    .filter((p) => !sellSearch.trim() || `${p.name} ${p.description || ''}`.toLowerCase().includes(sellSearch.trim().toLowerCase()))
                    .map((p) => {
                      const cartItem = sellCart.find((c) => c.key === `package:${p.id}`);
                      const isSelected = Boolean(cartItem);
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                            isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-indigo-200/70 bg-indigo-50/35'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#09090B] m-0 truncate">{p.name}</p>
                            <p className="text-[10.5px] text-slate-500 m-0">
                              {formatOptionalPrice(p.discountPrice, p.price) || 'Custom Price'}
                              {Array.isArray(p.includedServices) && p.includedServices.length > 0
                                ? ` • ${p.includedServices.length} services`
                                : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToSellCart({
                                key: `package:${p.id}`,
                                itemType: 'package',
                                itemId: p.id,
                                name: p.name,
                                unitPrice: Number(p.discountPrice || p.price || 0),
                              })
                            }
                            className={`shrink-0 rounded-lg border-0 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer ${
                              isSelected ? 'bg-indigo-700' : 'bg-indigo-600'
                            }`}
                          >
                            {isSelected && cartItem ? `Selected (${cartItem.quantity}) +` : '+ Select'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {(sellCatalogTab === 'ALL' || sellCatalogTab === 'SERVICE') && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0F172A] m-0">Select Services (Multi-Select)</h3>
                  <span className="text-[11px] font-semibold text-slate-500">{services.length} services</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 max-h-[220px] overflow-y-auto pr-1">
                  {services
                    .filter((s) => !sellSearch.trim() || `${s.name} ${s.category?.name || ''}`.toLowerCase().includes(sellSearch.trim().toLowerCase()))
                    .map((s) => {
                      const cartItem = sellCart.find((c) => c.key === `service:${s.id}`);
                      const isSelected = Boolean(cartItem);
                      return (
                        <div
                          key={s.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                            isSelected ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-rose-50/35'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#09090B] m-0 truncate">{s.name}</p>
                            <p className="text-[10.5px] text-slate-500 m-0">
                              {formatOptionalPrice(s.discountPrice, s.price) || 'Custom Price'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToSellCart({
                                key: `service:${s.id}`,
                                itemType: 'service',
                                itemId: s.id,
                                name: s.name,
                                unitPrice: Number(s.discountPrice || s.price || 0),
                              })
                            }
                            className={`shrink-0 rounded-lg border-0 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer ${
                              isSelected ? 'bg-rose-700' : 'bg-rose-600'
                            }`}
                          >
                            {isSelected && cartItem ? `Selected (${cartItem.quantity}) +` : '+ Select'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleCompleteSale} className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0F172A] m-0 flex items-center gap-1.5">
                <Receipt size={15} /> Sell Bill ({sellCart.reduce((s, it) => s + it.quantity, 0)} items)
              </h3>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSellCustomerMode('existing')}
                  className={`rounded-md px-2 py-1 font-bold border-0 cursor-pointer ${
                    sellCustomerMode === 'existing' ? 'bg-[#09090B] text-white' : 'bg-transparent text-slate-600'
                  }`}
                >
                  Choose Customer
                </button>
                <button
                  type="button"
                  onClick={() => setSellCustomerMode('new')}
                  className={`rounded-md px-2 py-1 font-bold border-0 cursor-pointer inline-flex items-center gap-1 ${
                    sellCustomerMode === 'new' ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-600'
                  }`}
                >
                  <UserPlus size={11} /> Create Customer
                </button>
              </div>
            </div>

            {sellCustomerMode === 'existing' ? (
              <select value={sellCustomerId} onChange={(e) => setSellCustomerId(e.target.value)} className={inputCls}>
                <option value="">Walk-in Customer (or pick customer)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-2">
                <input
                  required
                  placeholder="Customer Name *"
                  value={sellNewCustomer.name}
                  onChange={(e) => setSellNewCustomer({ ...sellNewCustomer, name: e.target.value })}
                  className={inputCls}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Phone *"
                    value={sellNewCustomer.phone}
                    onChange={(e) => setSellNewCustomer({ ...sellNewCustomer, phone: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="email"
                    placeholder="Email (Optional)"
                    value={sellNewCustomer.email}
                    onChange={(e) => setSellNewCustomer({ ...sellNewCustomer, email: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 max-h-[220px] overflow-y-auto">
              {sellCart.length === 0 ? (
                <p className="text-center text-xs text-slate-500 m-0 py-4">Add items from the left to bill.</p>
              ) : (
                sellCart.map((it) => (
                  <div key={it.key} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2 border border-slate-200 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#09090B] truncate">{it.name}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] text-slate-500">Rate ₹</span>
                        <input
                          type="number"
                          min={0}
                          value={it.unitPrice}
                          onChange={(e) =>
                            setSellCart((prev) =>
                              prev.map((x) => (x.key === it.key ? { ...x, unitPrice: Math.max(0, Number(e.target.value || 0)) } : x)),
                            )
                          }
                          className="w-16 rounded border border-zinc-300 px-1.5 py-0.5 text-[11px] font-bold"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSellCart((prev) =>
                            prev.map((x) => (x.key === it.key ? { ...x, quantity: x.quantity - 1 } : x)).filter((x) => x.quantity > 0),
                          )
                        }
                        className="h-6 w-6 rounded border border-zinc-300 bg-zinc-50 font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="mono-num w-5 text-center font-bold">{it.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSellCart((prev) => prev.map((x) => (x.key === it.key ? { ...x, quantity: x.quantity + 1 } : x)))
                        }
                        className="h-6 w-6 rounded border border-zinc-300 bg-zinc-50 font-bold cursor-pointer"
                      >
                        +
                      </button>
                      <span className="mono-num w-14 text-right font-bold">₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Discount ₹</label>
                <input type="number" min={0} value={sellDiscount} onChange={(e) => setSellDiscount(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Payment Mode</label>
                <select value={sellPaymentMethod} onChange={(e) => setSellPaymentMethod(e.target.value)} className={inputCls}>
                  {['Cash', 'UPI', 'Card', 'Bank', 'Credit/Due'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Paid Amount ₹</label>
                <input
                  type="number"
                  min={0}
                  max={cartGrandTotal}
                  placeholder={String(cartGrandTotal)}
                  value={sellPaidAmount}
                  onChange={(e) => setSellPaidAmount(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Note</label>
                <input placeholder="Optional" value={sellNotes} onChange={(e) => setSellNotes(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div className="rounded-xl bg-[#09090B] p-3 text-white text-xs space-y-1">
              <div className="flex justify-between">
                <span>Grand Total:</span>
                <strong className="mono-num">₹{cartGrandTotal.toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex justify-between text-emerald-300">
                <span>Paying Now:</span>
                <strong className="mono-num">₹{cartPaidNum.toLocaleString('en-IN')}</strong>
              </div>
              {cartBalanceDue > 0 && (
                <div className="flex justify-between text-amber-300">
                  <span>Balance Due:</span>
                  <strong className="mono-num">₹{cartBalanceDue.toLocaleString('en-IN')}</strong>
                </div>
              )}
            </div>

            <button type="submit" disabled={selling || sellCart.length === 0} className="w-full rounded-xl bg-indigo-600 border-0 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-indigo-700 disabled:opacity-50">
              {selling ? 'Saving Bill...' : 'Complete Sell'}
            </button>
          </form>
        </div>
      )}

      {/* 7. CUSTOMERS LIST (SIMPLE ENTRIES ONLY — NO CRM BLOAT) */}
      {activeTab === 'parlour-customers' && (
        <ModernDataList
          title="Customers"
          rows={customers}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''} ${formatAddressText(c.address)}`}
          filterOptions={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          getFilterValue={(c) => String(c.status || 'active').toLowerCase()}
          headerRight={
            <button type="button" onClick={openNewCustomerModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Customer
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Customer',
              sortValue: (c) => c.name,
              render: (c) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{c.name}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{c.email || formatAddressText(c.address) || c.customerId}</p>
                </div>
              ),
            },
            { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold text-[#09090B]">{c.phone}</span> },
            { key: 'visits', label: 'Bills', align: 'center', render: (c) => <span className="mono-num font-bold">{c.billsCount ?? c.totalVisits ?? 0}</span> },
            {
              key: 'spend',
              label: 'Total Paid',
              align: 'right',
              sortValue: (c) => Number(c.totalSpend || 0),
              render: (c) => <span className="mono-num font-bold text-emerald-700">₹{Number(c.totalSpend || 0).toLocaleString('en-IN')}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (c) => (
                <select
                  value={String(c.status || 'active').toLowerCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourCustomer(c.id, { status: nextStatus });
                      return `${c.name} marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <div className="inline-flex items-center gap-1.5">
                  {c.phone && (
                    <a href={`tel:${String(c.phone).replace(/[^+\d]/g, '')}`} className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-1.5 text-emerald-700 no-underline">
                      <PhoneCall size={12} />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        const res = await adminService.getParlourCustomerHistory(c.id);
                        setHistoryModal(res.data || { customer: c, bills: [] });
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <Eye size={11} /> History
                  </button>
                  <button type="button" onClick={() => openEditCustomerModal(c)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Customer "${c.name}"?`,
                        description: 'Remove this customer record permanently?',
                        onConfirm: async () => {
                          await adminService.deleteParlourCustomer(c.id);
                          setMsg(`Deleted customer ${c.name}`);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 8. BILLS & PAYMENTS */}
      {activeTab === 'parlour-bills' && (
        <ModernDataList
          title="Bills & Payments"
          rows={bills}
          getRowId={(b) => b.id}
          searchKeys={(b) => `${b.billNumber} ${b.customerName} ${b.customerPhone || ''} ${b.paymentMethod} ${b.paymentStatus}`}
          filterOptions={[
            { value: 'paid', label: 'Paid' },
            { value: 'partial', label: 'Partial Paid' },
            { value: 'unpaid', label: 'Unpaid / Due' },
          ]}
          getFilterValue={(b) => String(b.paymentStatus || 'unpaid').toLowerCase()}
          columns={[
            {
              key: 'bill',
              label: 'Invoice & Items',
              render: (b) => {
                const items: any[] = Array.isArray(b.items) ? b.items : [];
                return (
                  <div>
                    <p className="font-bold text-[#09090B] m-0">{b.billNumber} • {b.customerName}</p>
                    <p className="text-[11px] text-zinc-500 m-0">
                      {items.map((it) => `${it.name} ×${it.quantity}`).join(', ') || b.billType} • {b.paymentMethod}
                    </p>
                  </div>
                );
              },
            },
            {
              key: 'status',
              label: 'Payment Status',
              render: (b) => {
                const st = String(b.paymentStatus || 'unpaid').toLowerCase();
                const cls = st === 'paid' ? 'bg-emerald-100 text-emerald-800' : st === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
                return <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${cls}`}>{st}</span>;
              },
            },
            {
              key: 'amt',
              label: 'Paid / Total',
              align: 'right',
              sortValue: (b) => Number(b.grandTotal || 0),
              render: (b) => (
                <div className="text-right">
                  <div className="mono-num font-bold text-[#09090B]">
                    ₹{Number(b.paidAmount || 0).toLocaleString('en-IN')} / ₹{Number(b.grandTotal || 0).toLocaleString('en-IN')}
                  </div>
                  {Number(b.balanceAmount || 0) > 0 && (
                    <div className="text-[10.5px] font-bold text-rose-600">Due: ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</div>
                  )}
                </div>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (b) => {
                const phone = String(b.customerPhone || b.customer?.phone || '').replace(/\D/g, '');
                const waText = encodeURIComponent(
                  `Hello ${b.customerName || 'Customer'}, Invoice ${b.billNumber}: Total ₹${Number(b.grandTotal || 0).toLocaleString('en-IN')}, Paid ₹${Number(b.paidAmount || 0).toLocaleString('en-IN')}${Number(b.balanceAmount || 0) > 0 ? `, Due ₹${Number(b.balanceAmount).toLocaleString('en-IN')}` : ' (PAID)'}.`,
                );
                return (
                  <div className="inline-flex items-center gap-1.5">
                    {Number(b.balanceAmount || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCollectBill(b);
                          setCollectAmount(String(Number(b.balanceAmount || 0)));
                          setCollectMethod(b.paymentMethod || 'Cash');
                          setCollectNotes('');
                        }}
                        className="rounded-lg bg-emerald-600 border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                      >
                        Collect ₹
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewBill(b)}
                      className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                    >
                      <Eye size={11} />
                    </button>
                    {phone.length >= 10 && (
                      <a
                        href={`https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 no-underline"
                      >
                        WA
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete Bill ${b.billNumber}?`,
                          description: `Remove invoice ${b.billNumber} (₹${Number(b.grandTotal || 0).toLocaleString('en-IN')}) permanently?`,
                          onConfirm: async () => {
                            await adminService.deleteParlourBill(b.id);
                            setMsg(`Deleted bill ${b.billNumber}`);
                          },
                        })
                      }
                      className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              },
            },
          ]}
        />
      )}

      {/* 9. INQUIRIES */}
      {activeTab === 'parlour-inquiries' && (
        <ModernDataList
          title="Inquiries"
          rows={inquiries}
          getRowId={(i) => i.id}
          searchKeys={(i) => `${i.inquiryNumber || ''} ${i.customerName} ${i.customerPhone || ''} ${i.serviceName || ''} ${i.notes || ''}`}
          filterOptions={[
            { value: 'NEW', label: 'New' },
            { value: 'CONTACTED', label: 'Contacted' },
            { value: 'CONVERTED', label: 'Converted' },
            { value: 'CLOSED', label: 'Closed' },
          ]}
          getFilterValue={(i) => String(i.status || 'NEW').toUpperCase()}
          headerRight={
            <button type="button" onClick={openNewInquiryModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Inquiry
            </button>
          }
          columns={[
            {
              key: 'cust',
              label: 'Customer & Requirement',
              render: (i) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">
                    {i.inquiryNumber} • {i.customerName} ({i.customerPhone || 'No phone'})
                  </p>
                  <p className="text-[11px] text-indigo-700 font-semibold m-0 mt-0.5">
                    {i.serviceName} {i.preferredDate ? `• ${i.preferredDate}` : ''} {i.budget ? `• ${i.budget}` : ''}
                  </p>
                  {(i.customerAddress || i.notes) && (
                    <p className="text-[11px] text-zinc-500 m-0 mt-0.5">
                      {i.customerAddress ? `${i.customerAddress} — ` : ''}{i.notes}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (i) => (
                <select
                  value={String(i.status || 'NEW').toUpperCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await adminService.updateParlourInquiry(i.id, { status: nextStatus });
                      return `Inquiry updated to ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="CONVERTED">CONVERTED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (i) => (
                <div className="inline-flex items-center gap-1.5">
                  {i.customerPhone && (
                    <a href={`tel:${String(i.customerPhone).replace(/[^+\d]/g, '')}`} className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-1.5 text-emerald-700 no-underline">
                      <PhoneCall size={12} />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await adminService.convertParlourInquiry(i.id);
                        return `${i.customerName} added to Customers.`;
                      })
                    }
                    className="rounded-lg bg-indigo-50 border border-indigo-200 px-2 py-1 text-[10.5px] font-bold text-indigo-700 cursor-pointer"
                  >
                    + Customer
                  </button>
                  <button type="button" onClick={() => openEditInquiryModal(i)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Inquiry ${i.inquiryNumber || ''}?`,
                        description: `Delete inquiry from ${i.customerName}?`,
                        onConfirm: async () => {
                          await adminService.deleteParlourInquiry(i.id);
                          setMsg('Inquiry deleted.');
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 10. GALLERY (CLOUD PHOTOS & VIDEOS + YOUTUBE) */}
      {activeTab === 'parlour-gallery' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {([
                { id: 'ALL', label: `All (${galleryItems.length})` },
                { id: 'PHOTO', label: 'Photos' },
                { id: 'VIDEO', label: 'Cloud Videos' },
                { id: 'YOUTUBE_VIDEO', label: 'YouTube' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGalleryFilter(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold border-0 cursor-pointer ${
                    galleryFilter === f.id ? 'bg-[#09090B] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setGalleryForm({
                  id: '',
                  mediaType: 'PHOTO',
                  title: '',
                  category: '',
                  url: '',
                  notes: '',
                  status: 'active',
                });
                setGalleryModalOpen(true);
              }}
              className={btnPrimaryCls}
            >
              <Plus size={14} /> Add Photo / Video
            </button>
          </div>

          {visibleGallery.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              No gallery items yet. Click &quot;Add Photo / Video&quot; to upload images or videos to Cloud.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGallery.map((g) => {
                const ytEmbed = g.mediaType === 'YOUTUBE_VIDEO' ? toYoutubeEmbed(g.url) : null;
                return (
                  <div key={g.id} className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col justify-between shadow-2xs">
                    <div className="aspect-video w-full bg-zinc-100 overflow-hidden relative">
                      {g.mediaType === 'PHOTO' ? (
                        <img src={g.url} alt={g.title} className="h-full w-full object-cover" />
                      ) : ytEmbed ? (
                        <iframe src={ytEmbed} title={g.title} className="h-full w-full border-0" allowFullScreen />
                      ) : (
                        <video src={g.url} controls className="h-full w-full object-cover bg-black" />
                      )}
                      <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#09090B]">
                        {g.category}
                      </span>
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-[#09090B] m-0 truncate">{g.title}</p>
                        <p className="text-[11px] text-zinc-500 m-0">{g.mediaType}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          value={String(g.status || 'active').toLowerCase()}
                          onChange={(e) => {
                            const nextStatus = e.target.value;
                            void runAction(async () => {
                              await adminService.updateParlourGalleryItem(g.id, { status: nextStatus });
                              return 'Gallery status updated.';
                            });
                          }}
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B]"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              title: `Delete Gallery Item "${g.title}"?`,
                              description: 'Remove this photo or video from the Parlour Gallery?',
                              onConfirm: async () => {
                                await adminService.deleteParlourGalleryItem(g.id);
                                setMsg('Deleted gallery item.');
                              },
                            })
                          }
                          className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 11. ACCESSORIES & EQUIPMENT EXPENSE LEDGER */}
      {activeTab === 'parlour-accessories' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Total Accessories</span>
              <p className="mono-num mt-1 text-lg font-bold text-[#0F172A] m-0">{accessories.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Total Net Spend</span>
              <p className="mono-num mt-1 text-lg font-bold text-indigo-700 m-0">
                ₹{accessories.reduce((s, a) => s + Number(a.totalCost || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Discounts Saved</span>
              <p className="mono-num mt-1 text-lg font-bold text-emerald-700 m-0">
                ₹{accessories.reduce((s, a) => s + Number(a.discountAmount || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Delivery + Extra Expense</span>
              <p className="mono-num mt-1 text-lg font-bold text-amber-700 m-0">
                ₹{accessories.reduce((s, a) => s + Number(a.deliveryCharge || 0) + Number(a.additionalExpense || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <ModernDataList
            title="Parlour Accessories & Equipment"
            rows={accessories}
            getRowId={(a) => a.id}
            searchKeys={(a) => `${a.name} ${a.category || ''} ${a.purchasedFrom || ''} ${a.description || ''}`}
            filterOptions={[
              { value: 'good', label: 'Good' },
              { value: 'needs_repair', label: 'Needs Repair' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'damaged', label: 'Damaged / Kharab' },
            ]}
            getFilterValue={(a) => String(a.condition || 'good').toLowerCase()}
            headerRight={
              <button type="button" onClick={openNewAccessoryModal} className={btnPrimaryCls}>
                <Plus size={14} /> Add Accessory
              </button>
            }
            columns={[
              {
                key: 'name',
                label: 'Accessory & Vendor',
                sortValue: (a) => a.name,
                render: (a) => (
                  <div className="flex items-start gap-2.5">
                    {a.imageUrl ? (
                      <img src={a.imageUrl} alt={a.name} className="h-10 w-10 rounded-xl border border-zinc-200 object-cover shrink-0" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                        <Armchair size={16} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#09090B]">{a.name}</span>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700">
                          ×{a.quantity || 1} • {a.category || 'Equipment'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-600 m-0 mt-0.5">
                        {a.purchasedFrom ? `Shop: ${a.purchasedFrom} • ` : ''}
                        {a.purchaseDate || formatDateShort(a.createdAt)}
                      </p>
                      {a.description && <p className="text-[11px] text-zinc-500 m-0 mt-0.5 line-clamp-2">{a.description}</p>}
                    </div>
                  </div>
                ),
              },
              {
                key: 'cost',
                label: 'Cost Breakdown (Hisab)',
                align: 'right',
                sortValue: (a) => Number(a.totalCost || 0),
                render: (a) => (
                  <div className="text-right space-y-0.5">
                    <div className="mono-num font-extrabold text-[#09090B]">
                      Net ₹{Number(a.totalCost || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10.5px] text-zinc-500 mono-num">
                      Base ₹{Number(a.basePrice || 0).toLocaleString('en-IN')}
                      {Number(a.discountAmount || 0) > 0 ? ` • -₹${Number(a.discountAmount).toLocaleString('en-IN')} off` : ''}
                    </div>
                    {(Number(a.deliveryCharge || 0) > 0 || Number(a.additionalExpense || 0) > 0) && (
                      <div className="text-[10.5px] text-amber-700 font-semibold mono-num">
                        Laane ₹{Number(a.deliveryCharge || 0).toLocaleString('en-IN')} + Extra ₹{Number(a.additionalExpense || 0).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'condition',
                label: 'Condition',
                render: (a) => (
                  <select
                    value={String(a.condition || 'good').toLowerCase()}
                    onChange={(e) => {
                      const nextCondition = e.target.value;
                      void runAction(async () => {
                        await adminService.updateParlourAccessory(a.id, { condition: nextCondition });
                        return `${a.name} condition updated.`;
                      });
                    }}
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <option value="good">Good</option>
                    <option value="needs_repair">Needs Repair</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="damaged">Damaged</option>
                    <option value="replaced">Replaced</option>
                  </select>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (a) => (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        openNewPurchaseModal({
                          requestType: 'MAINTENANCE',
                          linkedItemId: a.id,
                          linkedItemName: a.name,
                          itemName: `${a.name} — Repair / Replacement`,
                          reason: a.condition === 'damaged' ? 'Damaged / Kharab — needs repair or replacement' : 'Maintenance check',
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[10.5px] font-bold text-amber-800 cursor-pointer"
                      title="Log Maintenance or Replacement Purchase"
                    >
                      <Wrench size={11} /> Log Buy/Fix
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditAccessoryModal(a)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                    >
                      <Edit3 size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete Accessory "${a.name}"?`,
                          description: 'Remove this equipment / expense record permanently?',
                          onConfirm: async () => {
                            await adminService.deleteParlourAccessory(a.id);
                            setMsg(`Deleted accessory "${a.name}"`);
                          },
                        })
                      }
                      className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 12. PURCHASE NEEDS & MAINTENANCE TRACKER */}
      {activeTab === 'parlour-purchases' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Pending to Buy</span>
              <p className="mono-num mt-1 text-lg font-bold text-amber-700 m-0">
                {purchases.filter((p) => ['PENDING', 'APPROVED'].includes(String(p.status).toUpperCase())).length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">In Maintenance</span>
              <p className="mono-num mt-1 text-lg font-bold text-rose-700 m-0">
                {purchases.filter((p) => p.requestType === 'MAINTENANCE' || p.status === 'IN_MAINTENANCE').length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Purchased / Done</span>
              <p className="mono-num mt-1 text-lg font-bold text-emerald-700 m-0">
                {purchases.filter((p) => ['PURCHASED', 'COMPLETED'].includes(String(p.status).toUpperCase())).length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <span className="text-[10.5px] font-bold uppercase text-slate-500">Est. / Actual Spend</span>
              <p className="mono-num mt-1 text-lg font-bold text-[#0F172A] m-0">
                ₹{purchases.reduce((s, p) => s + Number(p.actualCost || p.estimatedCost || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <ModernDataList
            title="Purchase List & Maintenance Hisab"
            rows={purchases}
            getRowId={(p) => p.id}
            searchKeys={(p) => `${p.itemName} ${p.reason || ''} ${p.vendorName || ''} ${p.notes || ''} ${p.requestType}`}
            filterOptions={[
              { value: 'NEW_PRODUCT', label: 'Buy New Product' },
              { value: 'BUY_ACCESSORY', label: 'Buy Accessory' },
              { value: 'MAINTENANCE', label: 'Maintenance / Repair' },
            ]}
            getFilterValue={(p) => String(p.requestType || 'NEW_PRODUCT').toUpperCase()}
            headerRight={
              <button type="button" onClick={() => openNewPurchaseModal()} className={btnPrimaryCls}>
                <ClipboardList size={14} /> Add Purchase / Repair
              </button>
            }
            columns={[
              {
                key: 'itemName',
                label: 'Item, Type & Damage / Buy Reason',
                sortValue: (p) => p.itemName,
                render: (p) => {
                  const typeLabel =
                    p.requestType === 'BUY_ACCESSORY'
                      ? 'Buy Accessory'
                      : p.requestType === 'MAINTENANCE'
                        ? 'Maintenance / Repair'
                        : 'Buy New Product';
                  const typeCls =
                    p.requestType === 'MAINTENANCE'
                      ? 'bg-rose-100 text-rose-800'
                      : p.requestType === 'BUY_ACCESSORY'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800';
                  return (
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#09090B]">{p.itemName}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${typeCls}`}>{typeLabel}</span>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-zinc-700">
                          ×{p.quantity || 1} • {p.priority || 'MEDIUM'}
                        </span>
                      </div>
                      {p.reason && <p className="text-[11px] font-semibold text-amber-800 m-0 mt-0.5">Reason: {p.reason}</p>}
                      {(p.vendorName || p.notes) && (
                        <p className="text-[11px] text-zinc-500 m-0 mt-0.5">
                          {p.vendorName ? `Vendor: ${p.vendorName} • ` : ''}
                          {p.notes}
                        </p>
                      )}
                    </div>
                  );
                },
              },
              {
                key: 'cost',
                label: 'Cost Hisab',
                align: 'right',
                sortValue: (p) => Number(p.actualCost || p.estimatedCost || 0),
                render: (p) => (
                  <div className="text-right mono-num">
                    <div className="font-bold text-[#09090B]">
                      {Number(p.actualCost || 0) > 0
                        ? `Paid ₹${Number(p.actualCost).toLocaleString('en-IN')}`
                        : Number(p.estimatedCost || 0) > 0
                          ? `Est ₹${Number(p.estimatedCost).toLocaleString('en-IN')}`
                          : 'Budget TBD'}
                    </div>
                    {(Number(p.discountAmount || 0) > 0 || Number(p.extraCharge || 0) > 0) && (
                      <div className="text-[10.5px] text-zinc-500">
                        {Number(p.discountAmount || 0) > 0 ? `-₹${Number(p.discountAmount)} off` : ''}
                        {Number(p.extraCharge || 0) > 0 ? ` +₹${Number(p.extraCharge)} extra` : ''}
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (p) => (
                  <select
                    value={String(p.status || 'PENDING').toUpperCase()}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      void runAction(async () => {
                        await adminService.updateParlourPurchase(p.id, { status: nextStatus });
                        return `${p.itemName} marked ${nextStatus}.`;
                      });
                    }}
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="IN_MAINTENANCE">IN MAINTENANCE</option>
                    <option value="PURCHASED">PURCHASED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (p) => (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditPurchaseModal(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete "${p.itemName}"?`,
                          description: 'Remove this purchase / maintenance entry from your tracker?',
                          onConfirm: async () => {
                            await adminService.deleteParlourPurchase(p.id);
                            setMsg(`Deleted "${p.itemName}"`);
                          },
                        })
                      }
                      className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      {/* Add/Edit Dynamic Category Modal */}
      <ModernModal
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={categoryForm.id ? `Edit Category: ${categoryForm.name}` : 'Create Service Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-3">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {formError}
            </div>
          )}
          <input required placeholder="Category Name *" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} className={inputCls} />
          <textarea rows={2} placeholder="Category description (Optional)..." value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-500 mb-0.5">Sort Order</label>
              <input type="number" min={0} value={categoryForm.sortOrder} onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-500 mb-0.5">Status</label>
              <select value={categoryForm.status} onChange={(e) => setCategoryForm({ ...categoryForm, status: e.target.value })} className={inputCls}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : categoryForm.id ? 'Update Category' : 'Save Category'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Service Modal (Dynamic Category Select + Features + Options) */}
      <ModernModal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={serviceForm.id ? `Edit: ${serviceForm.name}` : 'Add Parlour Service'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveService} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Service Name *</label>
              <input required placeholder="e.g. Bridal HD Makeup" value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-0.5">
                <label className="block text-[10.5px] font-bold text-zinc-600">Category (From DB) *</label>
                <button
                  type="button"
                  onClick={() => {
                    setServiceModalOpen(false);
                    openNewCategoryModal();
                  }}
                  className="border-0 bg-transparent p-0 text-[10.5px] font-bold text-indigo-600 cursor-pointer"
                >
                  + New Category
                </button>
              </div>
              {categories.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                  No categories found. Click &quot;+ New Category&quot; first.
                </div>
              ) : (
                <select
                  required
                  value={serviceForm.categoryId}
                  onChange={(e) => setServiceForm({ ...serviceForm, categoryId: e.target.value })}
                  className={inputCls}
                >
                  <option value="">Choose Category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {String(c.status || 'active').toLowerCase() === 'inactive' ? '(Inactive)' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Service Price ₹</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 1500"
                value={serviceForm.price}
                onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount Less ₹</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 300"
                value={
                  Number(serviceForm.price || 0) > 0 &&
                  Number(serviceForm.discountPrice || 0) > 0 &&
                  Number(serviceForm.discountPrice) < Number(serviceForm.price)
                    ? String(Math.round(Number(serviceForm.price) - Number(serviceForm.discountPrice)))
                    : ''
                }
                onChange={(e) => {
                  const base = Number(serviceForm.price || 0);
                  const less = Math.max(0, Number(e.target.value || 0));
                  if (!e.target.value) {
                    setServiceForm({ ...serviceForm, discountPrice: '' });
                  } else if (base > 0) {
                    setServiceForm({ ...serviceForm, discountPrice: String(Math.max(0, base - less)) });
                  }
                }}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Final Price ₹ (After Cut)</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 1200"
                value={serviceForm.discountPrice}
                onChange={(e) => setServiceForm({ ...serviceForm, discountPrice: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Duration (Min)</label>
              <input type="number" min={5} value={serviceForm.durationMinutes} onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: e.target.value })} className={inputCls} />
            </div>
          </div>

          {(Number(serviceForm.price || 0) > 0 || Number(serviceForm.discountPrice || 0) > 0) && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-600">Price Display Preview:</span>
              <PriceCutDisplay price={serviceForm.price} discountPrice={serviceForm.discountPrice} align="right" size="sm" />
            </div>
          )}

          <CloudinaryImagePicker
            label="Service Photo (Cloud Upload / URL)"
            folder="parlour-services"
            value={serviceForm.imageUrl}
            onChange={(url) => setServiceForm({ ...serviceForm, imageUrl: url })}
          />

          <MultiFeatureInput
            label="Features"
            values={serviceForm.features}
            onChange={(next) => setServiceForm({ ...serviceForm, features: next })}
            placeholder="Add feature..."
            suggestions={['Bridal Trial', 'HD / Airbrush', 'Single-Use Kit']}
          />

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#09090B]">Price Options (Optional Variants)</span>
              <button
                type="button"
                onClick={() =>
                  setServiceForm((prev) => ({
                    ...prev,
                    options: [...prev.options, { name: '', price: '', durationMinutes: '' }],
                  }))
                }
                className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
              >
                + Add Option
              </button>
            </div>
            {serviceForm.options.map((opt, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Option (e.g. U-Cut)"
                  value={opt.name}
                  onChange={(e) =>
                    setServiceForm((prev) => ({
                      ...prev,
                      options: prev.options.map((o, i) => (i === idx ? { ...o, name: e.target.value } : o)),
                    }))
                  }
                  className={`${inputCls} col-span-6 bg-white`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Price ₹"
                  value={opt.price}
                  onChange={(e) =>
                    setServiceForm((prev) => ({
                      ...prev,
                      options: prev.options.map((o, i) => (i === idx ? { ...o, price: e.target.value } : o)),
                    }))
                  }
                  className={`${inputCls} col-span-3 bg-white`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={opt.durationMinutes}
                  onChange={(e) =>
                    setServiceForm((prev) => ({
                      ...prev,
                      options: prev.options.map((o, i) => (i === idx ? { ...o, durationMinutes: e.target.value } : o)),
                    }))
                  }
                  className={`${inputCls} col-span-2 bg-white`}
                />
                <button
                  type="button"
                  onClick={() => setServiceForm((prev) => ({ ...prev, options: prev.options.filter((_, i) => i !== idx) }))}
                  className="col-span-1 border-0 bg-transparent text-rose-600 cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          <textarea rows={2} placeholder="Details / Description..." value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} className={inputCls} />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#09090B]">
              <input
                type="checkbox"
                checked={serviceForm.homeServiceAllowed}
                onChange={(e) => setServiceForm({ ...serviceForm, homeServiceAllowed: e.target.checked })}
              />
              Home Visit Allowed
            </label>
            <select value={serviceForm.status} onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })} className={`${inputCls} w-auto`}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            {serviceForm.id ? 'Update Service' : 'Save Service'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Package Modal (Multi-Service Combo Plan + Full Details + Options) */}
      <ModernModal
        open={packageModalOpen}
        onClose={() => setPackageModalOpen(false)}
        title={packageForm.id ? `Edit Package: ${packageForm.name}` : 'Create Package / Plan'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSavePackage} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Package Name *</label>
              <input required placeholder="e.g. Maharani Pre-Bridal Package" value={packageForm.name} onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Duration (Min)</label>
                <input type="number" min={10} value={packageForm.durationMinutes} onChange={(e) => setPackageForm({ ...packageForm, durationMinutes: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Validity (Days)</label>
                <input type="number" min={1} value={packageForm.validityDays} onChange={(e) => setPackageForm({ ...packageForm, validityDays: e.target.value })} className={inputCls} />
              </div>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Package Price ₹ (MRP)</label>
              <input type="number" min={0} placeholder="e.g. 29000" value={packageForm.price} onChange={(e) => setPackageForm({ ...packageForm, price: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount Less ₹</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 6000"
                value={
                  Number(packageForm.price || 0) > 0 &&
                  Number(packageForm.discountPrice || 0) > 0 &&
                  Number(packageForm.discountPrice) < Number(packageForm.price)
                    ? String(Math.round(Number(packageForm.price) - Number(packageForm.discountPrice)))
                    : ''
                }
                onChange={(e) => {
                  const base = Number(packageForm.price || 0);
                  const less = Math.max(0, Number(e.target.value || 0));
                  if (!e.target.value) {
                    setPackageForm({ ...packageForm, discountPrice: '' });
                  } else if (base > 0) {
                    setPackageForm({ ...packageForm, discountPrice: String(Math.max(0, base - less)) });
                  }
                }}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Final Price ₹ (After Cut)</label>
              <input type="number" min={0} placeholder="e.g. 22999" value={packageForm.discountPrice} onChange={(e) => setPackageForm({ ...packageForm, discountPrice: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Original MRP ₹ (Opt)</label>
              <input type="number" min={0} placeholder="Optional" value={packageForm.originalPrice} onChange={(e) => setPackageForm({ ...packageForm, originalPrice: e.target.value })} className={inputCls} />
            </div>
          </div>

          {(Number(packageForm.price || 0) > 0 || Number(packageForm.discountPrice || 0) > 0 || Number(packageForm.originalPrice || 0) > 0) && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-600">Package Price Preview:</span>
              <PriceCutDisplay price={packageForm.price} discountPrice={packageForm.discountPrice} originalPrice={packageForm.originalPrice} align="right" size="sm" />
            </div>
          )}

          {/* Multi-Select Services Included in Package */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-[#09090B] inline-flex items-center gap-1.5">
                <Scissors size={12} /> Include Services in Plan (Multi-Select)
              </label>
              <select
                value=""
                onChange={(e) => {
                  const id = e.target.value;
                  if (!id) return;
                  setPackageForm((prev) => ({
                    ...prev,
                    serviceIds: prev.serviceIds.includes(id)
                      ? prev.serviceIds
                      : [...prev.serviceIds, id],
                  }));
                }}
                className={`${inputCls} w-auto bg-white py-1`}
              >
                <option value="">+ Choose Service...</option>
                {services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} {srv.category?.name ? `(${srv.category.name})` : ''}
                    {Number(srv.discountPrice || srv.price || 0) > 0
                      ? ` • ${formatOptionalPrice(srv.discountPrice, srv.price)}`
                      : ''}
                  </option>
                ))}
              </select>
            </div>
            {packageForm.serviceIds.length === 0 ? (
              <p className="text-[11px] text-zinc-500 m-0">Select 1 or more services to bundle inside this package.</p>
            ) : (
              <div className="space-y-1.5">
                {packageForm.serviceIds.map((sid) => {
                  const srv = services.find((x) => x.id === sid);
                  const srvPrice = srv ? formatOptionalPrice(srv.discountPrice, srv.price) : '';
                  return (
                    <div
                      key={sid}
                      className="flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-[#09090B]">{srv?.name || sid}</span>
                        {srv?.category?.name && <span className="ml-1.5 text-zinc-500">• {srv.category.name}</span>}
                        {srvPrice && <span className="ml-1.5 font-semibold text-indigo-700">• {srvPrice}</span>}
                        {srv?.durationMinutes && <span className="ml-1.5 text-zinc-400">({srv.durationMinutes}m)</span>}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPackageForm((prev) => ({
                            ...prev,
                            serviceIds: prev.serviceIds.filter((x) => x !== sid),
                          }))
                        }
                        className="border-0 bg-transparent text-rose-600 font-bold cursor-pointer p-0 shrink-0"
                      >
                        × Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <CloudinaryImagePicker
            label="Package Photo (Cloud Upload / URL)"
            folder="parlour-packages"
            value={packageForm.imageUrl}
            onChange={(url) => setPackageForm({ ...packageForm, imageUrl: url })}
          />

          <MultiFeatureInput
            label="Package Features"
            values={packageForm.features}
            onChange={(next) => setPackageForm({ ...packageForm, features: next })}
            placeholder="Add package feature..."
            suggestions={['Complimentary Bridal Trial', 'Draping & Setting Included', 'Priority Salon Slot']}
          />

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#09090B]">Price Options / Plan Tiers (Optional)</span>
              <button
                type="button"
                onClick={() =>
                  setPackageForm((prev) => ({
                    ...prev,
                    priceOptions: [...prev.priceOptions, { name: '', price: '', durationMinutes: '' }],
                  }))
                }
                className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
              >
                + Add Option
              </button>
            </div>
            {packageForm.priceOptions.map((opt, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Tier (e.g. Silver / Gold)"
                  value={opt.name}
                  onChange={(e) =>
                    setPackageForm((prev) => ({
                      ...prev,
                      priceOptions: prev.priceOptions.map((o, i) => (i === idx ? { ...o, name: e.target.value } : o)),
                    }))
                  }
                  className={`${inputCls} col-span-6 bg-white`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Price ₹"
                  value={opt.price}
                  onChange={(e) =>
                    setPackageForm((prev) => ({
                      ...prev,
                      priceOptions: prev.priceOptions.map((o, i) => (i === idx ? { ...o, price: e.target.value } : o)),
                    }))
                  }
                  className={`${inputCls} col-span-3 bg-white`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={opt.durationMinutes}
                  onChange={(e) =>
                    setPackageForm((prev) => ({
                      ...prev,
                      priceOptions: prev.priceOptions.map((o, i) =>
                        i === idx ? { ...o, durationMinutes: e.target.value } : o,
                      ),
                    }))
                  }
                  className={`${inputCls} col-span-2 bg-white`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setPackageForm((prev) => ({
                      ...prev,
                      priceOptions: prev.priceOptions.filter((_, i) => i !== idx),
                    }))
                  }
                  className="col-span-1 border-0 bg-transparent text-rose-600 cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          <textarea rows={2} placeholder="Package description & details..." value={packageForm.description} onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })} className={inputCls} />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#09090B]">
              <input
                type="checkbox"
                checked={packageForm.homeServiceAllowed}
                onChange={(e) => setPackageForm({ ...packageForm, homeServiceAllowed: e.target.checked })}
              />
              Home Visit Allowed
            </label>
            <select value={packageForm.status} onChange={(e) => setPackageForm({ ...packageForm, status: e.target.value })} className={`${inputCls} w-auto`}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            {packageForm.id ? 'Update Package' : 'Save Package'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Offer Modal */}
      <ModernModal
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title={offerForm.id ? `Edit Offer: ${offerForm.name}` : 'Create Offer'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveOffer} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Offer Name *" value={offerForm.name} onChange={(e) => setOfferForm({ ...offerForm, name: e.target.value })} className={inputCls} />
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={offerForm.serviceId}
              onChange={(e) => {
                const chosen = services.find((s) => s.id === e.target.value);
                setOfferForm({ ...offerForm, serviceId: e.target.value, serviceName: chosen ? chosen.name : offerForm.serviceName });
              }}
              className={inputCls}
            >
              <option value="">All / Custom Service Name</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input placeholder="Service Name" value={offerForm.serviceName} onChange={(e) => setOfferForm({ ...offerForm, serviceName: e.target.value })} className={inputCls} />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <select value={offerForm.discountType} onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })} className={inputCls}>
              <option value="optional">Price Optional</option>
              <option value="percentage">% Off</option>
              <option value="flat">Flat ₹ Off</option>
              <option value="fixed_price">Fixed Offer ₹</option>
            </select>
            <input type="number" min={0} disabled={offerForm.discountType === 'optional'} placeholder="Value" value={offerForm.discountValue} onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Min Spend ₹" value={offerForm.minimumAmount} onChange={(e) => setOfferForm({ ...offerForm, minimumAmount: e.target.value })} className={inputCls} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">From Date *</label>
              <input required type="date" value={offerForm.validFrom} onChange={(e) => setOfferForm({ ...offerForm, validFrom: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">End Date (Auto Expires)</label>
              <input type="date" value={offerForm.validUntil} onChange={(e) => setOfferForm({ ...offerForm, validUntil: e.target.value })} className={inputCls} />
            </div>
          </div>
          <textarea rows={2} placeholder="Offer notes..." value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            {offerForm.id ? 'Update Offer' : 'Save Offer'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Product Modal */}
      <ModernModal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={productForm.id ? `Edit Product: ${productForm.name}` : 'Add Product'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveProduct} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Product Name *" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Brand" value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} className={inputCls} />
            <input placeholder="Category" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Cost ₹ (Opt)" value={productForm.costPrice} onChange={(e) => setProductForm({ ...productForm, costPrice: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Selling ₹ (Opt)" value={productForm.sellingPrice} onChange={(e) => setProductForm({ ...productForm, sellingPrice: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Stock" value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} className={inputCls} />
            <input placeholder="Unit (pcs)" value={productForm.unit} onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })} className={inputCls} />
          </div>
          <CloudinaryImagePicker
            label="Product Image (Cloud Upload)"
            folder="parlour-products"
            value={productForm.imageUrl}
            onChange={(url) => setProductForm({ ...productForm, imageUrl: url })}
          />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            {productForm.id ? 'Update Product' : 'Save Product'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Customer Modal */}
      <ModernModal
        open={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        title={customerForm.id ? `Edit Customer: ${customerForm.name}` : 'Add Customer'}
      >
        <form onSubmit={handleSaveCustomer} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Full Name *" value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Phone *" value={customerForm.phone} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} className={inputCls} />
            <input type="email" placeholder="Email (Opt)" value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Address" value={customerForm.address} onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })} className={inputCls} />
          <input type="date" value={customerForm.dateOfBirth} onChange={(e) => setCustomerForm({ ...customerForm, dateOfBirth: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            {customerForm.id ? 'Update Customer' : 'Save Customer'}
          </button>
        </form>
      </ModernModal>

      {/* Customer Purchase History Modal */}
      <ModernModal
        open={Boolean(historyModal)}
        onClose={() => setHistoryModal(null)}
        title={`Customer History: ${historyModal?.customer?.name || ''}`}
        subtitle={`${historyModal?.customer?.phone || ''} • Paid ₹${Number(historyModal?.customer?.totalSpend || 0).toLocaleString('en-IN')}`}
        maxWidth="max-w-2xl"
      >
        {historyModal && (
          <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs">
            {(historyModal.bills || []).length === 0 ? (
              <p className="text-zinc-500">No bills yet.</p>
            ) : (
              (historyModal.bills || []).map((b: any) => (
                <div key={b.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
                  <div className="flex justify-between font-bold text-[#09090B]">
                    <span>{b.billNumber} • {formatDateShort(b.createdAt)}</span>
                    <span className="mono-num text-emerald-700">₹{Number(b.paidAmount || 0).toLocaleString('en-IN')} / ₹{Number(b.grandTotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[11px] text-zinc-600">
                    {(b.items || []).map((it: any) => `${it.name} ×${it.quantity}`).join(', ')}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </ModernModal>

      {/* Collect Payment Modal */}
      <ModernModal
        open={Boolean(collectBill)}
        onClose={() => setCollectBill(null)}
        title={`Collect Payment — ${collectBill?.billNumber || ''}`}
        subtitle={`Due: ₹${Number(collectBill?.balanceAmount || 0).toLocaleString('en-IN')}`}
      >
        <form onSubmit={handleCollectBillPayment} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required type="number" min={1} max={Number(collectBill?.balanceAmount || 999999)} value={collectAmount} onChange={(e) => setCollectAmount(e.target.value)} className={inputCls} />
            <select value={collectMethod} onChange={(e) => setCollectMethod(e.target.value)} className={inputCls}>
              {['Cash', 'UPI', 'Card', 'Bank'].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <input placeholder="Note" value={collectNotes} onChange={(e) => setCollectNotes(e.target.value)} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5 bg-emerald-600`}>
            Save Payment
          </button>
        </form>
      </ModernModal>

      {/* Service Full Details View Modal */}
      <ModernModal
        open={Boolean(viewService)}
        onClose={() => setViewService(null)}
        title={viewService?.name || 'Service Details'}
        subtitle={`${viewService?.category?.name || 'Service'} • ${viewService?.durationMinutes || 45} min`}
        maxWidth="max-w-xl"
      >
        {viewService && (
          <div className="space-y-4 text-xs">
            {viewService.imageUrl && (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                <img src={viewService.imageUrl} alt={viewService.name} className="h-full w-full object-cover" />
              </div>
            )}

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-bold uppercase text-zinc-500">Pricing &amp; Duration</div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 font-bold text-[#09090B]">
                    Duration: {viewService.durationMinutes || 45} min
                  </span>
                  <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 font-bold text-[#09090B]">
                    {viewService.homeServiceAllowed ? 'Home Visit Available' : 'In-Salon Studio'}
                  </span>
                </div>
              </div>
              <PriceCutDisplay price={viewService.price} discountPrice={viewService.discountPrice} align="right" size="lg" />
            </div>

            {viewService.description && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-1">Description</div>
                <p className="m-0 text-zinc-700 leading-relaxed">{viewService.description}</p>
              </div>
            )}

            {Array.isArray(viewService.features) && viewService.features.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-2">Included Features</div>
                <div className="flex flex-wrap gap-1.5">
                  {viewService.features.map((ft: string, idx: number) => (
                    <span key={idx} className="rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                      ✓ {ft}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(viewService.options) && viewService.options.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-2">Price Options / Variants</div>
                <div className="space-y-1.5">
                  {viewService.options.map((o: any, idx: number) => (
                    <div key={o.id || idx} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 border border-zinc-200/70">
                      <span className="font-bold text-[#09090B]">
                        {o.name} {Number(o.durationMinutes) > 0 ? `(${o.durationMinutes} min)` : ''}
                      </span>
                      <span className="mono-num font-bold text-indigo-700">
                        {Number(o.price) > 0 ? `₹${Number(o.price).toLocaleString('en-IN')}` : 'Optional'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = viewService;
                  setViewService(null);
                  openEditServiceModal(target);
                }}
                className={btnPrimaryCls}
              >
                <Edit3 size={13} /> Edit Service
              </button>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Package Full Details View Modal */}
      <ModernModal
        open={Boolean(viewPackage)}
        onClose={() => setViewPackage(null)}
        title={viewPackage?.name || 'Package Details'}
        subtitle={`${viewPackage?.durationMinutes || 120} min • Valid ${viewPackage?.validityDays || 90} days`}
        maxWidth="max-w-xl"
      >
        {viewPackage && (
          <div className="space-y-4 text-xs">
            {viewPackage.imageUrl && (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                <img src={viewPackage.imageUrl} alt={viewPackage.name} className="h-full w-full object-cover" />
              </div>
            )}

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-bold uppercase text-zinc-500">Package Validity &amp; Mode</div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 font-bold text-[#09090B]">
                    {viewPackage.durationMinutes || 120} min • {viewPackage.validityDays || 90} days valid
                  </span>
                  <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 font-bold text-[#09090B]">
                    {viewPackage.homeServiceAllowed ? 'Home Visit Allowed' : 'In-Salon Suite'}
                  </span>
                </div>
              </div>
              <PriceCutDisplay
                price={viewPackage.price}
                discountPrice={viewPackage.discountPrice}
                originalPrice={viewPackage.originalPrice}
                align="right"
                size="lg"
              />
            </div>

            {viewPackage.description && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-1">Description</div>
                <p className="m-0 text-zinc-700 leading-relaxed">{viewPackage.description}</p>
              </div>
            )}

            {Array.isArray(viewPackage.includedServices) && viewPackage.includedServices.length > 0 && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
                <div className="text-[10.5px] font-bold uppercase text-indigo-800 mb-2">Included Services</div>
                <div className="space-y-1.5">
                  {viewPackage.includedServices.map((srv: any) => (
                    <div key={srv.id} className="flex items-center justify-between rounded-lg bg-white border border-indigo-200/70 px-3 py-2">
                      <div>
                        <span className="font-bold text-[#09090B]">{srv.name}</span>
                        {srv.category?.name && <span className="ml-1.5 text-zinc-500">• {srv.category.name}</span>}
                      </div>
                      <PriceCutDisplay price={srv.price} discountPrice={srv.discountPrice} align="right" size="xs" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(viewPackage.features) && viewPackage.features.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-2">Package Features</div>
                <div className="flex flex-wrap gap-1.5">
                  {viewPackage.features.map((ft: string, idx: number) => (
                    <span key={idx} className="rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                      ✓ {ft}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(viewPackage.priceOptions) && viewPackage.priceOptions.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-2">Plan Tiers / Price Options</div>
                <div className="space-y-1.5">
                  {viewPackage.priceOptions.map((o: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 border border-zinc-200/70">
                      <span className="font-bold text-[#09090B]">
                        {o.name} {Number(o.durationMinutes) > 0 ? `(${o.durationMinutes} min)` : ''}
                      </span>
                      <span className="mono-num font-bold text-indigo-700">
                        {Number(o.price) > 0 ? `₹${Number(o.price).toLocaleString('en-IN')}` : 'Optional'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = viewPackage;
                  setViewPackage(null);
                  openEditPackageModal(target);
                }}
                className={btnPrimaryCls}
              >
                <Edit3 size={13} /> Edit Package
              </button>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Complete Printable Invoice & Payment History Receipt */}
      <BillReceiptModal
        bill={viewBill}
        onClose={() => setViewBill(null)}
        onCollectDue={(target) => {
          setViewBill(null);
          setCollectBill(target);
          setCollectAmount(String(Number(target.balanceAmount || 0)));
          setCollectMethod(target.paymentMethod || 'Cash');
          setCollectNotes('');
        }}
      />

      {/* Unified Delete Confirmation Popup */}
      <AdminConfirmModal
        target={deleteTarget}
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      {/* Inquiry Modal */}
      <ModernModal
        open={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        title={inquiryForm.id ? `Edit Inquiry: ${inquiryForm.customerName}` : 'Add Inquiry'}
      >
        <form onSubmit={handleSaveInquiry} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Name *" value={inquiryForm.customerName} onChange={(e) => setInquiryForm({ ...inquiryForm, customerName: e.target.value })} className={inputCls} />
            <input placeholder="Phone" value={inquiryForm.customerPhone} onChange={(e) => setInquiryForm({ ...inquiryForm, customerPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Service" value={inquiryForm.serviceName} onChange={(e) => setInquiryForm({ ...inquiryForm, serviceName: e.target.value })} className={inputCls} />
            <input placeholder="Budget" value={inquiryForm.budget} onChange={(e) => setInquiryForm({ ...inquiryForm, budget: e.target.value })} className={inputCls} />
            <input type="date" value={inquiryForm.preferredDate} onChange={(e) => setInquiryForm({ ...inquiryForm, preferredDate: e.target.value })} className={inputCls} />
            <select value={inquiryForm.status} onChange={(e) => setInquiryForm({ ...inquiryForm, status: e.target.value })} className={inputCls}>
              <option value="NEW">NEW</option>
              <option value="CONTACTED">CONTACTED</option>
              <option value="CONVERTED">CONVERTED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
          <textarea rows={2} placeholder="Details / Notes..." value={inquiryForm.notes} onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>
            Save Inquiry
          </button>
        </form>
      </ModernModal>

      {/* Gallery Upload Modal (Photos + Videos via Cloud + YouTube) */}
      <ModernModal
        open={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
        title="Add Photo or Video to Parlour Gallery"
        subtitle="Upload Photos & Videos directly to Cloud, or add a YouTube URL"
      >
        <form onSubmit={handleSaveGallery} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'PHOTO', label: 'Photo', icon: ImageIcon },
              { id: 'VIDEO', label: 'Cloud Video', icon: Film },
              { id: 'YOUTUBE_VIDEO', label: 'YouTube', icon: Youtube },
            ] as const).map((mt) => {
              const Icon = mt.icon;
              return (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => setGalleryForm({ ...galleryForm, mediaType: mt.id })}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border cursor-pointer ${
                    galleryForm.mediaType === mt.id ? 'bg-[#09090B] text-white border-[#09090B]' : 'bg-white text-zinc-700 border-zinc-300'
                  }`}
                >
                  <Icon size={13} /> {mt.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Title *" value={galleryForm.title} onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })} className={inputCls} />
            <input placeholder="Category (e.g. Bridal)" value={galleryForm.category} onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })} className={inputCls} />
          </div>

          {galleryForm.mediaType !== 'YOUTUBE_VIDEO' && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#09090B]">
                {galleryForm.mediaType === 'VIDEO' ? 'Upload Video to Cloud:' : 'Upload Photo to Cloud:'}
              </span>
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                {uploadingMedia ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                <span>{uploadingMedia ? 'Uploading...' : 'Choose File'}</span>
                <input
                  type="file"
                  accept={galleryForm.mediaType === 'VIDEO' ? 'video/*' : 'image/*'}
                  className="hidden"
                  disabled={uploadingMedia}
                  onChange={handleGalleryCloudUpload}
                />
              </label>
            </div>
          )}

          <input
            required
            placeholder={
              galleryForm.mediaType === 'YOUTUBE_VIDEO'
                ? 'Paste YouTube URL (https://youtu.be/...)'
                : 'Cloud Photo / Video URL...'
            }
            value={galleryForm.url}
            onChange={(e) => setGalleryForm({ ...galleryForm, url: e.target.value })}
            className={inputCls}
          />

          <button type="submit" disabled={uploadingMedia || savingForm || !galleryForm.url} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : 'Save to Gallery'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Accessory & Cost Ledger Modal */}
      <ModernModal
        open={accessoryModalOpen}
        onClose={() => setAccessoryModalOpen(false)}
        title={accessoryForm.id ? `Edit Accessory: ${accessoryForm.name}` : 'Add Parlour Accessory / Equipment'}
        subtitle="Track purchase price, vendor/shop, discount, delivery/transport charge & extra repair expense"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveAccessory} className="space-y-3">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {formError}
            </div>
          )}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Accessory / Item Name *</label>
              <input required placeholder="e.g. Hydraulic Bridal Styling Chair" value={accessoryForm.name} onChange={(e) => setAccessoryForm({ ...accessoryForm, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Purchased From (Shop / Vendor)</label>
              <input placeholder="e.g. Kashi Salon Mart, Varanasi" value={accessoryForm.purchasedFrom} onChange={(e) => setAccessoryForm({ ...accessoryForm, purchasedFrom: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Category / Type</label>
              <input placeholder="Furniture / Tools" value={accessoryForm.category} onChange={(e) => setAccessoryForm({ ...accessoryForm, category: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Qty</label>
              <input type="number" min={1} value={accessoryForm.quantity} onChange={(e) => setAccessoryForm({ ...accessoryForm, quantity: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Purchase Date</label>
              <input type="date" value={accessoryForm.purchaseDate} onChange={(e) => setAccessoryForm({ ...accessoryForm, purchaseDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Condition</label>
              <select value={accessoryForm.condition} onChange={(e) => setAccessoryForm({ ...accessoryForm, condition: e.target.value })} className={inputCls}>
                <option value="good">Good / Working</option>
                <option value="needs_repair">Needs Repair</option>
                <option value="maintenance">Under Maintenance</option>
                <option value="damaged">Damaged / Kharab</option>
                <option value="replaced">Replaced</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Item Price ₹ (Per Unit)</label>
              <input type="number" min={0} placeholder="0" value={accessoryForm.basePrice} onChange={(e) => setAccessoryForm({ ...accessoryForm, basePrice: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount ₹</label>
              <input type="number" min={0} placeholder="0" value={accessoryForm.discountAmount} onChange={(e) => setAccessoryForm({ ...accessoryForm, discountAmount: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Delivery / Laane Charge ₹</label>
              <input type="number" min={0} placeholder="0" value={accessoryForm.deliveryCharge} onChange={(e) => setAccessoryForm({ ...accessoryForm, deliveryCharge: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Additional Kharcha ₹</label>
              <input type="number" min={0} placeholder="Damage/Fitting ₹" value={accessoryForm.additionalExpense} onChange={(e) => setAccessoryForm({ ...accessoryForm, additionalExpense: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="rounded-xl bg-[#09090B] px-3.5 py-2.5 text-white text-xs flex items-center justify-between">
            <span>Net Total Cost (Hisab):</span>
            <strong className="mono-num text-sm">₹{accNetPreview.toLocaleString('en-IN')}</strong>
          </div>

          <CloudinaryImagePicker
            label="Accessory Photo (Optional Cloud Upload)"
            folder="parlour-accessories"
            value={accessoryForm.imageUrl}
            onChange={(url) => setAccessoryForm({ ...accessoryForm, imageUrl: url })}
          />

          <textarea
            rows={2}
            placeholder="Description, extra damage/fitting expense details, warranty..."
            value={accessoryForm.description}
            onChange={(e) => setAccessoryForm({ ...accessoryForm, description: e.target.value })}
            className={inputCls}
          />

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : accessoryForm.id ? 'Update Accessory' : 'Save Accessory'}
          </button>
        </form>
      </ModernModal>

      {/* Add/Edit Purchase Need & Maintenance Entry Modal */}
      <ModernModal
        open={purchaseModalOpen}
        onClose={() => setPurchaseModalOpen(false)}
        title={purchaseForm.id ? `Edit Entry: ${purchaseForm.itemName}` : 'Add Purchase / Maintenance Entry'}
        subtitle="Select whether you need to buy a New Product, buy an Accessory, or put an item in Maintenance"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSavePurchase} className="space-y-3">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {formError}
            </div>
          )}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Select Type (Product / Accessory / Maintenance) *</label>
              <select
                required
                value={purchaseForm.requestType}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, requestType: e.target.value, linkedItemId: '', linkedItemName: '' })}
                className={inputCls}
              >
                <option value="NEW_PRODUCT">Buy New Product (New Product Kharidna Hai)</option>
                <option value="BUY_ACCESSORY">Buy New Accessory (Chair / Tool Kharidna Hai)</option>
                <option value="MAINTENANCE">Maintenance / Repair (Kharab Hai / Repair)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Link Existing Item (Optional)</label>
              <select
                value={purchaseForm.linkedItemId}
                onChange={(e) => {
                  const id = e.target.value;
                  const pool =
                    purchaseForm.requestType === 'NEW_PRODUCT'
                      ? products
                      : purchaseForm.requestType === 'BUY_ACCESSORY'
                        ? accessories
                        : [...accessories, ...products];
                  const match = pool.find((x) => x.id === id);
                  setPurchaseForm((prev) => ({
                    ...prev,
                    linkedItemId: id,
                    linkedItemName: match?.name || '',
                    itemName: prev.itemName || match?.name || '',
                  }));
                }}
                className={inputCls}
              >
                <option value="">Custom Item / Not Linked</option>
                {(purchaseForm.requestType === 'NEW_PRODUCT'
                  ? products
                  : purchaseForm.requestType === 'BUY_ACCESSORY'
                    ? accessories
                    : [...accessories, ...products]
                ).map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Item Name / What Needs Purchase or Repair *</label>
              <input required placeholder="e.g. Chair #2 Hydraulic Broken / Buy Keratin Refill" value={purchaseForm.itemName} onChange={(e) => setPurchaseForm({ ...purchaseForm, itemName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Quantity</label>
              <input type="number" min={1} value={purchaseForm.quantity} onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Reason (Why Buying / What Got Damaged)</label>
            <input placeholder="e.g. Hydraulic pump kharab ho gaya hai isliye naya kharidna hai" value={purchaseForm.reason} onChange={(e) => setPurchaseForm({ ...purchaseForm, reason: e.target.value })} className={inputCls} />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Est. Cost ₹</label>
              <input type="number" min={0} placeholder="0" value={purchaseForm.estimatedCost} onChange={(e) => setPurchaseForm({ ...purchaseForm, estimatedCost: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Actual Spent ₹</label>
              <input type="number" min={0} placeholder="0" value={purchaseForm.actualCost} onChange={(e) => setPurchaseForm({ ...purchaseForm, actualCost: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount ₹</label>
              <input type="number" min={0} placeholder="0" value={purchaseForm.discountAmount} onChange={(e) => setPurchaseForm({ ...purchaseForm, discountAmount: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Laane / Extra ₹</label>
              <input type="number" min={0} placeholder="0" value={purchaseForm.extraCharge} onChange={(e) => setPurchaseForm({ ...purchaseForm, extraCharge: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Vendor / Shop</label>
              <input placeholder="Shop name" value={purchaseForm.vendorName} onChange={(e) => setPurchaseForm({ ...purchaseForm, vendorName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Date</label>
              <input type="date" value={purchaseForm.targetDate} onChange={(e) => setPurchaseForm({ ...purchaseForm, targetDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Priority</label>
              <select value={purchaseForm.priority} onChange={(e) => setPurchaseForm({ ...purchaseForm, priority: e.target.value })} className={inputCls}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Status</label>
              <select value={purchaseForm.status} onChange={(e) => setPurchaseForm({ ...purchaseForm, status: e.target.value })} className={inputCls}>
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="IN_MAINTENANCE">IN MAINTENANCE</option>
                <option value="PURCHASED">PURCHASED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          <textarea rows={2} placeholder="Detailed reminder / expense notes..." value={purchaseForm.notes} onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })} className={inputCls} />

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : purchaseForm.id ? 'Update Entry' : 'Save Purchase / Maintenance Entry'}
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
