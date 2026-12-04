'use client';

import React, { useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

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
  activeRowId?: string | null;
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
  activeRowId,
}: ModernDataListProps<T>) {
  const [search, setSearch] = useState('');
  const [filterVal, setFilterVal] = useState('ALL');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(1);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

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

  const totalPages = Math.max(1, Math.ceil(indexedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedRows = indexedRows.slice(startIdx, startIdx + pageSize);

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
            <h3 className="m-0 text-sm font-extrabold text-[#1F2937] sm:text-base">{title}</h3>
            <span className="mono-num rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#15803D]">
              {indexedRows.length}
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-[#6B7280]">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6B7280]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full sm:w-56 rounded-xl border border-[#E5E7EB] bg-white py-2 pl-8 pr-3 text-xs font-medium text-[#1F2937] outline-none transition focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/10"
            />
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
                className="rounded-xl border border-[#E5E7EB] bg-white py-2 pl-8 pr-7 text-xs font-bold text-[#15803D] outline-none cursor-pointer"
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

      {/* Desktop Modern Indexed Table (>= 768px) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              <th className="w-12 px-4 py-3 text-center">#</th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] hover:text-[#15803D] cursor-pointer"
                    >
                      {col.label}
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]/70">
            {pagedRows.map((row, idx) => {
              const rowId = getRowId(row, startIdx + idx);
              const isSelected = activeRowId === rowId;
              return (
                <tr
                  key={rowId}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition ${onRowClick ? 'cursor-pointer' : ''} ${
                    isSelected ? 'bg-[#ECFDF5]/90' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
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
                </tr>
              );
            })}
            {pagedRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-xs font-semibold text-[#6B7280]">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Native Card Rows (< 768px) */}
      <div className="divide-y divide-[#E5E7EB] md:hidden">
        {pagedRows.map((row, idx) => {
          const rowId = getRowId(row, startIdx + idx);
          const isSelected = activeRowId === rowId;
          return (
            <div
              key={rowId}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`p-4 space-y-2 ${isSelected ? 'bg-[#ECFDF5]/80' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7280]">
                <span className="mono-num rounded bg-[#ECFDF5] px-2 py-0.5 text-[#15803D]">
                  #{startIdx + idx + 1}
                </span>
                {columns[columns.length - 1] && <div>{columns[columns.length - 1].render(row, startIdx + idx)}</div>}
              </div>
              <div className="space-y-1.5 text-xs">
                {columns.slice(0, -1).map((col) => (
                  <div key={col.key} className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#6B7280]">{col.label}:</span>
                    <div className="text-right font-medium text-[#1F2937]">{col.render(row, startIdx + idx)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {pagedRows.length === 0 && (
          <div className="p-8 text-center text-xs font-semibold text-[#6B7280]">{emptyText}</div>
        )}
      </div>

      {/* Fast Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-xs text-[#6B7280] sm:px-5">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-[#1F2937]">{indexedRows.length === 0 ? 0 : startIdx + 1}</strong>–
            <strong className="text-[#1F2937]">{Math.min(startIdx + pageSize, indexedRows.length)}</strong> of{' '}
            <strong className="text-[#1F2937]">{indexedRows.length}</strong>
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-bold text-[#15803D] cursor-pointer"
          >
            {[5, 8, 15, 25, 50].map((sz) => (
              <option key={sz} value={sz}>
                {sz} / page
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#15803D] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="mono-num px-2 text-xs font-extrabold text-[#15803D]">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#15803D] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
