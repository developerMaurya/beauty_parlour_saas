export type ParlourPeriodMode = 'today' | 'month' | 'year' | 'all' | 'udhar_all';

export function getTodayDateInput(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentMonthInput(): string {
  return getTodayDateInput().slice(0, 7);
}

export function getCurrentYearInput(): string {
  return String(new Date().getFullYear());
}

/**
 * Checks whether a timestamp falls into the chosen Today / Month / Year / All window.
 */
export function matchesPeriod(
  rawDate: string | Date | null | undefined,
  mode: ParlourPeriodMode,
  selectedMonth: string,
  selectedYear: string,
): boolean {
  if (mode === 'all' || mode === 'udhar_all') return true;
  if (!rawDate) return false;
  const dt = new Date(rawDate);
  if (Number.isNaN(dt.getTime())) return false;

  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');

  if (mode === 'today') {
    return `${y}-${m}-${d}` === getTodayDateInput();
  }
  if (mode === 'month') {
    return `${y}-${m}` === (selectedMonth || getCurrentMonthInput());
  }
  if (mode === 'year') {
    return String(y) === (selectedYear || getCurrentYearInput());
  }
  return true;
}

export function getPeriodLabel(
  mode: ParlourPeriodMode,
  selectedMonth: string,
  selectedYear: string,
): string {
  if (mode === 'today') return 'Today';
  if (mode === 'month') return selectedMonth || getCurrentMonthInput();
  if (mode === 'year') return `Year ${selectedYear || getCurrentYearInput()}`;
  if (mode === 'udhar_all') return 'All Pending Udhar';
  return 'All Time';
}

export function collectAvailableYears(bills: any[], inquiries: any[]): string[] {
  const years = new Set<string>([getCurrentYearInput()]);
  for (const b of bills) {
    if (b?.createdAt) {
      const y = new Date(b.createdAt).getFullYear();
      if (!Number.isNaN(y) && y > 2000) years.add(String(y));
    }
  }
  for (const iq of inquiries) {
    if (iq?.createdAt) {
      const y = new Date(iq.createdAt).getFullYear();
      if (!Number.isNaN(y) && y > 2000) years.add(String(y));
    }
  }
  return Array.from(years).sort((a, b) => Number(b) - Number(a));
}

export function sumBillProductsQty(billList: any[]): number {
  let qty = 0;
  for (const b of billList) {
    const items: any[] = Array.isArray(b.items) ? b.items : [];
    for (const it of items) {
      if (String(it.itemType || 'product').toLowerCase() === 'product') {
        qty += Math.max(1, Number(it.quantity || 1));
      }
    }
  }
  return qty;
}

export function sumUdharProductsQty(billList: any[]): number {
  let qty = 0;
  for (const b of billList) {
    if (Number(b.balanceAmount || 0) <= 0) continue;
    const items: any[] = Array.isArray(b.items) ? b.items : [];
    for (const it of items) {
      if (String(it.itemType || 'product').toLowerCase() === 'product') {
        qty += Math.max(1, Number(it.quantity || 1));
      }
    }
  }
  return qty;
}
