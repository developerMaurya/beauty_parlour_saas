'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface LightboxPhoto {
  url: string;
  title?: string;
  category?: string;
}

export function PhotoZoomLightbox({
  photo,
  onClose,
}: {
  photo: LightboxPhoto | null;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [photo?.url]);

  useEffect(() => {
    if (!photo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-xs"
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-white border-b border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="font-bold text-sm truncate">{photo.title || 'Photo Preview'}</div>
          {photo.category && <div className="text-[11px] text-zinc-400">{photo.category}</div>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/10 border-0 text-white cursor-pointer hover:bg-white/20"
            title="Zoom Out"
          >
            <ZoomOut size={15} />
          </button>
          <span className="mono-num w-12 text-center text-xs font-bold text-zinc-200">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/10 border-0 text-white cursor-pointer hover:bg-white/20"
            title="Zoom In"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/10 border-0 text-white cursor-pointer hover:bg-white/20"
            title="Reset Zoom"
          >
            <RotateCcw size={14} />
          </button>
          <a
            href={photo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/10 text-white no-underline hover:bg-white/20"
            title="Open Full Image"
          >
            <ExternalLink size={14} />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-rose-600 border-0 text-white cursor-pointer hover:bg-rose-700 ml-1"
            title="Close (Esc)"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Scrollable Zoom Canvas */}
      <div
        className="flex-1 overflow-auto flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={photo.url}
          alt={photo.title || 'Preview'}
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => (z > 1 ? 1 : 2));
          }}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: 'transform 160ms ease',
            cursor: zoom > 1 ? 'zoom-out' : 'zoom-in',
          }}
          className="max-h-[82vh] max-w-[92vw] rounded-xl object-contain shadow-2xl select-none"
        />
      </div>
    </div>
  );
}
