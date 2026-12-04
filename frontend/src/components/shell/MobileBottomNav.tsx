'use client';

import React from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

export interface MobileTabItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  featured?: boolean;
  badge?: string | number;
}

/**
 * Reusable Native-Feel Mobile Bottom Navigation Bar (< 1024px).
 * Hidden automatically on Web Desktop (>= 1024px) via `.mobile-app-only`.
 * Designed so future mobile wrappers (React Native / Capacitor) mirror the exact tab structure.
 */
export function MobileBottomNav({ items }: { items: MobileTabItem[] }) {
  return (
    <nav
      aria-label="Mobile App Navigation"
      className="mobile-app-only kashi-bottom-bar fixed inset-x-0 bottom-0 z-50 border-t border-[#E5E7EB] bg-white/95 px-2 pt-1.5 backdrop-blur-lg shadow-[0_-8px_28px_rgba(46,7,82,0.08)]"
    >
      <div className="mx-auto flex w-full max-w-md items-center justify-around gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active);

          const inner = (
            <div className="relative flex flex-col items-center justify-center gap-0.5 py-1 transition-transform active:scale-95">
              {item.featured ? (
                <div
                  className={`flex h-9 w-11 items-center justify-center rounded-2xl shadow-sm transition ${
                    isActive
                      ? 'bg-[#15803D] text-white'
                      : 'bg-gradient-to-br from-[#16A34A] to-[#b8760b] text-white'
                  }`}
                >
                  <Icon size={18} strokeWidth={2.2} />
                </div>
              ) : (
                <div
                  className={`flex h-7 w-10 items-center justify-center rounded-xl transition ${
                    isActive ? 'bg-[#ECFDF5] text-[#15803D]' : 'text-[#6B7280]'
                  }`}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.4 : 1.9} />
                </div>
              )}

              <span
                className={`text-[10.5px] leading-tight tracking-tight ${
                  isActive ? 'font-extrabold text-[#15803D]' : 'font-semibold text-[#6B7280]'
                }`}
              >
                {item.label}
              </span>

              {isActive && !item.featured && (
                <span className="mt-0.5 h-1 w-4 rounded-full bg-[#16A34A]" />
              )}

              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span className="absolute -right-1 top-0.5 rounded-full bg-[#16A34A] px-1.5 text-[9px] font-extrabold text-white">
                  {item.badge}
                </span>
              )}
            </div>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className="min-w-0 flex-1 text-center no-underline">
                {inner}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-center cursor-pointer"
            >
              {inner}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
