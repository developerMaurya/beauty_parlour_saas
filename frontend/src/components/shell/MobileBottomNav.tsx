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
 * Disabled fixed mobile-app bottom tab bar so mobile renders the unified responsive website navigation.
 */
export function MobileBottomNav({ items: _items }: { items: MobileTabItem[] }) {
  return null;
}
