'use client';

import React, { useState } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';

interface MultiFeatureInputProps {
  label?: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
}

export function MultiFeatureInput({
  label = 'Multiple Features / Included Highlights (Displayed on Website)',
  values,
  onChange,
  placeholder = 'Type a feature (e.g. O3+ De-Tan Pack) & press Enter',
  suggestions = [],
}: MultiFeatureInputProps) {
  const [draft, setDraft] = useState('');

  function addItems(raw: string) {
    const parts = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const existing = new Set(values);
    const merged = [...values];
    for (const p of parts) {
      if (!existing.has(p)) {
        existing.add(p);
        merged.push(p);
      }
    }
    onChange(merged);
    setDraft('');
  }

  function removeAt(idx: number) {
    onChange(values.filter((_, i) => i !== idx));
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold text-[#09090B]">{label}</span>
        <span className="rounded-full bg-white border border-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
          {values.length} added
        </span>
      </div>

      <div className="flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItems(draft);
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-[#09090B] outline-none focus:border-[#09090B]"
        />
        <button
          type="button"
          onClick={() => addItems(draft)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white border-0 cursor-pointer hover:bg-zinc-800 shrink-0"
        >
          <Plus size={12} /> Add
        </button>
      </div>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {suggestions
            .filter((sg) => !values.includes(sg))
            .slice(0, 5)
            .map((sg) => (
              <button
                key={sg}
                type="button"
                onClick={() => onChange([...values, sg])}
                className="rounded-md border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-700 cursor-pointer hover:border-[#09090B] hover:text-[#09090B]"
              >
                + {sg}
              </button>
            ))}
        </div>
      )}

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#09090B]"
            >
              <CheckCircle2 size={11} className="text-emerald-600 shrink-0" />
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="border-0 bg-transparent p-0 text-zinc-400 hover:text-rose-600 cursor-pointer"
                title="Remove feature"
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
