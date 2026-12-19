'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Building,
  Building2,
  Calendar,
  Camera,
  Car,
  Clock,
  Code2,
  Compass,
  Crown,
  GraduationCap,
  HardHat,
  IndianRupee,
  Layers,
  MapPin,
  MessageSquare,
  Plus,
  Receipt,
  Scissors,
  Server,
  ShoppingBag,
  Sparkles,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import { verticalsOpsService } from '@/services/apiServices';

export type VerticalDashboardKey =
  | 'parlour'
  | 'events'
  | 'plotting'
  | 'rent'
  | 'software'
  | 'electronics'
  | 'construction'
  | 'videography'
  | 'carbooking'
  | 'other';

interface QuickShortcut {
  label: string;
  description: string;
  tab: string;
  icon: typeof Calendar;
}

interface KpiMetric {
  label: string;
  value: string | number;
  hint: string;
  accent: string;
}

interface ActivityRow {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  amount?: string;
}

interface AdminVerticalDashboardPanelProps {
  vertical: VerticalDashboardKey;
  darkTheme: boolean;
  onNavigateTab: (tabKey: string) => void;
  data: {
    appointments: any[];
    customers: any[];
    services: any[];
    products: any[];
    bills: any[];
    students: any[];
    inquiries: any[];
    staffList: any[];
    staffAttendance: any[];
    eventCatalog: any[];
    eventBookings: any[];
    eventProductions: any[];
    eventMedia: any[];
    colonies: any[];
    plotBookings: any[];
    floors: any[];
    leases: any[];
    projects: any[];
    softwareServices: any[];
    softwareInquiries: any[];
    courses: any[];
    otherCompanies: any[];
  };
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

export function AdminVerticalDashboardPanel({
  vertical,
  darkTheme,
  onNavigateTab,
  data,
}: AdminVerticalDashboardPanelProps) {
  const [opsSummary, setOpsSummary] = useState<any>(null);

  useEffect(() => {
    let active = true;
    const unwrapList = (res: PromiseSettledResult<any>): any[] => {
      if (res.status !== 'fulfilled') return [];
      const payload = res.value?.data;
      if (Array.isArray(payload)) return payload;
      if (payload && Array.isArray(payload.items)) return payload.items;
      return [];
    };

    async function loadVerticalOps() {
      try {
        if (vertical === 'electronics') {
          const [sumRes, ordRes, repRes, solRes] = await Promise.allSettled([
            verticalsOpsService.getElectronicsSummary(),
            verticalsOpsService.getElectronicsOrders({ limit: 5 }),
            verticalsOpsService.getRepairJobs({ limit: 5 }),
            verticalsOpsService.getSolarProjects({ limit: 5 }),
          ]);
          if (!active) return;
          setOpsSummary({
            summary: sumRes.status === 'fulfilled' ? sumRes.value?.data : null,
            orders: unwrapList(ordRes),
            repairs: unwrapList(repRes),
            solar: unwrapList(solRes),
          });
        } else if (vertical === 'construction') {
          const [projRes, visitRes, contrRes] = await Promise.allSettled([
            verticalsOpsService.getConstructionProjects({ limit: 5 }),
            verticalsOpsService.getSiteVisits({ limit: 5 }),
            verticalsOpsService.getContractors({ limit: 5 }),
          ]);
          if (!active) return;
          setOpsSummary({
            projects: unwrapList(projRes),
            visits: unwrapList(visitRes),
            contractors: unwrapList(contrRes),
          });
        } else if (vertical === 'videography') {
          const [bookRes, pkgRes, eqRes] = await Promise.allSettled([
            verticalsOpsService.getPhotographyBookings({ limit: 5 }),
            verticalsOpsService.getPhotographyPackages({ limit: 5 }),
            verticalsOpsService.getCameraEquipment({ limit: 5 }),
          ]);
          if (!active) return;
          setOpsSummary({
            bookings: unwrapList(bookRes),
            packages: unwrapList(pkgRes),
            equipment: unwrapList(eqRes),
          });
        } else if (vertical === 'carbooking') {
          const [bookRes, vehRes] = await Promise.allSettled([
            verticalsOpsService.getVehicleBookings({ limit: 5 }),
            verticalsOpsService.getVehicles({ limit: 5 }),
          ]);
          if (!active) return;
          setOpsSummary({
            bookings: unwrapList(bookRes),
            vehicles: unwrapList(vehRes),
          });
        } else {
          setOpsSummary(null);
        }
      } catch {
        // non-blocking dashboard metrics
      }
    }
    loadVerticalOps();
    return () => {
      active = false;
    };
  }, [vertical]);

  const cardClass = darkTheme
    ? 'rounded-2xl border border-slate-700 bg-slate-800/90 text-slate-100'
    : 'rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xs';
  const mutedText = darkTheme ? 'text-slate-400' : 'text-slate-500';
  const subSurface = darkTheme
    ? 'rounded-xl border border-slate-700 bg-slate-900/70'
    : 'rounded-xl border border-slate-200 bg-slate-50';

  const countStaffBy = (codes: string[]) =>
    data.staffList.filter((s) => codes.includes(String(s.businessVertical || 'BEAUTY').toUpperCase())).length;

  let badge = '';
  let title = '';
  let subtitle = '';
  let gradient = 'from-slate-900 via-slate-800 to-indigo-950';
  let IconHero = Sparkles;
  let kpis: KpiMetric[] = [];
  let shortcuts: QuickShortcut[] = [];
  let recentTitle = 'Recent Records';
  let recentRows: ActivityRow[] = [];

  if (vertical === 'parlour') {
    badge = 'Golden Beauty Parlour & Academy';
    title = 'Beauty Parlour Control Center';
    subtitle = 'Manage salon appointments, bridal packages, POS products, academy students, staff attendance, leaves & payroll.';
    gradient = 'from-rose-950 via-pink-900 to-amber-900';
    IconHero = Scissors;
    const parlourRevenue = data.bills.reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);
    const parlourStudents = data.students.filter((st) =>
      ['PARLOUR', 'BEAUTY', ''].includes(String(st.vertical || '').toUpperCase()),
    );
    const lowStock = data.products.filter((p) => Number(p.stockQuantity || 0) <= 5).length;

    kpis = [
      { label: 'Parlour Revenue', value: formatInr(parlourRevenue), hint: `${data.bills.length} POS invoices`, accent: '#059669' },
      { label: 'Appointments & Queue', value: data.appointments.length, hint: `${data.services.length} salon services`, accent: '#E11D48' },
      { label: 'CRM Customers', value: data.customers.length, hint: `${lowStock} low-stock beauty SKUs`, accent: '#4F46E5' },
      { label: 'Students & Staff', value: `${parlourStudents.length} / ${countStaffBy(['BEAUTY', 'PARLOUR'])}`, hint: 'Academy trainees & stylists', accent: '#D97706' },
    ];
    shortcuts = [
      { label: 'Book & Assign Chair', description: 'Live tokens, home visits & staff slots', tab: 'appointments', icon: Calendar },
      { label: 'Customers CRM', description: 'History, loyalty & birthday wishes', tab: 'customers', icon: Users },
      { label: 'Services & Offers', description: 'Packages, coupons & rate card', tab: 'services', icon: Sparkles },
      { label: 'Retail Products & POS', description: 'Stock, staff kits & billing', tab: 'products', icon: ShoppingBag },
      { label: 'Academy & Courses', description: 'Enroll students, fees & certificates', tab: 'students', icon: GraduationCap },
      { label: 'Staff, Users & HR', description: 'Staff login, attendance, leaves & salary', tab: 'parlour-hr', icon: Clock },
    ];
    recentTitle = 'Latest Salon Appointments';
    recentRows = data.appointments.slice(0, 5).map((ap) => ({
      id: ap.id,
      title: `${ap.tokenDisplay || ap.appointmentNumber} • ${ap.customer?.name || ap.customerName || 'Walk-in Client'}`,
      subtitle: `${ap.date || ''} ${ap.scheduledStartTime || ''} • Staff: ${ap.staff?.name || 'Unassigned'}`,
      badge: String(ap.status || 'pending').toUpperCase(),
      amount: ap.totalAmount ? formatInr(Number(ap.totalAmount)) : undefined,
    }));
  } else if (vertical === 'events') {
    badge = 'Jay Gurudev Events & Stage';
    title = 'Events, Stage Servers & Productions Dashboard';
    subtitle = 'Control wedding bridal entries, stage packages, sound/FX servers, crew deployment, gallery, videos & team payroll.';
    gradient = 'from-amber-950 via-orange-900 to-rose-950';
    IconHero = Crown;
    const totalAdv = data.eventBookings.reduce((sum, b) => sum + Number(b.advancePaid || 0), 0);
    const totalBal = data.eventBookings.reduce((sum, b) => sum + Number(b.balanceAmount || 0), 0);
    const totalServers = data.eventProductions.reduce(
      (sum, p) => sum + (Array.isArray(p.vendorLedger) ? p.vendorLedger.length : 0),
      0,
    );

    kpis = [
      { label: 'Advance Collected', value: formatInr(totalAdv), hint: `Balance due: ${formatInr(totalBal)}`, accent: '#059669' },
      { label: 'Event Bookings', value: data.eventBookings.length, hint: `${data.eventCatalog.length} plans & services`, accent: '#D97706' },
      { label: 'Deployed Servers & Crew', value: `${totalServers} / ${data.eventProductions.length}`, hint: 'Stage FX, audio & setups', accent: '#4F46E5' },
      { label: 'Gallery & Team', value: `${data.eventMedia.length} / ${countStaffBy(['EVENT', 'EVENTS'])}`, hint: 'Photos, reels & crew staff', accent: '#7C3AED' },
    ];
    shortcuts = [
      { label: 'Plans & Bridal Combos', description: 'Manage stage & bridal packages', tab: 'events-plans', icon: Crown },
      { label: 'Stage Services Catalog', description: 'Edit sound, mandap & SFX items', tab: 'events-services', icon: Sparkles },
      { label: 'Servers & Crew Deployment', description: 'DMX, audio rigs, fog & operators', tab: 'events-servers', icon: Server },
      { label: 'Event Bookings & Balance', description: 'Record advances & settle bills', tab: 'events-customers', icon: Calendar },
      { label: 'Gallery & Video Reels', description: 'Showcase photos & YouTube links', tab: 'events-gallery', icon: Camera },
      { label: 'Events Team, Users & HR', description: 'Crew login, leaves & payroll', tab: 'events-hr', icon: Users },
    ];
    recentTitle = 'Recent Event Bookings';
    recentRows = data.eventBookings.slice(0, 5).map((eb) => ({
      id: eb.id,
      title: `${eb.bookingNumber || 'EVT'} • ${eb.customerName}`,
      subtitle: `${eb.itemName} • ${eb.venue || 'Main Lawn'} • ${eb.eventDate}`,
      badge: eb.status || 'CONFIRMED',
      amount: formatInr(Number(eb.totalAmount || 0)),
    }));
  } else if (vertical === 'plotting') {
    badge = 'KashiPlot Real Estate';
    title = 'Plotting & Colonies Dashboard';
    subtitle = 'Track approved freehold colonies, plot inventory, token bookings, installment schedules & field agents.';
    gradient = 'from-emerald-950 via-teal-900 to-slate-900';
    IconHero = Compass;
    const totalPlots = data.colonies.reduce((s, c) => s + Number(c.totalPlots || 0), 0);
    const availPlots = data.colonies.reduce((s, c) => s + Number(c.availablePlots || 0), 0);
    const collected = data.plotBookings.reduce((s, b) => s + Number(b.bookingAmount || b.paidAmount || 0), 0);

    kpis = [
      { label: 'Booking Collected', value: formatInr(collected), hint: `${data.plotBookings.length} active plot deals`, accent: '#059669' },
      { label: 'Approved Colonies', value: data.colonies.length, hint: 'VDA / RERA registered sites', accent: '#0D9488' },
      { label: 'Available / Total Plots', value: `${availPlots} / ${totalPlots || availPlots}`, hint: 'Live plot inventory', accent: '#4F46E5' },
      { label: 'Plotting Agents & Team', value: countStaffBy(['PLOTTING']), hint: 'Field executives & logins', accent: '#D97706' },
    ];
    shortcuts = [
      { label: 'Colonies, Plots & Installments', description: 'Create colonies, book plots & collect EMIs', tab: 'plotting', icon: MapPin },
      { label: 'Agents, Users, Leaves & HR', description: 'Field team accounts, attendance & payroll', tab: 'plotting-hr', icon: Users },
    ];
    recentTitle = 'Recent Plot Bookings';
    recentRows = data.plotBookings.slice(0, 5).map((pb) => ({
      id: pb.id,
      title: `${pb.bookingNumber || 'PLT'} • ${pb.customerName || pb.buyerName}`,
      subtitle: `${pb.colony?.name || pb.colonyName || 'Colony'} • Plot ${pb.plot?.plotNumber || pb.plotNumber || ''}`,
      badge: pb.status || 'BOOKED',
      amount: formatInr(Number(pb.totalPrice || pb.bookingAmount || 0)),
    }));
  } else if (vertical === 'rent') {
    badge = 'Commercial Floors & Bijli';
    title = 'Office Rent & Electricity Dashboard';
    subtitle = 'Manage commercial showrooms, IT offices, active tenant leases, sub-meter unit readings & maintenance staff.';
    gradient = 'from-cyan-950 via-sky-900 to-indigo-950';
    IconHero = Building2;
    const totalRent = data.leases.reduce((s, l) => s + Number(l.monthlyRent || 0), 0);

    kpis = [
      { label: 'Monthly Lease Value', value: formatInr(totalRent), hint: `${data.leases.length} active leases`, accent: '#0284C7' },
      { label: 'Commercial Floors', value: data.floors.length, hint: 'Showrooms & office plates', accent: '#4F46E5' },
      { label: 'Staff & Caretakers', value: countStaffBy(['RENT']), hint: 'Facility team accounts', accent: '#059669' },
      { label: 'Sub-Meter Billing', value: 'Active', hint: 'Automated monthly kWh tracking', accent: '#D97706' },
    ];
    shortcuts = [
      { label: 'Units, Leases & Electricity', description: 'Manage floors, tenants, meter logs & complaints', tab: 'rent', icon: Building2 },
      { label: 'Rent Team, Users & HR', description: 'Facility staff, logins, attendance & payroll', tab: 'rent-hr', icon: Users },
    ];
    recentTitle = 'Active Tenant Leases';
    recentRows = data.leases.slice(0, 5).map((l) => ({
      id: l.id,
      title: `${l.tenantName || l.lesseeName || 'Tenant'} • ${l.hall?.name || l.unitName || 'Unit'}`,
      subtitle: `${l.tenantPhone || ''} • Start: ${l.leaseStartDate || 'Active'}`,
      badge: l.status || 'ACTIVE',
      amount: `${formatInr(Number(l.monthlyRent || 0))}/mo`,
    }));
  } else if (vertical === 'software') {
    badge = 'RB Software & Tech Hub';
    title = 'Software Engineering & Training Dashboard';
    subtitle = 'Manage SaaS client builds, software catalog services, tech inquiries, industrial training interns & engineering HR.';
    gradient = 'from-slate-950 via-indigo-950 to-sky-950';
    IconHero = Code2;
    const swVal = data.projects.reduce((s, p) => s + Number(p.price || 0), 0);
    const swStudents = data.students.filter((st) =>
      ['SOFTWARE', 'COMPUTER'].includes(String(st.vertical || '').toUpperCase()),
    ).length;

    kpis = [
      { label: 'Project Portfolio Value', value: formatInr(swVal), hint: `${data.projects.length} SaaS / app builds`, accent: '#0284C7' },
      { label: 'Software Inquiries', value: data.softwareInquiries.length, hint: `${data.softwareServices.length} live tech offerings`, accent: '#4F46E5' },
      { label: 'Engineers & Developers', value: countStaffBy(['SOFTWARE']), hint: 'Portal logins & sprints', accent: '#059669' },
      { label: 'Tech Interns & Courses', value: `${swStudents} / ${data.courses.length}`, hint: 'Industrial training cohorts', accent: '#7C3AED' },
    ];
    shortcuts = [
      { label: 'Client Software Projects', description: 'Track deliveries, AMC & contracts', tab: 'software-projects', icon: Code2 },
      { label: 'Software Services Catalog', description: 'Manage SaaS & mobile service plans', tab: 'software-services', icon: Server },
      { label: 'Courses & Tech Leads', description: 'Internship curriculum & inquiries', tab: 'software-courses', icon: GraduationCap },
      { label: 'Engineers & Portal Users', description: 'Create developer accounts & roles', tab: 'software-team', icon: Users },
      { label: 'Attendance & Leave Records', description: 'Shift tracking & leave approvals', tab: 'software-attendance', icon: Clock },
      { label: 'Payroll & Org Setup', description: 'Developer salaries, branches & holidays', tab: 'software-salary', icon: IndianRupee },
    ];
    recentTitle = 'Active Software Projects';
    recentRows = data.projects.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.name,
      subtitle: `${p.clientName || 'Internal / Enterprise'} • ${p.techStack || 'Next.js + NestJS'}`,
      badge: String(p.status || 'ACTIVE').toUpperCase(),
      amount: formatInr(Number(p.price || 0)),
    }));
  } else if (vertical === 'electronics') {
    badge = 'Electronics & Solar Shop';
    title = 'Electronics, Appliances, Repairs & Solar Dashboard';
    subtitle = 'Monitor product SKUs, POS & online orders, technician repair job cards, PM Surya Ghar solar leads & vendor stock.';
    gradient = 'from-sky-950 via-blue-900 to-slate-900';
    IconHero = Zap;
    const sum = opsSummary?.summary || {};
    const orders = opsSummary?.orders || [];

    kpis = [
      { label: 'Sales Revenue', value: formatInr(Number(sum.totalRevenue || 0)), hint: `${orders.length} recent orders`, accent: '#059669' },
      { label: 'Active SKUs', value: sum.productsCount ?? 0, hint: `${sum.lowStockCount ?? 0} low stock alerts`, accent: '#0284C7' },
      { label: 'Open Repair Jobs', value: sum.openRepairsCount ?? (opsSummary?.repairs?.length || 0), hint: 'Workshop service desk', accent: '#D97706' },
      { label: 'Solar Projects & Team', value: `${opsSummary?.solar?.length || 0} / ${countStaffBy(['ELECTRONICS'])}`, hint: 'Rooftop solar & technicians', accent: '#4F46E5' },
    ];
    shortcuts = [
      { label: 'Products Inventory', description: 'ACs, inverters, batteries & pricing', tab: 'electronics-products', icon: ShoppingBag },
      { label: 'POS & Online Orders', description: 'Billing, warranties & order status', tab: 'electronics-orders', icon: Receipt },
      { label: 'Repair Job Cards', description: 'Workshop repairs & customer updates', tab: 'electronics-repairs', icon: Zap },
      { label: 'Solar Installations', description: 'Site surveys & PM Surya Ghar tracking', tab: 'electronics-solar', icon: Sun },
      { label: 'Suppliers & Purchases', description: 'Vendor bills & stock replenishment', tab: 'electronics-suppliers', icon: Server },
      { label: 'Technicians, Users & HR', description: 'Staff logins, leaves & payroll', tab: 'electronics-hr', icon: Users },
    ];
    recentTitle = 'Latest Electronics Orders';
    recentRows = orders.slice(0, 5).map((o: any) => ({
      id: o.id,
      title: `${o.orderNumber || 'ELC'} • ${o.customerName || 'Walk-in'}`,
      subtitle: `${o.orderSource || 'SHOP'} • ${o.customerPhone || ''}`,
      badge: o.orderStatus || 'CONFIRMED',
      amount: formatInr(Number(o.grandTotal || 0)),
    }));
  } else if (vertical === 'construction') {
    badge = 'Building Construction Consultancy';
    title = 'Construction Projects, BOQ & Site Dashboard';
    subtitle = 'Track residential & commercial builds, daily cement/steel material rates, site visit bookings & civil contractors.';
    gradient = 'from-stone-900 via-amber-950 to-slate-900';
    IconHero = HardHat;
    const projs = opsSummary?.projects || [];
    const visits = opsSummary?.visits || [];
    const contractors = opsSummary?.contractors || [];
    const quoted = projs.reduce((s: number, p: any) => s + Number(p.quotedAmount || 0), 0);

    kpis = [
      { label: 'Quoted Project Value', value: formatInr(quoted), hint: `${projs.length} construction projects`, accent: '#D97706' },
      { label: 'Site Visit Requests', value: visits.length, hint: 'Architect & Vastu inspections', accent: '#059669' },
      { label: 'Verified Contractors', value: contractors.length, hint: 'Civil, MEP & labour teams', accent: '#4F46E5' },
      { label: 'Construction Staff', value: countStaffBy(['CONSTRUCTION']), hint: 'Site engineers & logins', accent: '#0284C7' },
    ];
    shortcuts = [
      { label: 'Construction Projects', description: '2D/3D plans, stages & billing', tab: 'construction-projects', icon: HardHat },
      { label: 'Live Material Rates', description: 'Cement, TMT sariya & aggregate rates', tab: 'construction-rates', icon: IndianRupee },
      { label: 'Site Visits Schedule', description: 'Manage plot inspection requests', tab: 'construction-visits', icon: MapPin },
      { label: 'Contractors Directory', description: 'Approve vendors & work orders', tab: 'construction-contractors', icon: Users },
      { label: 'Engineers, Users & HR', description: 'Team accounts, leaves & salaries', tab: 'construction-hr', icon: Clock },
    ];
    recentTitle = 'Ongoing Construction Projects';
    recentRows = projs.slice(0, 5).map((p: any) => ({
      id: p.id,
      title: p.projectName || p.title || 'Construction Build',
      subtitle: `${p.clientName || ''} • ${p.location || p.city || 'Site'}`,
      badge: p.status || 'IN_PROGRESS',
      amount: formatInr(Number(p.quotedAmount || 0)),
    }));
  } else if (vertical === 'videography') {
    badge = 'Photo & 4K Videography';
    title = 'Wedding Cinema, Drone & Equipment Dashboard';
    subtitle = 'Coordinate shaadi photography bookings, package tiers, camera/drone gear inventory & editing crew payroll.';
    gradient = 'from-violet-950 via-purple-900 to-slate-900';
    IconHero = Camera;
    const bookings = opsSummary?.bookings || [];
    const packages = opsSummary?.packages || [];
    const equipment = opsSummary?.equipment || [];
    const rev = bookings.reduce((s: number, b: any) => s + Number(b.totalAmount || 0), 0);

    kpis = [
      { label: 'Shoot Booking Value', value: formatInr(rev), hint: `${bookings.length} active bookings`, accent: '#7C3AED' },
      { label: 'Cinema Packages', value: packages.length, hint: 'Pre-wedding, candid & drone', accent: '#E11D48' },
      { label: 'Camera & Drone Gear', value: equipment.length, hint: 'Studio & field equipment', accent: '#0284C7' },
      { label: 'Camera Crew & Editors', value: countStaffBy(['VIDEOGRAPHY']), hint: 'Crew logins & attendance', accent: '#059669' },
    ];
    shortcuts = [
      { label: 'Shoot Bookings', description: 'Multi-day wedding dates & albums', tab: 'videography-bookings', icon: Camera },
      { label: 'Cinema Packages', description: 'Candid, 4K reel & drone pricing', tab: 'videography-packages', icon: Crown },
      { label: 'Equipment Inventory', description: 'Cameras, gimbals & drones', tab: 'videography-equipment', icon: Server },
      { label: 'Crew, Users & HR', description: 'Editors, cameramen & payroll', tab: 'videography-hr', icon: Users },
    ];
    recentTitle = 'Recent Shoot Bookings';
    recentRows = bookings.slice(0, 5).map((b: any) => ({
      id: b.id,
      title: `${b.bookingNumber || 'VID'} • ${b.customerName}`,
      subtitle: `${b.packageName || 'Wedding Cinema'} • ${b.eventDate || ''}`,
      badge: b.status || 'CONFIRMED',
      amount: formatInr(Number(b.totalAmount || 0)),
    }));
  } else if (vertical === 'carbooking') {
    badge = 'Car Booking & Royal Fleet';
    title = 'Fleet Dispatch, Baraat & Carrier Dashboard';
    subtitle = 'Manage luxury dulha cars, SUV convoys, loading pickups, driver dispatch schedules, dues & fleet HR.';
    gradient = 'from-slate-950 via-zinc-900 to-emerald-950';
    IconHero = Car;
    const bookings = opsSummary?.bookings || [];
    const vehicles = opsSummary?.vehicles || [];
    const total = bookings.reduce((s: number, b: any) => s + Number(b.totalAmount || 0), 0);

    kpis = [
      { label: 'Fleet Revenue', value: formatInr(total), hint: `${bookings.length} trip bookings`, accent: '#059669' },
      { label: 'Fleet Vehicles', value: vehicles.length, hint: 'Luxury sedans, SUVs & carriers', accent: '#4F46E5' },
      { label: 'Drivers & Operations', value: countStaffBy(['CAR_BOOKING']), hint: 'Driver logins & shifts', accent: '#D97706' },
      { label: 'Live Dispatch Status', value: 'Ready', hint: 'Conflict-checked bookings', accent: '#0284C7' },
    ];
    shortcuts = [
      { label: 'Fleet Trip Bookings', description: 'Assign convoys, pickup & due balance', tab: 'car-booking-bookings', icon: Car },
      { label: 'Vehicles Master', description: 'Manage fleet registration & rates', tab: 'car-booking-vehicles', icon: Server },
      { label: 'Vehicle Categories', description: 'Dulha cars, SUVs & commercial', tab: 'car-booking-categories', icon: Layers },
      { label: 'Drivers, Users & HR', description: 'Driver attendance, leaves & salary', tab: 'car-booking-hr', icon: Users },
    ];
    recentTitle = 'Recent Fleet Bookings';
    recentRows = bookings.slice(0, 5).map((b: any) => ({
      id: b.id,
      title: `${b.bookingNumber || 'FLT'} • ${b.customerName}`,
      subtitle: `${b.pickupLocation || ''} → ${b.dropLocation || ''} (${b.eventDate || ''})`,
      badge: b.status || 'CONFIRMED',
      amount: formatInr(Number(b.totalAmount || 0)),
    }));
  } else {
    badge = 'Other Companies & Websites';
    title = 'Partner Companies & Mini-Websites Dashboard';
    subtitle = 'Launch new partner companies, manage their showcase pages, custom services & dedicated company staff.';
    gradient = 'from-indigo-950 via-slate-900 to-purple-950';
    IconHero = Building;
    const activeCos = data.otherCompanies.filter((c) => c.isActive !== false).length;
    const serviceItems = data.otherCompanies.reduce(
      (sum, c) => sum + (Array.isArray(c.servicesOffered) ? c.servicesOffered.length : 0),
      0,
    );

    kpis = [
      { label: 'Partner Companies', value: data.otherCompanies.length, hint: `${activeCos} published on homepage`, accent: '#4F46E5' },
      { label: 'Catalog Services', value: serviceItems, hint: 'Dynamic partner offerings', accent: '#059669' },
      { label: 'Company Team & Users', value: countStaffBy(['OTHER']), hint: 'Dedicated staff logins', accent: '#D97706' },
      { label: 'Website Builder', value: 'Live', hint: 'Instant public mini-sites', accent: '#0284C7' },
    ];
    shortcuts = [
      { label: 'Manage Partner Companies', description: 'Add photos, WhatsApp & services to homepage', tab: 'other-companies', icon: Building },
      { label: 'Company Website Builder', description: 'Configure Home, About, Services & Contact', tab: 'make-website', icon: Sparkles },
      { label: 'Company Team, Users & HR', description: 'Create company staff logins, leaves & payroll', tab: 'other-hr', icon: Users },
    ];
    recentTitle = 'Registered Partner Companies';
    recentRows = data.otherCompanies.slice(0, 5).map((c) => ({
      id: c.id,
      title: c.companyName || 'Partner Company',
      subtitle: `${c.category || 'Business'} • ${c.contactPhone || c.whatsappNumber || ''}`,
      badge: c.isActive === false ? 'DRAFT' : 'PUBLISHED',
    }));
  }

  return (
    <div className="space-y-5">
      {/* Clean Dedicated Hero Header for This Vertical */}
      <div className={`rounded-2xl bg-gradient-to-r ${gradient} p-5 sm:p-6 text-white shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white">
              <IconHero size={14} /> {badge}
            </span>
            <h2 className="mt-2.5 mb-1 text-xl sm:text-2xl font-semibold text-white">{title}</h2>
            <p className="m-0 text-sm text-white/80 leading-relaxed">{subtitle}</p>
          </div>
          {shortcuts[0] && (
            <button
              type="button"
              onClick={() => onNavigateTab(shortcuts[0].tab)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 border-0 cursor-pointer hover:bg-slate-100 shrink-0"
            >
              <Plus size={16} /> Open {shortcuts[0].label}
            </button>
          )}
        </div>
      </div>

      {/* 4 Focused Vertical KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`${cardClass} p-4 sm:p-5`}>
            <p className={`m-0 text-xs font-semibold uppercase tracking-wide ${mutedText}`}>{kpi.label}</p>
            <p className="mono-num m-0 mt-1.5 text-2xl font-semibold" style={{ color: darkTheme ? '#F8FAFC' : kpi.accent }}>
              {kpi.value}
            </p>
            <p className={`m-0 mt-1 text-xs ${mutedText}`}>{kpi.hint}</p>
          </div>
        ))}
      </div>

      {/* Simple User-Friendly Workflow Shortcuts */}
      <div className={`${cardClass} p-5`}>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className="m-0 text-base font-semibold">Quick Workflow Modules</h3>
            <p className={`m-0 text-xs ${mutedText}`}>
              Click any module below to manage everything inside {badge} without leaving this workspace.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((sc) => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.tab}
                type="button"
                onClick={() => onNavigateTab(sc.tab)}
                className={`${subSurface} p-3.5 text-left cursor-pointer transition hover:border-indigo-400 flex items-start justify-between gap-3`}
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-indigo-500/15 p-2 text-indigo-600 shrink-0">
                    <Icon size={17} />
                  </div>
                  <div>
                    <p className="m-0 text-sm font-semibold">{sc.label}</p>
                    <p className={`m-0 mt-0.5 text-xs ${mutedText}`}>{sc.description}</p>
                  </div>
                </div>
                <ArrowRight size={15} className="mt-1 shrink-0 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Recent Activity for This Business */}
      <div className={`${cardClass} p-5`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="m-0 text-base font-semibold">{recentTitle}</h3>
          {shortcuts[0] && (
            <button
              type="button"
              onClick={() => onNavigateTab(shortcuts[0].tab)}
              className="border-0 bg-transparent text-xs font-semibold text-indigo-600 cursor-pointer"
            >
              Manage All →
            </button>
          )}
        </div>
        {recentRows.length === 0 ? (
          <div className={`${subSurface} p-6 text-center text-sm ${mutedText}`}>
            No recent entries yet. Use the quick workflow buttons above to add your first record.
          </div>
        ) : (
          <div className="space-y-2">
            {recentRows.map((row) => (
              <div
                key={row.id}
                className={`${subSurface} px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2`}
              >
                <div>
                  <p className="m-0 text-sm font-semibold">{row.title}</p>
                  <p className={`m-0 text-xs ${mutedText}`}>{row.subtitle}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  {row.amount && <span className="mono-num text-sm font-semibold text-emerald-600">{row.amount}</span>}
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                    {row.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
