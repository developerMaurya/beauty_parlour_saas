'use client';

import React, { useState } from 'react';
import { ExternalLink, Image as ImageIcon, Play, Youtube } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';
import { KASHI_HQ } from '@/lib/format';

export interface MediaGalleryItem {
  id?: string;
  mediaType?: 'PHOTO' | 'YOUTUBE' | 'VIDEO' | string;
  category?: string;
  title: string;
  url: string;
  notes?: string;
}

export function extractYoutubeId(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '').split('/')[0] || null;
    }
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v) return v;
      if (url.pathname.includes('/shorts/')) return url.pathname.split('/shorts/')[1]?.split('/')[0] || null;
      if (url.pathname.includes('/embed/')) return url.pathname.split('/embed/')[1]?.split('/')[0] || null;
    }
  } catch {
    return null;
  }
  return null;
}

export function MediaGalleryShowcase({
  title = 'Studio Lookbook, Cloudflare Gallery & Kashi Service Blogs',
  subtitle = 'Explore real setups, uploaded cloud media, and play Kashi Service Blogs videos right here or directly on YouTube.',
  items = [],
  youtubeChannelUrl = KASHI_HQ.socials.youtube,
}: {
  title?: string;
  subtitle?: string;
  items: MediaGalleryItem[];
  youtubeChannelUrl?: string;
}) {
  const [activeItem, setActiveItem] = useState<MediaGalleryItem | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'PHOTO' | 'VIDEO'>('ALL');

  const normalized = items.map((it, idx) => {
    const ytId = it.url ? extractYoutubeId(it.url) : null;
    const isVideo = Boolean(ytId) || it.mediaType === 'YOUTUBE' || it.mediaType === 'VIDEO';
    const thumbUrl = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : it.url;
    const embedUrl = ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1` : it.url;
    return {
      ...it,
      id: it.id || `media-${idx}`,
      isVideo,
      ytId,
      thumbUrl,
      embedUrl,
    };
  });

  const visible = normalized.filter((it) => {
    if (filter === 'PHOTO') return !it.isVideo;
    if (filter === 'VIDEO') return it.isVideo;
    return true;
  });

  if (normalized.length === 0) return null;

  const activeYtId = activeItem?.url ? extractYoutubeId(activeItem.url) : null;
  const activeEmbed = activeYtId ? `https://www.youtube.com/embed/${activeYtId}?autoplay=1` : activeItem?.url || '';

  return (
    <section className="kashi-container py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E0D5] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
            <ImageIcon size={12} /> Verified Showcase Gallery
          </span>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#09090B] sm:text-3xl m-0">{title}</h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-zinc-600 m-0">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'PHOTO', 'VIDEO'] as const).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setFilter(tabKey)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold border-0 cursor-pointer transition ${
                filter === tabKey ? 'bg-[#09090B] text-white' : 'bg-white border border-[#E6E0D5] text-zinc-600'
              }`}
            >
              {tabKey === 'ALL' ? 'All Media' : tabKey === 'PHOTO' ? 'Photos' : 'Videos'}
            </button>
          ))}
          <a
            href={youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white no-underline hover:bg-zinc-800"
          >
            <Youtube size={14} className="text-red-400" /> {KASHI_HQ.socials.youtubeLabel} <ExternalLink size={11} />
          </a>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <div
            key={item.id}
            className="group overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#09090B]"
          >
            <div
              onClick={() => setActiveItem(item)}
              className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-zinc-900"
            >
              <img
                src={item.thumbUrl}
                alt={item.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              {item.isVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/45">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#09090B] shadow-lg">
                    <Play size={20} fill="#09090B" />
                  </div>
                </div>
              )}
              <span className="absolute top-3 left-3 rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                {item.category || (item.isVideo ? 'Video' : 'Photo')}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 p-4">
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#09090B] m-0">{item.title}</p>
                {item.notes && <p className="truncate text-[11px] text-zinc-500 mt-0.5 m-0">{item.notes}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="rounded-lg bg-[#09090B] px-2.5 py-1.5 text-[11px] font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
                >
                  {item.isVideo ? 'Play' : 'View'}
                </button>
                {item.isVideo && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4CFC5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-bold text-[#09090B] no-underline hover:bg-zinc-200"
                    title="Open on YouTube"
                  >
                    YouTube <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ModernModal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title || 'Media Preview'}
        subtitle={activeItem?.notes || activeItem?.category || 'Kashi Service Official Media'}
      >
        {activeItem && (
          <div className="space-y-4">
            {activeYtId ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={activeEmbed}
                  title={activeItem.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            ) : activeItem.mediaType === 'VIDEO' ? (
              <video src={activeItem.url} controls autoPlay className="w-full rounded-xl bg-black" />
            ) : (
              <img src={activeItem.url} alt={activeItem.title} className="w-full rounded-xl object-contain max-h-[65vh]" />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#09090B] no-underline"
              >
                <Youtube size={14} className="text-red-600" /> {KASHI_HQ.socials.youtubeLabel} Channel
              </a>
              <a
                href={activeItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white no-underline"
              >
                Open Source URL <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}
      </ModernModal>
    </section>
  );
}
