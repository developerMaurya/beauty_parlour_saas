'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Filter,
  Grid3X3,
  List,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { verticalsOpsService } from '@/services/apiServices';
import { formatOptionalPrice, KASHI_HQ, parseSafeNumber } from '@/lib/format';
import { ModernModal } from '@/components/shell/ModernModal';
import type { RequestTarget } from '@/components/ServiceRequestModal';

type CategoryKey =
  | 'ALL'
  | 'AC_COOLING'
  | 'COOLER'
  | 'TV_LED'
  | 'DISH_DTH'
  | 'FRIDGE'
  | 'WASHER'
  | 'FAN_FARATA'
  | 'RO_GEYSER'
  | 'SOLAR_POWER';

interface CartItem {
  product: any;
  qty: number;
}

function classifyProduct(p: any): Exclude<CategoryKey, 'ALL'> {
  const nm = String(p.name || '').toUpperCase();
  if (/DTH|DISH|SET TOP|ANTENNA|TATA PLAY|AIRTEL/.test(nm)) return 'DISH_DTH';
  if (/FARATA|PEDESTAL|CEILING FAN|BLDC FAN|\bFAN\b/.test(nm)) return 'FAN_FARATA';
  if (/COOLER/.test(nm)) return 'COOLER';
  if (/FRIDGE|REFRIGERATOR|FREEZER/.test(nm)) return 'FRIDGE';
  if (/WASHING|WASHER/.test(nm)) return 'WASHER';
  if (/\bTV\b|TELEVISION|LED TV|QLED|SMART TV/.test(nm)) return 'TV_LED';
  if (/\bRO\b|PURIFIER|GEYSER|WATER HEATER/.test(nm)) return 'RO_GEYSER';
  if (p.isSolar || /SOLAR|INVERTER|BATTERY|TUBULAR|UPS|STABILIZER/.test(nm)) return 'SOLAR_POWER';
  if (/SPLIT AC|WINDOW AC|\bAC\b|AIR CONDITIONER/.test(nm)) return 'AC_COOLING';
  const cat = String(p.categoryName || '').toUpperCase();
  if (/COOLER/.test(cat)) return 'COOLER';
  if (/FAN/.test(cat)) return 'FAN_FARATA';
  if (/DTH|DISH/.test(cat)) return 'DISH_DTH';
  if (/FRIDGE|REFRIGERATOR/.test(cat)) return 'FRIDGE';
  if (/TV|LED/.test(cat)) return 'TV_LED';
  if (/WASH/.test(cat)) return 'WASHER';
  if (/SOLAR|POWER/.test(cat)) return 'SOLAR_POWER';
  return 'RO_GEYSER';
}

function formatProductTitle(brand?: string, name?: string): string {
  const b = String(brand || '').trim();
  const n = String(name || '').trim();
  if (!b) return n;
  if (n.toLowerCase().startsWith(b.toLowerCase())) return n;
  return `${b} ${n}`;
}

const CATEGORY_TABS: Array<{ key: CategoryKey; label: string; short: string }> = [
  { key: 'ALL', label: 'All Electronics', short: 'All Items' },
  { key: 'AC_COOLING', label: 'Split & Window AC', short: 'ACs' },
  { key: 'COOLER', label: 'Desert & Tower Coolers', short: 'Coolers' },
  { key: 'FRIDGE', label: 'Refrigerators & Freezers', short: 'Fridge' },
  { key: 'TV_LED', label: 'Smart TV & LED', short: 'TV & LED' },
  { key: 'DISH_DTH', label: 'Dish / DTH Antenna', short: 'Dish / DTH' },
  { key: 'FAN_FARATA', label: 'Ceiling & Farata Fans', short: 'Fans & Farata' },
  { key: 'WASHER', label: 'Washing Machines', short: 'Washers' },
  { key: 'RO_GEYSER', label: 'RO Purifiers & Geysers', short: 'RO & Geyser' },
  { key: 'SOLAR_POWER', label: 'Solar & Home Inverters', short: 'Solar & UPS' },
];

function getDiscountPct(p: any): number {
  const sell = parseSafeNumber(p.onlinePrice || p.shopPrice);
  const mrp = parseSafeNumber(p.mrpPrice);
  if (mrp > sell && sell > 0) return Math.round(((mrp - sell) / mrp) * 100);
  return 0;
}

function getProductImage(p: any): string {
  if (p.imageUrl && p.imageUrl.startsWith('https://imagedelivery.net/') && p.imageUrl !== 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e4b047c7-69d8-426a-ecd0-68cd8f660900/l') {
    return p.imageUrl;
  }
  const cat = classifyProduct(p);
  if (cat === 'AC_COOLING' || cat === 'COOLER') return 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/f63e3c55-773d-4d06-09a8-d03e6dd98300/l';
  if (cat === 'SOLAR_POWER') return 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/1a0133e8-4d91-4c45-c233-5be051eb4900/l';
  if (cat === 'TV_LED' || cat === 'DISH_DTH') return 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/b1d921c1-0ada-4778-d28e-c6dd76825c00/l';
  if (cat === 'FRIDGE' || cat === 'WASHER') return 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/c817e6b5-b5cf-48fc-e858-4b11ecc3dd00/l';
  return 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/d7879dd1-c787-481e-f6b0-0ac84a46ab00/l';
}

export function ElectronicsStorefrontClient({
  products,
  onOpenRepair,
  onOpenSolar,
  onOpenInquiry,
  onOrderSuccess,
}: {
  products: any[];
  onOpenRepair: () => void;
  onOpenSolar: () => void;
  onOpenInquiry: (target: RequestTarget) => void;
  onOrderSuccess: (message: string) => void;
}) {
  const maxCatalogPrice = useMemo(() => {
    const prices = products.map((p) => parseSafeNumber(p.onlinePrice || p.shopPrice));
    return Math.max(50000, ...prices);
  }, [products]);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey>('ALL');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [maxPriceLimit, setMaxPriceLimit] = useState<number>(0); // 0 means no upper cap
  const [inStockOnly, setInStockOnly] = useState(false);
  const [solarOnly, setSolarOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'discount_desc'>('featured');
  const [layoutMode, setLayoutMode] = useState<'list' | 'grid'>('list');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Cart, Product Detail & Checkout State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<any | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [orderSubmitted, setOrderSubmitted] = useState<{ orderNumber: string; grandTotal: number } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    shippingAddress: '',
    paymentMode: 'UPI',
    notes: '',
  });

  const effectiveMaxPrice = maxPriceLimit > 0 ? maxPriceLimit : maxCatalogPrice;

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      const b = String(p.brand || 'KashiTech').trim();
      if (b) counts.set(b, (counts.get(b) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== 'ALL' && classifyProduct(p) !== categoryFilter) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(String(p.brand || 'KashiTech').trim())) return false;
      if (minDiscount > 0 && getDiscountPct(p) < minDiscount) return false;
      const sell = parseSafeNumber(p.onlinePrice || p.shopPrice);
      if (maxPriceLimit > 0 && sell > maxPriceLimit) return false;
      if (inStockOnly && parseSafeNumber(p.stockQty) <= 0) return false;
      if (solarOnly && !p.isSolar) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.brand || ''} ${p.categoryName || ''} ${p.sku || ''} ${JSON.stringify(p.specs || {})}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => parseSafeNumber(a.onlinePrice || a.shopPrice) - parseSafeNumber(b.onlinePrice || b.shopPrice));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => parseSafeNumber(b.onlinePrice || b.shopPrice) - parseSafeNumber(a.onlinePrice || a.shopPrice));
    }
    if (sortBy === 'discount_desc') {
      return [...list].sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
    }
    return list;
  }, [products, categoryFilter, selectedBrands, minDiscount, maxPriceLimit, inStockOnly, solarOnly, search, sortBy]);

  // Build 4 Flipkart/Amazon-Style 2x2 Quadrant Showcase Cards (always fills all 4 columns!)
  const quadShowcases = useMemo(() => {
    const groups: Array<{
      key: CategoryKey;
      title: string;
      badgeBg: string;
      cta: string;
      items: any[];
    }> = [
      {
        key: 'AC_COOLING',
        title: 'Inverter Split ACs & Desert Coolers',
        badgeBg: '#ECFDF5',
        cta: 'See all cooling deals',
        items: products.filter((p) => ['AC_COOLING', 'COOLER'].includes(classifyProduct(p))).slice(0, 4),
      },
      {
        key: 'TV_LED',
        title: 'Smart LED TVs & Dish / DTH Sets',
        badgeBg: '#EEF2FF',
        cta: 'Shop TVs & DTH dish',
        items: products.filter((p) => ['TV_LED', 'DISH_DTH'].includes(classifyProduct(p))).slice(0, 4),
      },
      {
        key: 'FRIDGE',
        title: 'Fridges, Freezers & Washing Machines',
        badgeBg: '#F0F9FF',
        cta: 'Shop fridge & laundry',
        items: products.filter((p) => ['FRIDGE', 'WASHER'].includes(classifyProduct(p))).slice(0, 4),
      },
      {
        key: 'FAN_FARATA',
        title: 'Ceiling/Farata Fans, RO & Solar',
        badgeBg: '#FFF7ED',
        cta: 'Explore fans & solar',
        items: products.filter((p) => ['FAN_FARATA', 'RO_GEYSER', 'SOLAR_POWER'].includes(classifyProduct(p))).slice(0, 4),
      },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [products]);

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotals = useMemo(() => {
    let subtotal = 0;
    let gstTotal = 0;
    cart.forEach(({ product, qty }) => {
      const unit = parseSafeNumber(product.onlinePrice || product.shopPrice);
      const gstRate = parseSafeNumber(product.gstRate || 18);
      const line = unit * qty;
      subtotal += line;
      gstTotal += Math.round((line * gstRate) / 100);
    });
    return { subtotal, gstTotal, grandTotal: subtotal + gstTotal };
  }, [cart]);

  function addToCart(product: any, qty = 1, openCartAfter = false) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { product, qty }];
    });
    setOrderSubmitted(null);
    if (openCartAfter) setCartOpen(true);
  }

  function buyNowProduct(product: any, qty = 1) {
    setCart((prev) => {
      const exists = prev.some((i) => i.product.id === product.id);
      if (exists) return prev;
      return [{ product, qty }, ...prev];
    });
    setOrderSubmitted(null);
    setCartOpen(true);
  }

  function openInquiryForProduct(p: any) {
    const sell = formatOptionalPrice(p.onlinePrice, p.shopPrice) || 'Showroom Quote';
    const specsList =
      p.specs && typeof p.specs === 'object' && Object.keys(p.specs).length > 0
        ? Object.entries(p.specs).map(([k, v]) => `${k}: ${String(v)}`)
        : [`${p.warrantyMonths || 12} Months Official Warranty`, `GST ${parseSafeNumber(p.gstRate || 18)}% Invoice`];
    onOpenInquiry({
      serviceType: 'electronics',
      title: p.name,
      subtitle: `${p.brand} • ${p.categoryName}`,
      priceLabel: sell,
      approxTime: `Warranty: ${p.warrantyMonths || 12} Months`,
      serviceMode: p.isSolar ? 'PM Surya Ghar Subsidy + Installation' : 'Same-Day Varanasi Delivery & Installation',
      productsUsed: `Brand: ${p.brand} • SKU: ${p.sku} • Model: ${p.modelNo || 'Latest'}`,
      details: `Request installation booking, bulk pricing, or EMI callback from Kashi Electronics Head Office (${KASHI_HQ.shortAddress}).`,
      imageUrl: getProductImage(p),
      specs: specsList,
    });
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const res = await verticalsOpsService.placePublicElectronicsOrder({
        customerName: checkoutForm.customerName.trim(),
        customerPhone: checkoutForm.customerPhone.trim(),
        customerEmail: checkoutForm.customerEmail.trim(),
        shippingAddress: checkoutForm.shippingAddress.trim(),
        paymentMode: checkoutForm.paymentMode,
        notes: checkoutForm.notes.trim(),
        items: cart.map(({ product, qty }) => ({
          productId: product.id,
          name: product.name,
          qty,
          price: parseSafeNumber(product.onlinePrice || product.shopPrice),
          gstRate: parseSafeNumber(product.gstRate || 18),
        })),
      });
      const ordNum = res.data?.orderNumber || `ELC-ORD-${Date.now().toString().slice(-6)}`;
      const gTotal = Number(res.data?.grandTotal || cartTotals.grandTotal);
      setOrderSubmitted({ orderNumber: ordNum, grandTotal: gTotal });
      setCart([]);
      onOrderSuccess(`Order ${ordNum} placed cleanly (₹${gTotal.toLocaleString('en-IN')}) — Synced to Kashi Electronics Desk!`);
    } finally {
      setPlacing(false);
    }
  }

  function resetAllFilters() {
    setSearch('');
    setCategoryFilter('ALL');
    setSelectedBrands([]);
    setMinDiscount(0);
    setMaxPriceLimit(0);
    setInStockOnly(false);
    setSolarOnly(false);
  }

  const toggleBrand = (b: string) => {
    setSelectedBrands((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]));
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('electronics-amazon-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const FilterPanelContent = (
    <div className="space-y-5 text-xs text-[#0F1111]">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5">
        <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#09090B]">
          <SlidersHorizontal size={14} /> Filters
        </span>
        {(categoryFilter !== 'ALL' || selectedBrands.length > 0 || minDiscount > 0 || maxPriceLimit > 0 || inStockOnly || solarOnly) && (
          <button type="button" onClick={resetAllFilters} className="border-0 bg-transparent text-[11px] font-bold text-[#007185] hover:underline cursor-pointer">
            Reset all
          </button>
        )}
      </div>

      {/* Category Facet */}
      <div>
        <h4 className="text-xs font-extrabold text-[#09090B] mb-2 m-0">Category</h4>
        <div className="space-y-1">
          {CATEGORY_TABS.map((cat) => {
            const cnt = cat.key === 'ALL' ? products.length : products.filter((p) => classifyProduct(p) === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key)}
                className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left border-0 cursor-pointer transition ${
                  categoryFilter === cat.key ? 'bg-amber-50 font-bold text-[#C7511F]' : 'bg-transparent text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-[10.5px] text-zinc-500">({cnt})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Checkboxes */}
      <div className="border-t border-zinc-200 pt-3">
        <h4 className="text-xs font-extrabold text-[#09090B] mb-2 m-0">Brands</h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((b) => (
            <label key={b.name} className="flex items-center justify-between gap-2 cursor-pointer text-xs text-zinc-800 hover:text-[#C7511F]">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b.name)}
                  onChange={() => toggleBrand(b.name)}
                  className="h-3.5 w-3.5 accent-[#007185] rounded"
                />
                <span>{b.name}</span>
              </span>
              <span className="text-[10.5px] text-zinc-400">({b.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Discount Filter */}
      <div className="border-t border-zinc-200 pt-3">
        <h4 className="text-xs font-extrabold text-[#09090B] mb-2 m-0">Discount</h4>
        <div className="space-y-1">
          {[0, 10, 20, 25, 35].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setMinDiscount(d)}
              className={`block w-full text-left border-0 bg-transparent px-1 py-1 text-xs cursor-pointer ${
                minDiscount === d ? 'font-extrabold text-[#C7511F]' : 'text-zinc-700 hover:text-[#C7511F]'
              }`}
            >
              {d === 0 ? 'All Discounts' : `${d}% Off or more`}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Slider + Presets */}
      <div className="border-t border-zinc-200 pt-3">
        <h4 className="text-xs font-extrabold text-[#09090B] mb-1.5 m-0">Price</h4>
        <p className="text-[11px] font-bold text-[#09090B] m-0 mb-2">
          ₹0 – ₹{effectiveMaxPrice.toLocaleString('en-IN')}{maxPriceLimit === 0 ? '+' : ''}
        </p>
        <input
          type="range"
          min={2000}
          max={maxCatalogPrice}
          step={1000}
          value={effectiveMaxPrice}
          onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
          className="w-full accent-[#007185] cursor-pointer"
        />
        {maxPriceLimit > 0 && (
          <button
            type="button"
            onClick={() => setMaxPriceLimit(0)}
            className="mt-1 border-0 bg-transparent p-0 text-[11px] font-semibold text-[#007185] hover:underline cursor-pointer"
          >
            Reset price range
          </button>
        )}
        <div className="mt-2 space-y-1">
          {[
            { label: 'Up to ₹15,000', val: 15000 },
            { label: 'Up to ₹45,000', val: 45000 },
            { label: 'Up to ₹90,000', val: 90000 },
          ].map((pr) => (
            <button
              key={pr.val}
              type="button"
              onClick={() => setMaxPriceLimit(pr.val)}
              className={`block w-full text-left border-0 bg-transparent px-1 py-0.5 text-xs cursor-pointer ${
                maxPriceLimit === pr.val ? 'font-extrabold text-[#C7511F]' : 'text-zinc-700 hover:text-[#C7511F]'
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Showroom Toggles */}
      <div className="border-t border-zinc-200 pt-3 space-y-2">
        <h4 className="text-xs font-extrabold text-[#09090B] m-0">Showroom Benefits</h4>
        <label className="flex items-center gap-2 cursor-pointer text-xs">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-3.5 w-3.5 accent-[#007185]" />
          In Stock at Sarnath Showroom
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs">
          <input type="checkbox" checked={solarOnly} onChange={(e) => setSolarOnly(e.target.checked)} className="h-3.5 w-3.5 accent-[#007185]" />
          PM Solar Subsidy Eligible
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* AMAZON-STYLE STOREFRONT UTILITY & SEARCH RIBBON */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-white p-3.5 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Voltas AC, Luminous Solar, LG QLED TV, Microtek Inverter, RO Purifier..."
            className="w-full rounded-xl border border-zinc-300 bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-xs font-medium text-[#09090B] focus:border-[#09090B] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenRepair}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-50"
          >
            <Wrench size={13} /> Repair Ticket
          </button>
          <button
            type="button"
            onClick={onOpenSolar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 cursor-pointer hover:bg-emerald-600 hover:text-white transition"
          >
            <Sun size={13} /> Solar Survey
          </button>
          <button
            type="button"
            onClick={() => {
              setOrderSubmitted(null);
              setCartOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFD814] border border-[#FCD200] px-4 py-2 text-xs font-extrabold text-[#0F1111] cursor-pointer hover:bg-[#F7CA00] shadow-xs"
          >
            <ShoppingCart size={14} />
            <span>Cart ({cartCount})</span>
            {cartCount > 0 && (
              <span className="rounded-md bg-[#0F1111] px-1.5 py-0.5 text-[10px] font-bold text-white">
                ₹{cartTotals.grandTotal.toLocaleString('en-IN')}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* FLIPKART-STYLE FULL-WIDTH CATEGORY PILL BAR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((cat) => {
          const cnt = cat.key === 'ALL' ? products.length : products.filter((p) => classifyProduct(p) === cat.key).length;
          const active = categoryFilter === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setCategoryFilter(cat.key);
                scrollToCatalog();
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border cursor-pointer transition ${
                active
                  ? 'border-[#09090B] bg-[#09090B] text-white shadow-xs'
                  : 'border-[#E6E0D5] bg-white text-[#09090B] hover:border-[#09090B]'
              }`}
            >
              <span>{cat.short}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1 (IMAGE 1 PATTERN): 4-COLUMN 2x2 QUADRANT CATEGORY SHOWCASE CARDS */}
      {quadShowcases.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quadShowcases.map((card) => (
            <div key={card.key} className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-white p-4 shadow-xs">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-[15px] font-extrabold leading-snug text-[#0F1111] m-0">{card.title}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter(card.key);
                      scrollToCatalog();
                    }}
                    className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 p-1 text-[#09090B] cursor-pointer hover:bg-zinc-200"
                    title="View category"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                {/* 2x2 Product Mini-Tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  {card.items.map((item) => {
                    const priceLbl = formatOptionalPrice(item.onlinePrice, item.shopPrice) || 'Quote';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setDetailProduct(item);
                          setDetailQty(1);
                        }}
                        className="group text-left border-0 bg-transparent p-0 cursor-pointer"
                      >
                        <div className="overflow-hidden rounded-xl border border-zinc-100 aspect-[4/3]" style={{ background: card.badgeBg }}>
                          <img
                            src={getProductImage(item)}
                            alt={item.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-1 text-[11px] font-bold text-[#0F1111] truncate m-0 group-hover:text-[#C7511F]">
                          {formatProductTitle(item.brand, item.name)}
                        </p>
                        <p className="text-[10.5px] font-extrabold text-emerald-700 m-0">Starting {priceLbl}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCategoryFilter(card.key);
                  scrollToCatalog();
                }}
                className="mt-3 text-left border-0 bg-transparent p-0 text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline cursor-pointer"
              >
                {card.cta} →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 2 (IMAGE 2 PATTERN): LEFT FILTER SIDEBAR + DETAILED PRODUCT FEED */}
      <div id="electronics-amazon-catalog" className="rounded-2xl border border-[#E6E0D5] bg-white p-4 sm:p-5 shadow-xs">
        {/* Catalog Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#09090B] cursor-pointer"
            >
              <Filter size={13} /> Filters
            </button>
            <div className="text-xs text-zinc-600">
              Showing <strong className="text-[#09090B]">{filteredProducts.length}</strong> of{' '}
              <strong className="text-[#09090B]">{products.length}</strong> Electronics &amp; Solar products
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-lg border border-zinc-300 bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-bold text-[#09090B]"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Discount: High to Low</option>
            </select>
            <div className="inline-flex rounded-lg border border-zinc-300 bg-[#FAF8F5] p-0.5">
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                className={`rounded-md px-2 py-1 border-0 cursor-pointer ${layoutMode === 'list' ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600'}`}
                title="Amazon List View"
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                className={`rounded-md px-2 py-1 border-0 cursor-pointer ${layoutMode === 'grid' ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600'}`}
                title="Grid View"
              >
                <Grid3X3 size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Left Sidebar + Right Product Results */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block w-60 shrink-0 border-r border-zinc-200 pr-5">
            {FilterPanelContent}
          </aside>

          {/* Product Results Area */}
          <div className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-[#FAF8F5] p-10 text-center space-y-2">
                <p className="text-sm font-bold text-[#09090B] m-0">No products match your current filter selection.</p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className={layoutMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-4'}>
                {filteredProducts.map((p) => {
                  const sellPrice = parseSafeNumber(p.onlinePrice || p.shopPrice);
                  const mrpPrice = parseSafeNumber(p.mrpPrice);
                  const offPct = getDiscountPct(p);
                  const imgSrc = getProductImage(p);
                  const inCart = cart.find((c) => c.product.id === p.id);
                  const specsList =
                    p.specs && typeof p.specs === 'object' ? Object.values(p.specs).map((v) => String(v)) : [];

                  if (layoutMode === 'grid') {
                    return (
                      <div key={p.id} className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 hover:border-zinc-400 transition">
                        <div>
                          <button
                            type="button"
                            onClick={() => { setDetailProduct(p); setDetailQty(1); }}
                            className="block w-full overflow-hidden rounded-xl bg-zinc-50 border border-zinc-100 aspect-[4/3] p-0 cursor-pointer"
                          >
                            <img src={imgSrc} alt={p.name} className="h-full w-full object-cover hover:scale-105 transition" />
                          </button>
                          <div className="mt-3">
                            <span className="text-[10.5px] font-bold uppercase text-zinc-500">{p.brand} • {p.categoryName}</span>
                            <button
                              type="button"
                              onClick={() => { setDetailProduct(p); setDetailQty(1); }}
                              className="block border-0 bg-transparent p-0 text-left cursor-pointer"
                            >
                              <h3 className="mt-1 text-sm font-bold text-[#0F1111] hover:text-[#C7511F] line-clamp-2 m-0">{p.name}</h3>
                            </button>
                            <div className="mt-1.5 flex items-baseline gap-2">
                              <span className="mono-num text-lg font-black text-[#0F1111]">₹{sellPrice.toLocaleString('en-IN')}</span>
                              {mrpPrice > sellPrice && (
                                <span className="text-xs text-zinc-500 line-through">₹{mrpPrice.toLocaleString('en-IN')}</span>
                              )}
                              {offPct > 0 && <span className="text-xs font-extrabold text-[#CC0C39]">({offPct}% off)</span>}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-zinc-100 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => addToCart(p, 1)}
                            className="flex-1 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2 px-3 text-xs font-bold text-[#0F1111] cursor-pointer"
                          >
                            {inCart ? `In Cart (${inCart.qty}) +` : 'Add to cart'}
                          </button>
                          <button
                            type="button"
                            onClick={() => buyNowProduct(p, 1)}
                            className="rounded-full bg-[#09090B] hover:bg-zinc-800 border-0 py-2 px-3 text-xs font-bold text-white cursor-pointer"
                          >
                            Order
                          </button>
                          <button
                            type="button"
                            onClick={() => openInquiryForProduct(p)}
                            className="rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 py-2 px-3 text-xs font-bold text-[#09090B] cursor-pointer"
                          >
                            Inquire
                          </button>
                        </div>
                      </div>
                    );
                  }

                  // AMAZON SEARCH LIST ROW (Image 2 style)
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-zinc-200 bg-white p-4 hover:border-zinc-400 transition"
                    >
                      {/* Left Product Image Box */}
                      <button
                        type="button"
                        onClick={() => { setDetailProduct(p); setDetailQty(1); }}
                        className="relative w-full sm:w-52 h-48 shrink-0 overflow-hidden rounded-xl border border-zinc-100 bg-[#F7F8FA] p-0 cursor-pointer group"
                      >
                        <img
                          src={imgSrc}
                          alt={p.name}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        {offPct >= 15 && (
                          <span className="absolute top-2 left-2 rounded-md bg-[#CC0C39] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {offPct}% OFF
                          </span>
                        )}
                      </button>

                      {/* Right Detailed Info + Pricing + Actions */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-zinc-500">
                            <span className="uppercase tracking-wide text-[#007185]">{p.brand}</span>
                            <span>•</span>
                            <span>{p.categoryName}</span>
                            <span>•</span>
                            <span className={parseSafeNumber(p.stockQty) > 0 ? 'text-emerald-700' : 'text-amber-700'}>
                              {parseSafeNumber(p.stockQty) > 0 ? `${parseSafeNumber(p.stockQty)} In Stock` : 'Booking Open'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => { setDetailProduct(p); setDetailQty(1); }}
                            className="border-0 bg-transparent p-0 text-left cursor-pointer"
                          >
                            <h3 className="mt-1 text-base sm:text-lg font-bold leading-snug text-[#0F1111] hover:text-[#C7511F] m-0">
                              {p.name}
                            </h3>
                          </button>

                          {/* Rating & Warranty Row */}
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                              4.6 <Star size={12} fill="#D97706" color="#D97706" />
                            </span>
                            <span className="text-zinc-500">| {p.warrantyMonths || 12} Months Official Warranty</span>
                            {p.isSolar && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                <Sun size={10} /> PM Surya Ghar Subsidy
                              </span>
                            )}
                          </div>

                          {/* Spec Chips */}
                          {specsList.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {specsList.slice(0, 4).map((sp, idx) => (
                                <span key={idx} className="rounded-md border border-zinc-200 bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                                  {sp}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Price Row */}
                          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                            <span className="mono-num text-2xl font-black text-[#0F1111]">
                              ₹{sellPrice.toLocaleString('en-IN')}
                            </span>
                            {mrpPrice > sellPrice && (
                              <span className="text-xs text-zinc-500">
                                M.R.P.: <span className="line-through">₹{mrpPrice.toLocaleString('en-IN')}</span>
                              </span>
                            )}
                            {offPct > 0 && (
                              <span className="text-xs font-extrabold text-[#CC0C39]">({offPct}% off)</span>
                            )}
                            <span className="text-[11px] text-zinc-500">+ {parseSafeNumber(p.gstRate || 18)}% GST Bill</span>
                          </div>

                          <p className="mt-1 text-[11.5px] text-zinc-600 m-0 flex flex-wrap items-center gap-1.5">
                            <Truck size={13} className="text-emerald-700" />
                            <span>
                              FREE Varanasi delivery or Pickup from <strong>Nai Bazzar, Sarnath</strong>
                            </span>
                          </p>
                        </div>

                        {/* CTA Action Buttons: Add to Cart, Place Order, Book / Inquire */}
                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addToCart(p, 1)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] px-5 py-2 text-xs font-bold text-[#0F1111] cursor-pointer shadow-2xs"
                          >
                            <ShoppingCart size={13} />
                            {inCart ? `Added (${inCart.qty}) — Add More` : 'Add to cart'}
                          </button>
                          <button
                            type="button"
                            onClick={() => buyNowProduct(p, 1)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] hover:bg-zinc-800 border-0 px-5 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            <ShoppingBag size={13} /> Book &amp; Order Now
                          </button>
                          <button
                            type="button"
                            onClick={() => openInquiryForProduct(p)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 px-4 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                          >
                            <Sparkles size={13} /> Full Details &amp; Inquire
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE FILTER DRAWER */}
      <ModernModal open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)} title="Filter Electronics & Solar">
        {FilterPanelContent}
      </ModernModal>

      {/* FULL PRODUCT DETAIL VIEW MODAL */}
      <ModernModal
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        title={detailProduct?.name || 'Product Specifications'}
        subtitle={detailProduct ? `${detailProduct.brand} • ${detailProduct.categoryName} • SKU ${detailProduct.sku}` : undefined}
        maxWidth="max-w-2xl"
      >
        {detailProduct && (() => {
          const sell = parseSafeNumber(detailProduct.onlinePrice || detailProduct.shopPrice);
          const mrp = parseSafeNumber(detailProduct.mrpPrice);
          const off = getDiscountPct(detailProduct);
          const specsEntries =
            detailProduct.specs && typeof detailProduct.specs === 'object' ? Object.entries(detailProduct.specs) : [];

          return (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5 overflow-hidden rounded-2xl border border-zinc-200 bg-[#FAF8F5] aspect-square">
                  <img src={getProductImage(detailProduct)} alt={detailProduct.name} className="h-full w-full object-cover" />
                </div>
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="mono-num text-2xl font-black text-[#0F1111]">₹{sell.toLocaleString('en-IN')}</span>
                    {mrp > sell && <span className="text-xs text-zinc-500 line-through">MRP ₹{mrp.toLocaleString('en-IN')}</span>}
                    {off > 0 && <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-extrabold text-rose-700">{off}% OFF</span>}
                  </div>
                  <p className="text-xs text-zinc-600 m-0">
                    GST {parseSafeNumber(detailProduct.gstRate || 18)}% Invoice • Warranty: {detailProduct.warrantyMonths || 12} Months
                  </p>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900 flex items-start gap-2">
                    <ShieldCheck size={15} className="shrink-0 mt-0.5 text-emerald-700" />
                    <span>Genuine brand product with installation support from {KASHI_HQ.shortAddress}.</span>
                  </div>

                  {specsEntries.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-extrabold uppercase text-zinc-500">Specifications</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {specsEntries.map(([k, v]) => (
                          <div key={k} className="rounded-lg border border-zinc-200 bg-[#FAF8F5] px-2.5 py-1.5 text-xs">
                            <span className="block text-[10px] font-bold uppercase text-zinc-500">{k}</span>
                            <span className="font-bold text-[#09090B]">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Qty & Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <div className="inline-flex items-center rounded-full border border-zinc-300 bg-white">
                      <button type="button" onClick={() => setDetailQty((q) => Math.max(1, q - 1))} className="border-0 bg-transparent px-3 py-1.5 cursor-pointer"><Minus size={12} /></button>
                      <span className="px-2 text-xs font-bold">{detailQty}</span>
                      <button type="button" onClick={() => setDetailQty((q) => q + 1)} className="border-0 bg-transparent px-3 py-1.5 cursor-pointer"><Plus size={12} /></button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(detailProduct, detailQty, true);
                        setDetailProduct(null);
                      }}
                      className="flex-1 rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2.5 px-4 text-xs font-extrabold text-[#0F1111] cursor-pointer"
                    >
                      Add to Cart &amp; Order
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const targetProd = detailProduct;
                      setDetailProduct(null);
                      openInquiryForProduct(targetProd);
                    }}
                    className="w-full rounded-full border border-[#09090B] bg-white hover:bg-zinc-50 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                  >
                    Book Demo / Installation Inquiry
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </ModernModal>

      {/* MULTI-ITEM CART & INSTANT ORDER PLACEMENT MODAL */}
      <ModernModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={orderSubmitted ? 'Order Confirmed!' : `Your Electronics Cart & Checkout (${cartCount})`}
        subtitle="Instant GST Order Placement & Sarnath Dispatch"
        maxWidth="max-w-xl"
      >
        {orderSubmitted ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={30} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#09090B] m-0">Order #{orderSubmitted.orderNumber} Confirmed!</h3>
              <p className="mt-1 text-xs text-zinc-600">
                Grand Total (incl. GST): <strong className="text-[#09090B]">₹{orderSubmitted.grandTotal.toLocaleString('en-IN')}</strong>
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Our team at {KASHI_HQ.shortAddress} ({KASHI_HQ.phoneDisplay}) will coordinate delivery &amp; installation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="rounded-xl bg-[#09090B] px-6 py-2.5 text-xs font-bold text-white border-0 cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500 space-y-3">
            <ShoppingCart size={32} className="mx-auto text-zinc-300" />
            <p className="m-0">Your cart is empty. Click &ldquo;Add to cart&rdquo; on any appliance or solar kit.</p>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="space-y-4">
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {cart.map(({ product, qty }) => {
                const unit = parseSafeNumber(product.onlinePrice || product.shopPrice);
                return (
                  <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#FAF8F5] p-2.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={getProductImage(product)} alt={product.name} className="h-11 w-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#09090B] truncate m-0">{product.name}</p>
                        <p className="text-[11px] text-zinc-500 m-0">₹{unit.toLocaleString('en-IN')} + {parseSafeNumber(product.gstRate || 18)}% GST</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white">
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.map((c) => c.product.id === product.id ? { ...c, qty: Math.max(1, c.qty - 1) } : c))}
                          className="border-0 bg-transparent px-2 py-1 cursor-pointer"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="px-1.5 font-bold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.map((c) => c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c))}
                          className="border-0 bg-transparent px-2 py-1 cursor-pointer"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((c) => c.product.id !== product.id))}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs space-y-1">
              <div className="flex justify-between"><span>Items Subtotal</span><strong className="mono-num">₹{cartTotals.subtotal.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>GST Invoice Tax</span><strong className="mono-num">₹{cartTotals.gstTotal.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between border-t border-zinc-200 pt-1 text-sm font-black text-[#09090B]">
                <span>Total Payable</span><span className="mono-num">₹{cartTotals.grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name *"
                value={checkoutForm.customerName}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, customerName: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Mobile / WhatsApp *"
                value={checkoutForm.customerPhone}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, customerPhone: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <input
              required
              placeholder="Full Varanasi Delivery Address (or Showroom Pickup) *"
              value={checkoutForm.shippingAddress}
              onChange={(e) => setCheckoutForm({ ...checkoutForm, shippingAddress: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <select
                value={checkoutForm.paymentMode}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, paymentMode: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="UPI">UPI / QR at Delivery</option>
                <option value="COD">Cash on Delivery</option>
                <option value="SHOWROOM_PICKUP">Pay at Sarnath Showroom</option>
              </select>
              <input
                placeholder="Notes (Preferred install slot, etc.)"
                value={checkoutForm.notes}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full rounded-full bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-3 text-xs font-extrabold text-[#0F1111] cursor-pointer shadow-xs"
            >
              {placing ? 'Placing Order...' : `Place Order & Book Dispatch (₹${cartTotals.grandTotal.toLocaleString('en-IN')})`}
            </button>
          </form>
        )}
      </ModernModal>
    </div>
  );
}
