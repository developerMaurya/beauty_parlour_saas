'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ClipboardList,
  Plus,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  collectAvailableYears,
  getCurrentMonthInput,
  getCurrentYearInput,
  getPeriodLabel,
  matchesPeriod,
  sumBillProductsQty,
  sumUdharProductsQty,
  type ParlourPeriodMode,
} from '@/lib/parlourAnalytics';

interface ParlourDashboardViewProps {
  categoriesCount: number;
  services: any[];
  packages: any[];
  offers: any[];
  products: any[];
  customersCount: number;
  bills: any[];
  inquiries: any[];
  accessories: any[];
  purchases: any[];
  onSelectTab: (tab: any) => void;
  onQuickOrderProduct: (product: any) => void;
  onQuickAddOrder: (requestType?: 'BUY_ACCESSORY' | 'NEW_PRODUCT' | 'MAINTENANCE') => void;
}

export function ParlourDashboardView({
  categoriesCount,
  services,
  packages,
  offers,
  products,
  customersCount,
  bills,
  inquiries,
  accessories,
  purchases,
  onSelectTab,
  onQuickOrderProduct,
  onQuickAddOrder,
}: ParlourDashboardViewProps) {
  const [periodMode, setPeriodMode] = useState<ParlourPeriodMode>('today');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthInput());
  const [selectedYear, setSelectedYear] = useState<string>(() => getCurrentYearInput());

  const availableYears = useMemo(() => collectAvailableYears(bills, inquiries), [bills, inquiries]);
  const periodLabel = getPeriodLabel(periodMode, selectedMonth, selectedYear);

  // Period-filtered bills & inquiries
  const periodBills = useMemo(
    () => bills.filter((b) => matchesPeriod(b.createdAt, periodMode, selectedMonth, selectedYear)),
    [bills, periodMode, selectedMonth, selectedYear],
  );
  const periodInquiries = useMemo(
    () => inquiries.filter((iq) => matchesPeriod(iq.createdAt, periodMode, selectedMonth, selectedYear)),
    [inquiries, periodMode, selectedMonth, selectedYear],
  );

  // Overall vs Period metrics
  const periodProductsSold = useMemo(() => sumBillProductsQty(periodBills), [periodBills]);
  const allProductsSold = useMemo(() => sumBillProductsQty(bills), [bills]);
  const periodBilled = useMemo(() => periodBills.reduce((s, b) => s + Number(b.grandTotal || 0), 0), [periodBills]);
  const periodCollected = useMemo(() => periodBills.reduce((s, b) => s + Number(b.paidAmount || 0), 0), [periodBills]);
  const periodUdhar = useMemo(() => periodBills.reduce((s, b) => s + Number(b.balanceAmount || 0), 0), [periodBills]);
  const periodUdharProductsQty = useMemo(() => sumUdharProductsQty(periodBills), [periodBills]);

  const allBilled = useMemo(() => bills.reduce((s, b) => s + Number(b.grandTotal || 0), 0), [bills]);
  const allCollected = useMemo(() => bills.reduce((s, b) => s + Number(b.paidAmount || 0), 0), [bills]);
  const allUdharDue = useMemo(() => bills.reduce((s, b) => s + Number(b.balanceAmount || 0), 0), [bills]);
  const allUdharProductsQty = useMemo(() => sumUdharProductsQty(bills), [bills]);
  const allUdharBillsCount = useMemo(() => bills.filter((b) => Number(b.balanceAmount || 0) > 0).length, [bills]);

  // Today / Month / Year quick snapshots
  const monthCollected = useMemo(
    () =>
      bills
        .filter((b) => matchesPeriod(b.createdAt, 'month', selectedMonth, selectedYear))
        .reduce((s, b) => s + Number(b.paidAmount || 0), 0),
    [bills, selectedMonth, selectedYear],
  );
  const yearCollected = useMemo(
    () =>
      bills
        .filter((b) => matchesPeriod(b.createdAt, 'year', selectedMonth, selectedYear))
        .reduce((s, b) => s + Number(b.paidAmount || 0), 0),
    [bills, selectedMonth, selectedYear],
  );

  // Active vs Inactive counts
  const activeServicesCount = useMemo(
    () => services.filter((s) => String(s.status || 'active').toLowerCase() === 'active').length,
    [services],
  );
  const inactiveServicesCount = Math.max(0, services.length - activeServicesCount);

  const activePackagesCount = useMemo(
    () => packages.filter((p) => String(p.status || 'active').toLowerCase() === 'active').length,
    [packages],
  );
  const inactivePackagesCount = Math.max(0, packages.length - activePackagesCount);

  const activeOffersCount = useMemo(
    () => offers.filter((o) => !o.isExpired && String(o.status || 'active').toLowerCase() === 'active').length,
    [offers],
  );
  const openInquiriesCount = useMemo(
    () => inquiries.filter((i) => !['CONVERTED', 'CLOSED'].includes(String(i.status || 'NEW').toUpperCase())).length,
    [inquiries],
  );

  // Low Stock List
  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => Number(p.stockQuantity || 0) <= Number(p.minStockAlert ?? 5))
        .sort((a, b) => Number(a.stockQuantity || 0) - Number(b.stockQuantity || 0)),
    [products],
  );

  // Pending Accessories & To-Order / Maintenance items ("kya kya mangwana hai")
  const pendingOrdersList = useMemo(
    () =>
      purchases.filter((p) =>
        ['PENDING', 'APPROVED', 'IN_MAINTENANCE'].includes(String(p.status || 'PENDING').toUpperCase()),
      ),
    [purchases],
  );
  const damagedAccessories = useMemo(
    () =>
      accessories.filter((a) =>
        ['needs_repair', 'maintenance', 'damaged'].includes(String(a.condition || 'good').toLowerCase()),
      ),
    [accessories],
  );

  // Top Most-Sold Products / Services / Packages in POS
  const topSoldItems = useMemo(() => {
    const map = new Map<
      string,
      { key: string; name: string; itemType: string; itemId: string; qty: number; revenue: number; udharQty: number }
    >();
    const sourceBills = periodMode === 'all' ? bills : periodBills.length > 0 ? periodBills : bills;
    for (const b of sourceBills) {
      const isUdhar = Number(b.balanceAmount || 0) > 0;
      const items: any[] = Array.isArray(b.items) ? b.items : [];
      for (const it of items) {
        const key = `${it.itemType || 'item'}:${it.itemId || it.name}`;
        const prev = map.get(key) || {
          key,
          name: String(it.name || 'Item'),
          itemType: String(it.itemType || 'product'),
          itemId: String(it.itemId || ''),
          qty: 0,
          revenue: 0,
          udharQty: 0,
        };
        const q = Math.max(1, Number(it.quantity || 1));
        prev.qty += q;
        prev.revenue += Number(it.totalPrice || 0);
        if (isUdhar) prev.udharQty += q;
        map.set(key, prev);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
  }, [bills, periodBills, periodMode]);

  // Gauge Meter metrics (use period if bills exist, else all-time context)
  const meterBilled = periodBilled > 0 ? periodBilled : allBilled;
  const meterCollected = periodBilled > 0 ? periodCollected : allCollected;
  const meterUdhar = periodBilled > 0 ? periodUdhar : allUdharDue;
  const collectionPct = meterBilled > 0 ? Math.min(100, Math.round((meterCollected / meterBilled) * 100)) : 100;

  // Monthly Bar Graph (6 months ending in selectedYear or current year)
  const monthlyBars = useMemo(() => {
    const yr = Number(selectedYear || getCurrentYearInput());
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const buckets = months.map((label, idx) => ({
      label,
      monthNum: idx,
      collected: 0,
      udhar: 0,
    }));
    for (const b of bills) {
      if (!b.createdAt) continue;
      const dt = new Date(b.createdAt);
      if (dt.getFullYear() === yr) {
        const m = dt.getMonth();
        buckets[m].collected += Number(b.paidAmount || 0);
        buckets[m].udhar += Number(b.balanceAmount || 0);
      }
    }
    const maxVal = Math.max(1, ...buckets.map((x) => x.collected + x.udhar));
    return { yr, buckets, maxVal };
  }, [bills, selectedYear]);

  // Revenue by Category (Product / Service / Package / Offer)
  const categoryRevenue = useMemo(() => {
    const totals = { product: 0, service: 0, package: 0, offer: 0 };
    const src = periodBills.length > 0 ? periodBills : bills;
    for (const b of src) {
      for (const it of b.items || []) {
        const tp = String(it.itemType || 'product').toLowerCase();
        if (tp in totals) {
          totals[tp as keyof typeof totals] += Number(it.totalPrice || 0);
        }
      }
    }
    const sum = Math.max(1, totals.product + totals.service + totals.package + totals.offer);
    return [
      { label: 'Products', value: totals.product, pct: Math.round((totals.product / sum) * 100), color: 'bg-[#09090B]' },
      { label: 'Services', value: totals.service, pct: Math.round((totals.service / sum) * 100), color: 'bg-rose-500' },
      { label: 'Packages', value: totals.package, pct: Math.round((totals.package / sum) * 100), color: 'bg-indigo-600' },
      { label: 'Offers', value: totals.offer, pct: Math.round((totals.offer / sum) * 100), color: 'bg-amber-500' },
    ];
  }, [bills, periodBills]);

  // Semi-circle gauge SVG geometry
  const gaugeRadius = 56;
  const gaugeCircumference = Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - collectionPct / 100);

  // Donut Chart geometry (Services Active vs Inactive + Packages Active)
  const totalCatalogItems = Math.max(1, services.length + packages.length + products.length);
  const srvPct = Math.round((services.length / totalCatalogItems) * 100);
  const pkgPct = Math.round((packages.length / totalCatalogItems) * 100);
  const prodPct = Math.max(0, 100 - srvPct - pkgPct);

  return (
    <div className="space-y-4">
      {/* ── PERIOD FILTER & QUICK ACTIONS BAR ─────────────────────────────── */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 px-1">
            Filter:
          </span>
          <div className="inline-flex flex-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-[11px]">
            {([
              { id: 'today', label: 'Today' },
              { id: 'month', label: 'Monthly' },
              { id: 'year', label: 'Yearly' },
              { id: 'all', label: 'All Time' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriodMode(tab.id)}
                className={`rounded-lg px-2.5 py-1.5 font-bold border-0 cursor-pointer transition ${
                  periodMode === tab.id ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {periodMode === 'month' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1 text-xs font-bold text-[#09090B]"
            />
          )}
          {periodMode === 'year' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1 text-xs font-bold text-[#09090B]"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickAddOrder('BUY_ACCESSORY')}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer hover:bg-amber-100"
          >
            <ClipboardList size={13} /> + Add To-Order / Mangwana
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('parlour-sell')}
            className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
          >
            <Plus size={13} /> New Sell Bill
          </button>
        </div>
      </div>

      {/* ── COMPACT MINI KPI CARDS (SMALL EXECUTIVE TILES) ────────────────── */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: `${periodLabel} Earnings`,
            value: `₹${periodCollected.toLocaleString('en-IN')}`,
            sub: `Billed ₹${periodBilled.toLocaleString('en-IN')} • Total ₹${allCollected.toLocaleString('en-IN')}`,
            accent: 'text-emerald-700',
            tab: 'parlour-bills',
          },
          {
            label: `${periodLabel} Products Sold`,
            value: `${periodProductsSold} pcs`,
            sub: `Total All Sold: ${allProductsSold} pcs • Bills: ${periodBills.length}`,
            accent: 'text-[#0F172A]',
            tab: 'parlour-sell',
          },
          {
            label: 'Total Udhar (Baaki)',
            value: `₹${allUdharDue.toLocaleString('en-IN')}`,
            sub: `${periodLabel}: ₹${periodUdhar.toLocaleString('en-IN')} • ${allUdharProductsQty} Udhar pcs (${allUdharBillsCount} bills)`,
            accent: allUdharDue > 0 ? 'text-rose-600' : 'text-emerald-700',
            tab: 'parlour-bills',
          },
          {
            label: `Inquiries (${periodLabel})`,
            value: String(periodInquiries.length),
            sub: `Total Inquiries: ${inquiries.length} • Open: ${openInquiriesCount}`,
            accent: 'text-indigo-700',
            tab: 'parlour-inquiries',
          },
          {
            label: 'Services (Active/Inact)',
            value: `${services.length} Total`,
            sub: `${activeServicesCount} Active • ${inactiveServicesCount} Inactive`,
            accent: 'text-[#0F172A]',
            tab: 'parlour-services',
          },
          {
            label: 'Packages / Plans',
            value: `${packages.length} Plans`,
            sub: `${activePackagesCount} Active • ${inactivePackagesCount} Inactive`,
            accent: 'text-indigo-700',
            tab: 'parlour-packages',
          },
          {
            label: 'Products & Low Stock',
            value: `${products.length} Items`,
            sub: lowStockProducts.length > 0 ? `${lowStockProducts.length} Low Stock Alert` : 'All Stock Healthy',
            accent: lowStockProducts.length > 0 ? 'text-amber-700' : 'text-emerald-700',
            tab: 'parlour-products',
          },
          {
            label: 'Offers & Customers',
            value: `${activeOffersCount} Active Offers`,
            sub: `Customers: ${customersCount} • Categories: ${categoriesCount}`,
            accent: 'text-[#0F172A]',
            tab: 'parlour-offers',
          },
          {
            label: 'Accessories & Mangwana',
            value: `${accessories.length} Equip.`,
            sub: `To-Order / Fix: ${pendingOrdersList.length + damagedAccessories.length}`,
            accent: pendingOrdersList.length > 0 ? 'text-amber-700' : 'text-[#0F172A]',
            tab: 'parlour-accessories',
          },
          {
            label: 'Month vs Year Jama',
            value: `₹${monthCollected.toLocaleString('en-IN')}`,
            sub: `Yearly Total: ₹${yearCollected.toLocaleString('en-IN')} (${periodUdharProductsQty} period Udhar pcs)`,
            accent: 'text-emerald-700',
            tab: 'parlour-bills',
          },
        ].map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onSelectTab(k.tab)}
            className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-left cursor-pointer hover:border-indigo-400 transition shadow-2xs"
          >
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 truncate">{k.label}</div>
            <div className={`mono-num mt-1 text-base font-extrabold leading-tight ${k.accent}`}>{k.value}</div>
            <div className="mt-0.5 text-[10.5px] font-medium text-slate-500 line-clamp-1">{k.sub}</div>
          </button>
        ))}
      </div>

      {/* ── CHARTS, SPEEDOMETER METER & BAR GRAPHS ────────────────────────── */}
      <div className="grid gap-3.5 lg:grid-cols-3">
        {/* 1. Collection Speedometer Meter */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0">
                Collection vs Udhar Meter
              </h3>
              <p className="text-[11px] text-zinc-500 m-0">
                {periodBilled > 0 ? `${periodLabel} Recovery` : 'Overall Ecosystem Recovery'}
              </p>
            </div>
            <span className="mono-num rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">
              {collectionPct}%
            </span>
          </div>

          <div className="my-2 flex flex-col items-center">
            <svg viewBox="0 0 140 82" className="w-44 h-24 overflow-visible">
              <path
                d="M 14 70 A 56 56 0 0 1 126 70"
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 14 70 A 56 56 0 0 1 126 70"
                fill="none"
                stroke={collectionPct >= 75 ? '#10B981' : collectionPct >= 45 ? '#F59E0B' : '#EF4444'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={gaugeCircumference}
                strokeDashoffset={gaugeOffset}
              />
              <text x="70" y="56" textAnchor="middle" className="fill-[#09090B] text-[18px] font-extrabold">
                {collectionPct}%
              </text>
              <text x="70" y="70" textAnchor="middle" className="fill-zinc-500 text-[8.5px] font-semibold">
                CASH COLLECTED
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-zinc-100 pt-2.5">
            <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5">
              <span className="text-[10px] font-bold text-emerald-700 uppercase block">Collected</span>
              <strong className="mono-num text-emerald-800">₹{meterCollected.toLocaleString('en-IN')}</strong>
            </div>
            <div className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-right">
              <span className="text-[10px] font-bold text-rose-700 uppercase block">Udhar Due</span>
              <strong className="mono-num text-rose-700">₹{meterUdhar.toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>

        {/* 2. Monthly Revenue & Udhar Bar Graph */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0">
                Yearly Bar Graph ({monthlyBars.yr})
              </h3>
              <p className="text-[11px] text-zinc-500 m-0">Monthly Collected vs Udhar</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Paid
              </span>
              <span className="inline-flex items-center gap-1 text-rose-600">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Udhar
              </span>
            </div>
          </div>

          <div className="grid grid-cols-12 items-end gap-1.5 h-28 pt-2 border-b border-zinc-200 pb-1">
            {monthlyBars.buckets.map((b) => {
              const total = b.collected + b.udhar;
              const colH = Math.round((b.collected / monthlyBars.maxVal) * 100);
              const udhH = Math.round((b.udhar / monthlyBars.maxVal) * 100);
              return (
                <div key={b.label} className="flex flex-col items-center gap-1 h-full justify-end" title={`${b.label}: Paid ₹${b.collected.toLocaleString('en-IN')}, Udhar ₹${b.udhar.toLocaleString('en-IN')}`}>
                  <div className="w-full flex flex-col justify-end items-center h-20 gap-0.5">
                    {udhH > 0 && (
                      <div className="w-full max-w-[14px] rounded-t bg-rose-400" style={{ height: `${Math.max(4, udhH)}%` }} />
                    )}
                    <div
                      className={`w-full max-w-[14px] ${udhH > 0 ? 'rounded-b' : 'rounded'} ${total > 0 ? 'bg-emerald-500' : 'bg-zinc-100'}`}
                      style={{ height: `${total > 0 ? Math.max(6, colH) : 4}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-zinc-500">{b.label}</span>
                </div>
              );
            })}
          </div>

          {/* Product / Service / Package Revenue Split Bars */}
          <div className="space-y-1">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              {categoryRevenue.map((c) =>
                c.pct > 0 ? <div key={c.label} className={c.color} style={{ width: `${c.pct}%` }} title={`${c.label}: ₹${c.value.toLocaleString('en-IN')}`} /> : null,
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-zinc-600">
              {categoryRevenue.map((c) => (
                <span key={c.label} className="inline-flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${c.color}`} />
                  {c.label}: ₹{c.value.toLocaleString('en-IN')}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Catalog Mix & Active/Inactive Circle Graph */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0">
                Catalog &amp; Status Circle Graph
              </h3>
              <p className="text-[11px] text-zinc-500 m-0">Services, Plans &amp; Products Mix</p>
            </div>
            <span className="mono-num text-xs font-extrabold text-[#09090B]">{totalCatalogItems} Total</span>
          </div>

          <div className="flex items-center justify-around gap-3 my-2">
            <div
              className="relative h-24 w-24 shrink-0 rounded-full flex items-center justify-center"
              style={{
                background: `conic-gradient(#F43F5E 0% ${srvPct}%, #4F46E5 ${srvPct}% ${srvPct + pkgPct}%, #09090B ${srvPct + pkgPct}% 100%)`,
              }}
            >
              <div className="h-14 w-14 rounded-full bg-white flex flex-col items-center justify-center">
                <span className="mono-num text-xs font-extrabold text-[#09090B]">{activeServicesCount + activePackagesCount}</span>
                <span className="text-[8.5px] font-bold text-zinc-500 uppercase">Active</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px] flex-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-zinc-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Services
                </span>
                <span className="mono-num font-bold">{services.length} ({activeServicesCount}✓ / {inactiveServicesCount}✕)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-zinc-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> Packages
                </span>
                <span className="mono-num font-bold">{packages.length} ({activePackagesCount}✓ / {inactivePackagesCount}✕)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-zinc-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#09090B]" /> Products
                </span>
                <span className="mono-num font-bold">{products.length} ({prodPct}%)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10.5px] border-t border-zinc-100 pt-2">
            <div className="rounded-lg bg-zinc-50 px-2.5 py-1.5 font-semibold text-zinc-700">
              Active Offers: <strong className="text-[#09090B]">{activeOffersCount}</strong>
            </div>
            <div className="rounded-lg bg-zinc-50 px-2.5 py-1.5 font-semibold text-zinc-700 text-right">
              Open Inquiries: <strong className="text-indigo-700">{openInquiriesCount}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* ── ACTIONABLE LISTS: MOST USED IN SELL • LOW STOCK • ACCESSORIES TO ORDER ── */}
      <div className="grid gap-3.5 lg:grid-cols-3">
        {/* 1. Most Sold / Frequently Used Items */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0 flex items-center gap-1.5">
              <TrendingUp size={14} className="text-indigo-600" /> Most Used / Top Selling
            </h3>
            <button type="button" onClick={() => onSelectTab('parlour-sell')} className="border-0 bg-transparent text-[11px] font-bold text-indigo-600 cursor-pointer">
              Open POS →
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {topSoldItems.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4 text-center">No sales recorded yet.</p>
            ) : (
              topSoldItems.slice(0, 8).map((item, idx) => {
                const maxQty = topSoldItems[0]?.qty || 1;
                const barW = Math.max(12, Math.round((item.qty / maxQty) * 100));
                const prodMatch = item.itemType === 'product' ? products.find((p) => p.id === item.itemId) : null;
                return (
                  <div key={item.key} className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#09090B] truncate">
                        #{idx + 1} {item.name}
                      </span>
                      <span className="mono-num font-extrabold text-indigo-700 shrink-0">
                        {item.qty} sold • ₹{item.revenue.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${barW}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-500">
                      <span className="uppercase">{item.itemType}</span>
                      <span>
                        {item.udharQty > 0 ? `${item.udharQty} on Udhar • ` : ''}
                        {prodMatch ? `Stock Left: ${Number(prodMatch.stockQuantity || 0)} ${prodMatch.unit || 'pcs'}` : 'High Demand'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. Low Stock Products Alert List */}
        <div className="rounded-2xl border border-amber-200 bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-amber-900 m-0 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-600" /> Low Stock Products ({lowStockProducts.length})
            </h3>
            <button type="button" onClick={() => onSelectTab('parlour-products')} className="border-0 bg-transparent text-[11px] font-bold text-indigo-600 cursor-pointer">
              All Products →
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {lowStockProducts.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-xs font-bold text-emerald-700">
                All products are well stocked!
              </div>
            ) : (
              lowStockProducts.map((p) => {
                const qty = Number(p.stockQuantity || 0);
                return (
                  <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/40 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#09090B] truncate">{p.name}</div>
                      <div className="text-[10.5px] font-semibold text-zinc-600">
                        Left: <strong className={qty <= 0 ? 'text-rose-600' : 'text-amber-700'}>{qty} {p.unit || 'pcs'}</strong> • Min Alert: {Number(p.minStockAlert ?? 5)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickOrderProduct(p)}
                      className="shrink-0 rounded-lg bg-[#09090B] border-0 px-2.5 py-1.5 text-[10.5px] font-bold text-white cursor-pointer hover:bg-zinc-800"
                    >
                      + Mangwao
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 3. Accessories & Items to Order (Mangwana Checklist) */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0 flex items-center gap-1.5">
              <ShoppingBag size={14} className="text-emerald-600" /> To-Order / Mangwana ({pendingOrdersList.length + damagedAccessories.length})
            </h3>
            <button
              type="button"
              onClick={() => onQuickAddOrder('BUY_ACCESSORY')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
            >
              <Plus size={11} /> Add
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {pendingOrdersList.length === 0 && damagedAccessories.length === 0 ? (
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 text-center space-y-2">
                <p className="text-xs text-zinc-500 m-0">Koi pending item ya kharab accessory nahi hai.</p>
                <button
                  type="button"
                  onClick={() => onQuickAddOrder('BUY_ACCESSORY')}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  + Add Item to Remember
                </button>
              </div>
            ) : (
              <>
                {pendingOrdersList.map((po) => (
                  <div key={po.id} className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#09090B] truncate">{po.itemName}</div>
                      <div className="text-[10.5px] text-zinc-500 truncate">
                        {po.requestType === 'BUY_ACCESSORY' ? 'Accessory Order' : po.requestType === 'MAINTENANCE' ? 'Repair' : 'Stock Order'} • ×{po.quantity || 1}
                        {po.reason ? ` • ${po.reason}` : ''}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase ${
                      po.priority === 'URGENT' || po.priority === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {po.priority || 'MEDIUM'}
                    </span>
                  </div>
                ))}
                {damagedAccessories.map((acc) => (
                  <div key={acc.id} className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#09090B] truncate">{acc.name}</div>
                      <div className="text-[10.5px] text-rose-700 font-semibold">Condition: {String(acc.condition).replace('_', ' ')}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectTab('parlour-accessories')}
                      className="shrink-0 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[10.5px] font-bold text-rose-700 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
