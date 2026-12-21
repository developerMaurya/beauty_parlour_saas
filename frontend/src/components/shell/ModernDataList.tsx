'use client';

import React, { useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight, SlidersHorizontal, ArrowUpDown, Eye, X, PhoneCall, Mail, Trash2 } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';

export interface DataColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  sortValue?: (row: T) => string | number;
  render: (row: T, index: number) => React.ReactNode;
}

interface ModernDataListProps<T> {
  title: string;
  subtitle?: string;
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T, idx: number) => string;
  searchKeys: (row: T) => string;
  searchPlaceholder?: string;
  filterOptions?: Array<{ value: string; label: string }>;
  getFilterValue?: (row: T) => string;
  defaultPageSize?: number;
  headerRight?: React.ReactNode;
  emptyText?: string;
  onRowClick?: (row: T) => void;
  onViewRow?: (row: T) => void;
  hideView?: boolean;
  activeRowId?: string | null;
  renderInspectActions?: (row: T, close: () => void) => React.ReactNode;
  onBulkDelete?: (selectedRows: T[], clearSelection: () => void) => void;
  bulkDeleteLabel?: string;
}

function formatInspectValue(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') return Number.isFinite(val) ? val.toLocaleString('en-IN') : '—';
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) return val.map((v) => formatInspectValue(v)).join(', ');
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function ModernDataList<T>({
  title,
  subtitle,
  rows,
  columns,
  getRowId,
  searchKeys,
  searchPlaceholder = 'Fast search by name, ID, phone...',
  filterOptions,
  getFilterValue,
  defaultPageSize = 8,
  headerRight,
  emptyText = 'No matching records found.',
  onRowClick,
  onViewRow,
  hideView = false,
  activeRowId,
  renderInspectActions,
  onBulkDelete,
  bulkDeleteLabel = 'Delete Selected',
}: ModernDataListProps<T>) {
  const [search, setSearch] = useState('');
  const [filterVal, setFilterVal] = useState('ALL');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(1);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [inspectRow, setInspectRow] = useState<T | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const indexedRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (filterVal !== 'ALL' && getFilterValue) {
        if (getFilterValue(row) !== filterVal) return false;
      }
      if (!q) return true;
      return searchKeys(row).toLowerCase().includes(q);
    });

    if (sortCol) {
      const colDef = columns.find((c) => c.key === sortCol);
      if (colDef?.sortValue) {
        const getter = colDef.sortValue;
        return [...filtered].sort((a, b) => {
          const av = getter(a);
          const bv = getter(b);
          if (typeof av === 'number' && typeof bv === 'number') {
            return sortDir === 'asc' ? av - bv : bv - av;
          }
          return sortDir === 'asc'
            ? String(av).localeCompare(String(bv))
            : String(bv).localeCompare(String(av));
        });
      }
    }
    return filtered;
  }, [rows, search, filterVal, getFilterValue, searchKeys, sortCol, sortDir, columns]);

  const effectivePageSize = pageSize === 0 ? Math.max(1, indexedRows.length) : pageSize;
  const totalPages = Math.max(1, Math.ceil(indexedRows.length / effectivePageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * effectivePageSize;
  const pagedRows = indexedRows.slice(startIdx, startIdx + effectivePageSize);

  const hasBulk = Boolean(onBulkDelete);
  const pagedIds = useMemo(
    () => pagedRows.map((row, idx) => getRowId(row, startIdx + idx)),
    [pagedRows, getRowId, startIdx],
  );
  const indexedIdMap = useMemo(() => {
    const map = new Map<string, T>();
    indexedRows.forEach((row, idx) => map.set(getRowId(row, idx), row));
    return map;
  }, [indexedRows, getRowId]);
  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => indexedIdMap.has(id)),
    [selectedIds, indexedIdMap],
  );
  const selectedRows = useMemo(
    () => validSelectedIds.map((id) => indexedIdMap.get(id)!).filter(Boolean),
    [validSelectedIds, indexedIdMap],
  );
  const allPagedSelected =
    hasBulk && pagedIds.length > 0 && pagedIds.every((id) => validSelectedIds.includes(id));

  function toggleRowSelection(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function togglePageSelection() {
    if (allPagedSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pagedIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pagedIds])));
    }
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  function toggleSort(key: string) {
    if (sortCol === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(key);
      setSortDir('asc');
    }
  }

  return (
    <div className="kashi-card overflow-hidden bg-white">
      {/* Toolbar Header */}
      <div className="flex flex-col gap-3 border-b border-[#E5E7EB] bg-[#F8FAFC]/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="m-0 text-base font-semibold text-[#1F2937] sm:text-lg">{title}</h3>
            <span className="mono-num rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-semibold text-[#09090B]">
              {indexedRows.length}
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-[13px] text-[#6B7280]">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 min-w-[170px] sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6B7280]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className={`w-full sm:w-56 rounded-xl border border-[#E5E7EB] bg-white py-2 pl-8 ${search ? 'pr-7' : 'pr-3'} text-xs font-medium text-[#1F2937] outline-none transition focus:border-[#09090B] focus:ring-2 focus:ring-[#09090B]/10`}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2 top-2 rounded p-0.5 text-zinc-400 hover:text-[#09090B] border-0 bg-transparent cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {filterOptions && filterOptions.length > 0 && (
            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#6B7280]" />
              <select
                value={filterVal}
                onChange={(e) => {
                  setFilterVal(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#E5E7EB] bg-white py-2 pl-8 pr-7 text-xs font-bold text-[#09090B] outline-none cursor-pointer"
              >
                <option value="ALL">All Filter</option>
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {headerRight}
        </div>
      </div>

      {/* Multi-Select Bulk Action Bar */}
      {hasBulk && validSelectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono-num rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {validSelectedIds.length} Selected
            </span>
            {indexedRows.length > validSelectedIds.length && (
              <button
                type="button"
                onClick={() => setSelectedIds(Array.from(indexedIdMap.keys()))}
                className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-800 cursor-pointer hover:bg-rose-100"
              >
                Select All {indexedRows.length}
              </button>
            )}
            <button
              type="button"
              onClick={clearSelection}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-700 cursor-pointer hover:bg-zinc-100"
            >
              Clear
            </button>
          </div>
          <button
            type="button"
            onClick={() => onBulkDelete?.(selectedRows, clearSelection)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-rose-700 shadow-xs"
          >
            <Trash2 size={13} /> {bulkDeleteLabel} ({validSelectedIds.length})
          </button>
        </div>
      )}

      {/* Unified Responsive Table (Same Web Layout Across Desktop & Mobile with Horizontal Scroll) */}
      <div className="w-full overflow-x-auto">
        <table className="min-w-[660px] w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {hasBulk && (
                <th className="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={allPagedSelected}
                    onChange={togglePageSelection}
                    aria-label="Select all rows on page"
                    className="h-4 w-4 accent-[#09090B] cursor-pointer rounded"
                  />
                </th>
              )}
              <th className="w-12 px-4 py-3 text-center">#</th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] hover:text-[#09090B] cursor-pointer"
                    >
                      {col.label}
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
              {!hideView && <th className="w-20 px-3 py-3 text-center">View</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]/70">
            {pagedRows.map((row, idx) => {
              const rowId = getRowId(row, startIdx + idx);
              const isSelected = activeRowId === rowId;
              const isChecked = validSelectedIds.includes(rowId);
              return (
                <tr
                  key={rowId}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition ${onRowClick ? 'cursor-pointer' : ''} ${
                    isChecked ? 'bg-indigo-50/60' : isSelected ? 'bg-[#F4F4F5]/90' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  {hasBulk && (
                    <td className="px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleRowSelection(rowId)}
                        aria-label={`Select row ${startIdx + idx + 1}`}
                        className="h-4 w-4 accent-[#09090B] cursor-pointer rounded"
                      />
                    </td>
                  )}
                  <td className="mono-num px-4 py-3 text-center font-bold text-[#6B7280]">
                    {startIdx + idx + 1}
                  </td>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 ${
                        col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                      }`}
                    >
                      {col.render(row, startIdx + idx)}
                    </td>
                  ))}
                  {!hideView && (
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onViewRow) onViewRow(row);
                          else setInspectRow(row);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                        title="View Full Record Details"
                      >
                        <Eye size={12} /> View
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            {pagedRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (hideView ? 1 : 2) + (hasBulk ? 1 : 0)} className="px-4 py-10 text-center text-xs font-semibold text-[#6B7280]">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Record Details View Modal */}
      <ModernModal
        open={Boolean(inspectRow)}
        onClose={() => setInspectRow(null)}
        title={`${title} — Full Record Details`}
        maxWidth="max-w-xl"
      >
        {inspectRow && (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              {Object.entries(inspectRow as Record<string, unknown>)
                .filter(([k]) => !/password|hash|secret|token|salt|_id|tenantId/i.test(k))
                .map(([k, v]) => {
                  const strVal = typeof v === 'string' ? v.trim() : '';
                  const isPhone = /phone|mobile|whatsapp/i.test(k) && strVal.replace(/\D/g, '').length >= 10;
                  const isEmail = /email/i.test(k) && strVal.includes('@');
                  const isImg = /image|photo|avatar|logo/i.test(k) && (strVal.startsWith('http') || strVal.startsWith('/images/'));
                  return (
                    <div key={k} className="rounded-xl border border-zinc-200 bg-[#F8FAFC] p-2.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        {k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                      </span>
                      {isImg ? (
                        <div className="mt-1 flex items-center gap-2">
                          <img src={strVal} alt={k} className="h-12 w-12 rounded-lg border border-zinc-200 object-cover" />
                          <a href={strVal} target="_blank" rel="noopener noreferrer" className="truncate text-[11px] font-semibold text-indigo-700 underline">
                            Open Media
                          </a>
                        </div>
                      ) : isPhone ? (
                        <a href={`tel:${strVal.replace(/[^+\d]/g, '')}`} className="mt-0.5 inline-flex items-center gap-1 font-bold text-indigo-700 no-underline hover:underline">
                          <PhoneCall size={11} /> {strVal}
                        </a>
                      ) : isEmail ? (
                        <a href={`mailto:${strVal}`} className="mt-0.5 inline-flex items-center gap-1 font-bold text-indigo-700 no-underline hover:underline break-all">
                          <Mail size={11} /> {strVal}
                        </a>
                      ) : (
                        <span className="mt-0.5 block break-words font-semibold text-[#09090B]">
                          {formatInspectValue(v)}
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
            {renderInspectActions && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200 pt-3">
                {renderInspectActions(inspectRow, () => setInspectRow(null))}
              </div>
            )}
          </div>
        )}
      </ModernModal>

      {/* Fast Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-xs text-[#6B7280] sm:px-5">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-[#1F2937]">{indexedRows.length === 0 ? 0 : startIdx + 1}</strong>–
            <strong className="text-[#1F2937]">{Math.min(startIdx + effectivePageSize, indexedRows.length)}</strong> of{' '}
            <strong className="text-[#1F2937]">{indexedRows.length}</strong>
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
          >
            {[5, 8, 15, 25, 50, 0].map((sz) => (
              <option key={sz} value={sz}>
                {sz === 0 ? 'Show All' : `${sz} / page`}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#09090B] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="mono-num px-2 text-xs font-extrabold text-[#09090B]">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#09090B] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
