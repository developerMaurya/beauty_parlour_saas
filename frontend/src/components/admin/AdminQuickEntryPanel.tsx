'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  Code2,
  Filter,
  GraduationCap,
  HardHat,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';

interface QuickEntryOption {
  verticalKey: string;
  verticalName: string;
  title: string;
  description: string;
  tabKey: string;
  initialSubTab?: string;
  icon: React.ElementType;
}

interface Props {
  darkTheme: boolean;
  onNavigateTab: (tabKey: string, initialSubTab?: string) => void;
}

const QUICK_ENTRY_OPTIONS: QuickEntryOption[] = [
  { verticalKey: 'MASTER', verticalName: 'Master', title: 'Roles & Permissions', description: 'Create a role and set its business access.', tabKey: 'master-entries', initialSubTab: 'roles', icon: ShieldCheck },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Students', description: 'Enroll academy students and manage course records.', tabKey: 'students', icon: GraduationCap },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Employees', description: 'Add parlour staff and manage HR records.', tabKey: 'team', icon: Users },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Products & Tools', description: 'Add salon stock, equipment, furniture, and supplies.', tabKey: 'products', icon: ShoppingBag },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Services & Offers', description: 'Manage service rates, offers, and coupons.', tabKey: 'services', icon: Sparkles },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Employees & Crew', description: 'Add event crew and manage their records.', tabKey: 'events-hr', icon: Users },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Event Plans', description: 'Add bridal, stage, and event packages.', tabKey: 'events-plans', icon: Package },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Event Services', description: 'Manage event services and crew offerings.', tabKey: 'events-services', icon: Sparkles },
  { verticalKey: 'PLOTTING', verticalName: 'Plotting & Lands', title: 'Agents & Employees', description: 'Add plotting agents and manage HR records.', tabKey: 'plotting-hr', icon: Users },
  { verticalKey: 'PLOTTING', verticalName: 'Plotting & Lands', title: 'Colonies & Plots', description: 'Add a colony or enter plots under a colony.', tabKey: 'plotting', icon: MapPin },
  { verticalKey: 'RENT', verticalName: 'Office Rent & Bijli', title: 'Employees', description: 'Add rental operations staff.', tabKey: 'rent-hr', icon: Users },
  { verticalKey: 'RENT', verticalName: 'Office Rent & Bijli', title: 'Rental Units', description: 'Add floors, offices, and commercial spaces.', tabKey: 'rent', icon: Building2 },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Employees', description: 'Add software and technology team members.', tabKey: 'software-team', icon: Users },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Software Services', description: 'Add services and project offerings.', tabKey: 'software-services', icon: Code2 },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Courses & Students', description: 'Add technology courses and training programs.', tabKey: 'software-courses', icon: GraduationCap },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Projects', description: 'Add software projects and builds.', tabKey: 'software-projects', icon: Code2 },
  { verticalKey: 'ELECTRONICS', verticalName: 'Electronics & Solar', title: 'Products & Tools', description: 'Add electronics, solar products, and stock.', tabKey: 'electronics-products', icon: Package },
  { verticalKey: 'ELECTRONICS', verticalName: 'Electronics & Solar', title: 'Employees', description: 'Add electronics and solar team members.', tabKey: 'electronics-hr', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Employees', description: 'Add construction team members.', tabKey: 'construction-hr', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Materials & Rates', description: 'Add construction materials and pricing.', tabKey: 'construction-rates', icon: HardHat },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Contractors', description: 'Add labour contractors and trade details.', tabKey: 'construction-contractors', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Site Projects', description: 'Create a construction project and BOQ.', tabKey: 'construction-projects', icon: Building2 },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Employees & Crew', description: 'Add camera, video, and drone crew.', tabKey: 'videography-hr', icon: Users },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Camera & Studio Equipment', description: 'Add cameras, gear, and other equipment.', tabKey: 'videography-equipment', icon: Package },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Packages', description: 'Add photography and videography packages.', tabKey: 'videography-packages', icon: Sparkles },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Drivers & Employees', description: 'Add fleet drivers and operations staff.', tabKey: 'car-booking-hr', icon: Users },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Vehicles & Tools', description: 'Add vehicles and fleet inventory.', tabKey: 'car-booking-vehicles', icon: Package },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Vehicle Categories', description: 'Create fleet categories and usage rates.', tabKey: 'car-booking-categories', icon: Car },
  { verticalKey: 'DYNAMIC', verticalName: 'Other Companies', title: 'Companies & Services', description: 'Add another company and its service listing.', tabKey: 'other-companies', icon: Building2 },
];

export function AdminQuickEntryPanel({ darkTheme, onNavigateTab }: Props) {
  const [selectedVertical, setSelectedVertical] = useState('ALL');
  const cardBg = darkTheme ? '#1E293B' : '#FFFFFF';
  const cardAltBg = darkTheme ? '#263348' : '#F8FAFC';
  const cardBorder = darkTheme ? '#334155' : '#E2E8F0';
  const textPrimary = darkTheme ? '#F1F5F9' : '#1E293B';
  const textSecondary = darkTheme ? '#94A3B8' : '#64748B';
  const visibleOptions = QUICK_ENTRY_OPTIONS.filter(
    (option) => option.verticalKey === 'MASTER' || selectedVertical === 'ALL' || option.verticalKey === selectedVertical,
  );

  return (
    <section
      aria-labelledby="quick-entry-heading"
      style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '16px 18px' }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h2 id="quick-entry-heading" style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: textPrimary }}>
            Quick Add by Business Vertical
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: '11px', color: textSecondary }}>
            Choose a vertical to open its existing entry and management page.
          </p>
        </div>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', border: `1px solid ${cardBorder}`, borderRadius: '10px', padding: '7px 10px', background: cardAltBg }}>
          <Filter size={13} color="#4F46E5" />
          <span className="sr-only">Filter quick entries by vertical</span>
          <select
            aria-label="Filter quick entries by vertical"
            value={selectedVertical}
            onChange={(e) => setSelectedVertical(e.target.value)}
            style={{ border: 'none', background: 'transparent', color: textPrimary, fontSize: '11.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
          >
            <option value="ALL" style={{ color: '#0F172A' }}>All Verticals</option>
            <option value="PARLOUR" style={{ color: '#0F172A' }}>Beauty Parlour</option>
            <option value="EVENT" style={{ color: '#0F172A' }}>Jay Gurudev Events</option>
            <option value="PLOTTING" style={{ color: '#0F172A' }}>Plotting &amp; Lands</option>
            <option value="RENT" style={{ color: '#0F172A' }}>Office Rent &amp; Bijli</option>
            <option value="SOFTWARE" style={{ color: '#0F172A' }}>RB Software &amp; Tech</option>
            <option value="ELECTRONICS" style={{ color: '#0F172A' }}>Electronics &amp; Solar</option>
            <option value="CONSTRUCTION" style={{ color: '#0F172A' }}>Building Construction</option>
            <option value="VIDEOGRAPHY" style={{ color: '#0F172A' }}>Photo &amp; Videography</option>
            <option value="CAR_BOOKING" style={{ color: '#0F172A' }}>Car Booking &amp; Fleet</option>
            <option value="DYNAMIC" style={{ color: '#0F172A' }}>Other Companies</option>
          </select>
        </label>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {visibleOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={`${option.verticalKey}-${option.title}`}
              type="button"
              onClick={() => onNavigateTab(option.tabKey, option.initialSubTab)}
              aria-label={`Open ${option.title} page in ${option.verticalName}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                width: '100%',
                padding: '11px 12px',
                borderRadius: '12px',
                border: `1px solid ${cardBorder}`,
                background: cardAltBg,
                color: textPrimary,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', flexShrink: 0, borderRadius: '9px', background: darkTheme ? '#3730A3' : '#E0E7FF', color: darkTheme ? '#E0E7FF' : '#4338CA' }}>
                <Icon size={15} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <strong style={{ fontSize: '12px', lineHeight: 1.35 }}>{option.title}</strong>
                  <ArrowRight size={13} />
                </span>
                <span style={{ display: 'block', marginTop: '3px', fontSize: '10px', color: textSecondary }}>{option.verticalName}</span>
                <span style={{ display: 'block', marginTop: '3px', fontSize: '10.5px', color: textSecondary }}>{option.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
