'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Sparkles,
  ShoppingBag,
  Receipt,
  GraduationCap,
  MapPin,
  Building2,
  Code2,
  Crown,
  LogOut,
  Plus,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Bell,
  Sun,
  Moon,
  Scissors,
  PartyPopper,
  Compass,
  Key,
  ArrowRight,
  Folder,
  Settings,
  UserCog,
  Image as ImageIcon,
  Youtube,
  MessageSquare,
  History,
  Server,
  ShieldCheck,
  Clock,
  Eye,
  Building,
  Globe,
  IndianRupee,
  Zap,
  HardHat,
  Camera,
  Car,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';
import {
  AdminElectronicsPanel,
  AdminConstructionPanel,
  AdminVideographyPanel,
  AdminCarBookingPanel,
  AdminAccountsPnlPanel,
} from '@/components/admin/AdminNewVerticalsPanels';
import { adminService, verticalsService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminEventsPanel, type EventsSubTab } from '@/components/admin/AdminEventsPanel';
import { AdminPlottingPanel } from '@/components/admin/AdminPlottingPanel';
import { AdminRentMeterPanel } from '@/components/admin/AdminRentMeterPanel';
import { AdminSoftwareCoursesPanel, type SoftwareSubTab } from '@/components/admin/AdminSoftwareCoursesPanel';
import { AdminVerticalHrPanel, type VerticalHrSubTab } from '@/components/admin/AdminVerticalHrPanel';
import {
  AdminMasterUsersPanel,
  AdminMasterSettingsPanel,
} from '@/components/admin/AdminMasterSuitePanel';
import { AdminCredentialsVaultPanel } from '@/components/admin/AdminCredentialsVaultPanel';
import { AdminOtherCompaniesPanel } from '@/components/admin/AdminOtherCompaniesPanel';
import { AdminMakeWebsitePanel } from '@/components/admin/AdminMakeWebsitePanel';
import { AdminMasterEntriesPanel } from '@/components/admin/AdminMasterEntriesPanel';
import {
  AdminProductsPosPanel,
  AdminStaffInquiriesPanel,
} from '@/components/admin/AdminParlourMasterPanel';
import {
  AdminServicesOffersPanel,
  AdminStaffProductAssignPanel,
  AdminParlourHrPanel,
  AdminAppointmentsSlotsPanel,
  AdminAcademyFullPanel,
} from '@/components/admin/AdminParlourFullOpsPanels';

type AdminTab =
  | 'overview'
  | 'users'
  | 'master-entries'
  | 'settings'
  | 'env-vault'
  | 'other-companies'
  | 'make-website'
  | 'team'
  | 'events-plans'
  | 'events-services'
  | 'events-customers'
  | 'events-inquiries'
  | 'events-history'
  | 'events-gallery'
  | 'events-videos'
  | 'events-hr'
  | 'appointments'
  | 'customers'
  | 'services'
  | 'products'
  | 'bills'
  | 'students'
  | 'parlour-hr'
  | 'plotting'
  | 'plotting-hr'
  | 'rent'
  | 'rent-hr'
  | 'software'
  | 'software-projects'
  | 'software-services'
  | 'software-team'
  | 'software-attendance'
  | 'software-leaves'
  | 'software-salary'
  | 'software-courses'
  | 'electronics'
  | 'electronics-products'
  | 'electronics-orders'
  | 'electronics-repairs'
  | 'electronics-solar'
  | 'electronics-suppliers'
  | 'electronics-hr'
  | 'construction'
  | 'construction-projects'
  | 'construction-rates'
  | 'construction-visits'
  | 'construction-contractors'
  | 'construction-hr'
  | 'videography'
  | 'videography-bookings'
  | 'videography-packages'
  | 'videography-equipment'
  | 'videography-hr'
  | 'car-booking'
  | 'car-booking-bookings'
  | 'car-booking-vehicles'
  | 'car-booking-categories'
  | 'car-booking-hr'
  | 'accounts-pnl';

export function AdminDashboardClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    master: true,
    events: true,
    parlour: true,
    plotting: false,
    rent: false,
    software: false,
    electronics: false,
    construction: false,
    videography: false,
    carbooking: false,
    accounts: true,
  });

  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [eventCatalog, setEventCatalog] = useState<any[]>([]);
  const [eventBookings, setEventBookings] = useState<any[]>([]);
  const [eventProductions, setEventProductions] = useState<any[]>([]);
  const [eventMedia, setEventMedia] = useState<any[]>([]);
  const [colonies, setColonies] = useState<any[]>([]);
  const [plotBookings, setPlotBookings] = useState<any[]>([]);
  const [floors, setFloors] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [softwareServices, setSoftwareServices] = useState<any[]>([]);
  const [softwareInquiries, setSoftwareInquiries] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [parlourPlans, setParlourPlans] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [masterSettings, setMasterSettings] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [assignedProducts, setAssignedProducts] = useState<any[]>([]);
  const [slotsConfig, setSlotsConfig] = useState<any>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [studentAttendances, setStudentAttendances] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [salaries, setSalaries] = useState<any[]>([]);
  const [otherCompanies, setOtherCompanies] = useState<any[]>([]);
  const [selectedWebsiteCompanyId, setSelectedWebsiteCompanyId] = useState<string | undefined>(undefined);
  const [msg, setMsg] = useState('');

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerHistoryModal, setCustomerHistoryModal] = useState<any | null>(null);

  const isAdminSession =
    Boolean(user) &&
    (String(user?.userType || '').toUpperCase() === 'ADMIN' ||
      ['TENANT_ADMIN', 'ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(
        String(user?.role || '').toUpperCase(),
      ));

  useEffect(() => {
    if (!ready) return;
    if (!user || !isAdminSession) {
      router.replace('/admin/login');
      return;
    }
    loadAll();
  }, [ready, user, isAdminSession, router]);

  async function loadAll() {
    try {
      const results = await Promise.allSettled([
        adminService.getOverview(),
        adminService.getAppointments(),
        adminService.getCustomers(),
        adminService.getServices(),
        adminService.getProducts(),
        adminService.getBills(),
        adminService.getStudents(),
        adminService.getInquiries(),
        verticalsService.getEventCatalog(),
        verticalsService.getEventBookings(),
        verticalsService.getEventProductions(),
        verticalsService.getColonies(),
        verticalsService.getPlotBookings(),
        verticalsService.getRentalFloors(),
        verticalsService.getRentalLeases(),
        verticalsService.getSoftwareProjects(),
        verticalsService.getSoftwareInquiries(),
        adminService.getStaff(),
        adminService.getParlourPlans(),
        adminService.getCourses(),
        adminService.getUsers(),
        adminService.getMasterSettings(),
        verticalsService.getEventMedia(),
        adminService.getOffers(),
        adminService.getCoupons(),
        adminService.getAssignedProducts(),
        adminService.getSlots(),
        adminService.getCertificates(),
        adminService.getStudentAttendances(),
        adminService.getStudentLeaves(),
        adminService.getStaffAttendance(),
        adminService.getLeaves(),
        adminService.getSalaries(),
        adminService.getOtherCompanies(),
        verticalsService.getSoftwareServices(),
      ]);

      if (results[0].status === 'rejected') {
        const errMsg = String(results[0].reason?.message || '');
        if (errMsg.includes('401') || errMsg.includes('403') || errMsg.toLowerCase().includes('unauthorized') || errMsg.toLowerCase().includes('forbidden')) {
          logout();
          router.replace('/admin/login');
          return;
        }
      }

      const val = (idx: number) =>
        results[idx].status === 'fulfilled' ? (results[idx] as PromiseFulfilledResult<any>).value?.data : null;

      if (val(0)) setOverview(val(0));
      setAppointments(val(1) || []);
      setCustomers(val(2) || []);
      setServices(val(3) || []);
      setProducts(val(4) || []);
      setBills(Array.isArray(val(5)) ? val(5) : []);
      setStudents(val(6) || []);
      setInquiries(Array.isArray(val(7)) ? val(7) : []);
      setEventCatalog(val(8) || []);
      setEventBookings(val(9) || []);
      setEventProductions(val(10) || []);
      setColonies(val(11) || []);
      setPlotBookings(val(12) || []);
      setFloors(val(13) || []);
      const ls = val(14);
      setLeases(Array.isArray(ls?.leases) ? ls.leases : Array.isArray(ls) ? ls : []);
      setProjects(val(15) || []);
      setSoftwareInquiries(Array.isArray(val(16)) ? val(16) : []);
      setStaffList(Array.isArray(val(17)) ? val(17) : []);
      setParlourPlans(Array.isArray(val(18)) ? val(18) : []);
      setCourses(Array.isArray(val(19)) ? val(19) : []);
      setUsersList(Array.isArray(val(20)) ? val(20) : []);
      if (val(21)) setMasterSettings(val(21));
      setEventMedia(Array.isArray(val(22)) ? val(22) : []);
      setOffers(Array.isArray(val(23)) ? val(23) : []);
      setCoupons(Array.isArray(val(24)) ? val(24) : []);
      setAssignedProducts(Array.isArray(val(25)) ? val(25) : []);
      if (val(26)) setSlotsConfig(val(26));
      setCertificates(Array.isArray(val(27)) ? val(27) : []);
      setStudentAttendances(Array.isArray(val(28)) ? val(28) : []);
      setStudentLeaves(Array.isArray(val(29)) ? val(29) : []);
      setStaffAttendance(Array.isArray(val(30)) ? val(30) : []);
      setLeaves(Array.isArray(val(31)) ? val(31) : []);
      setSalaries(Array.isArray(val(32)) ? val(32) : []);
      setOtherCompanies(Array.isArray(val(33)) ? val(33) : []);
      setSoftwareServices(Array.isArray(val(34)) ? val(34) : []);
    } catch {
      // handled gracefully
    }
  }

  const sidebarSections = [
    {
      id: 'master',
      title: 'Master Folder',
      items: [
        { key: 'overview' as AdminTab, label: 'Master Dashboard', icon: LayoutDashboard },
        { key: 'users' as AdminTab, label: 'User Details & Roles', icon: UserCog },
        { key: 'master-entries' as AdminTab, label: 'Master Entries (Branches/Depts/Roles)', icon: ShieldCheck },
        { key: 'settings' as AdminTab, label: 'Master Settings (SMS/Logo)', icon: Settings },
        { key: 'env-vault' as AdminTab, label: 'Env & Credentials Vault (DB)', icon: Key },
        { key: 'other-companies' as AdminTab, label: 'Other Companies (Dynamic)', icon: Building },
        { key: 'make-website' as AdminTab, label: 'Make Website (Company Builder)', icon: Globe },
        { key: 'team' as AdminTab, label: 'Staff & Auto-Enquiries', icon: Users },
        { key: 'accounts-pnl' as AdminTab, label: '9-Vertical P&L & Expenses', icon: TrendingUp },
      ],
    },
    {
      id: 'events',
      title: 'Jay Gurudev Events',
      items: [
        { key: 'events-plans' as AdminTab, label: 'Plans (Bridal & Stage)', icon: Crown },
        { key: 'events-services' as AdminTab, label: 'Services & Crew', icon: Server },
        { key: 'events-customers' as AdminTab, label: 'Customers & Bookings', icon: Calendar },
        { key: 'events-inquiries' as AdminTab, label: 'Event Inquiries', icon: MessageSquare },
        { key: 'events-history' as AdminTab, label: 'Event History', icon: History },
        { key: 'events-gallery' as AdminTab, label: 'Photo Gallery', icon: ImageIcon },
        { key: 'events-videos' as AdminTab, label: 'Upload & YouTube Video', icon: Youtube },
        { key: 'events-hr' as AdminTab, label: 'Crew, Attendance & Salary', icon: Clock },
      ],
    },
    {
      id: 'parlour',
      title: 'Golden Beauty Parlour',
      items: [
        { key: 'appointments' as AdminTab, label: 'Queue, Slots & Tokens', icon: Calendar },
        { key: 'customers' as AdminTab, label: 'Customers CRM & History', icon: Users },
        { key: 'services' as AdminTab, label: 'Services & Offers CRUD', icon: Sparkles },
        { key: 'products' as AdminTab, label: 'Products, POS & Staff Hisab', icon: ShoppingBag },
        { key: 'bills' as AdminTab, label: 'POS Invoices & History', icon: Receipt },
        { key: 'students' as AdminTab, label: 'Courses, Practicals, Fees & Certs', icon: GraduationCap },
        { key: 'parlour-hr' as AdminTab, label: 'Staff Check-In, Leaves & Salary', icon: Clock },
      ],
    },
    {
      id: 'software',
      title: 'RB Software & Tech',
      items: [
        { key: 'software-projects' as AdminTab, label: 'Projects & Builds', icon: Code2 },
        { key: 'software-services' as AdminTab, label: 'Software Services', icon: Server },
        { key: 'software-team' as AdminTab, label: 'Users & Employees', icon: Users },
        { key: 'software-attendance' as AdminTab, label: 'Check-In / Out & Attendance', icon: Clock },
        { key: 'software-leaves' as AdminTab, label: 'Leaves Management', icon: Calendar },
        { key: 'software-salary' as AdminTab, label: 'Salary & Payroll', icon: IndianRupee },
        { key: 'software-courses' as AdminTab, label: 'Courses & Tech Leads', icon: GraduationCap },
      ],
    },
    {
      id: 'plotting',
      title: 'Plotting & Lands',
      items: [
        { key: 'plotting' as AdminTab, label: 'Colonies, Plots & EMI', icon: MapPin },
        { key: 'plotting-hr' as AdminTab, label: 'Agents, Attendance & Salary', icon: Users },
      ],
    },
    {
      id: 'rent',
      title: 'Office Rent & Bijli',
      items: [
        { key: 'rent' as AdminTab, label: 'Floors, Leases & Meter', icon: Building2 },
        { key: 'rent-hr' as AdminTab, label: 'Team, Attendance & Salary', icon: Users },
      ],
    },
    {
      id: 'electronics',
      title: 'Electronics & Solar Shop',
      items: [
        { key: 'electronics-products' as AdminTab, label: 'Products & Categories', icon: ShoppingBag },
        { key: 'electronics-orders' as AdminTab, label: 'POS & Online Orders', icon: Receipt },
        { key: 'electronics-repairs' as AdminTab, label: 'Repair Job Cards', icon: Zap },
        { key: 'electronics-solar' as AdminTab, label: 'Solar & Subsidy', icon: Sun },
        { key: 'electronics-suppliers' as AdminTab, label: 'Suppliers & Stock', icon: Server },
        { key: 'electronics-hr' as AdminTab, label: 'Technicians & Salary', icon: Users },
      ],
    },
    {
      id: 'construction',
      title: 'Building Construction',
      items: [
        { key: 'construction-projects' as AdminTab, label: 'Projects, Stages & BOQ', icon: HardHat },
        { key: 'construction-rates' as AdminTab, label: 'Material Market Rates', icon: IndianRupee },
        { key: 'construction-visits' as AdminTab, label: 'Site Visits & Audits', icon: MapPin },
        { key: 'construction-contractors' as AdminTab, label: 'Contractors & Labour', icon: Users },
        { key: 'construction-hr' as AdminTab, label: 'Engineers & Salary', icon: Clock },
      ],
    },
    {
      id: 'videography',
      title: 'Photo & Videography',
      items: [
        { key: 'videography-bookings' as AdminTab, label: 'Shoot Bookings & Delivery', icon: Camera },
        { key: 'videography-packages' as AdminTab, label: 'Wedding Packages', icon: Crown },
        { key: 'videography-equipment' as AdminTab, label: 'Camera & Drone Gear', icon: Server },
        { key: 'videography-hr' as AdminTab, label: 'Camera Crew & Salary', icon: Users },
      ],
    },
    {
      id: 'carbooking',
      title: 'Car Booking & Fleet',
      items: [
        { key: 'car-booking-bookings' as AdminTab, label: 'Convoys & Bookings', icon: Car },
        { key: 'car-booking-vehicles' as AdminTab, label: 'Fleet Vehicles Master', icon: Server },
        { key: 'car-booking-categories' as AdminTab, label: 'Vehicle Categories', icon: Folder },
        { key: 'car-booking-hr' as AdminTab, label: 'Drivers & Payroll', icon: Users },
      ],
    },
  ];

  const sidebarBg = darkTheme ? '#09090D' : '#FFFFFF';
  const sidebarText = darkTheme ? '#F4F4F5' : '#09090B';
  const sidebarMuted = darkTheme ? '#A1A1AA' : '#52525B';
  const sidebarBorder = darkTheme ? '#272732' : '#E6E0D5';
  const shellBg = darkTheme ? '#0D0D11' : '#F8F7F4';
  const headerBg = darkTheme ? '#111117' : '#FFFFFF';
  const headerBorder = darkTheme ? '#272732' : '#E6E0D5';
  const cardBg = darkTheme ? '#16161D' : '#FFFFFF';
  const cardAltBg = darkTheme ? '#1E1E26' : '#F8F5F0';
  const cardBorder = darkTheme ? '#272732' : '#E6E0D5';
  const textPrimary = darkTheme ? '#F4F4F5' : '#09090B';
  const textSecondary = darkTheme ? '#A1A1AA' : '#52525B';

  const isParlourTab = ['appointments', 'customers', 'services', 'products', 'bills', 'students', 'parlour-hr'].includes(tab);
  const isEventsTab = tab.startsWith('events-') && tab !== 'events-hr';
  const isSoftwareOpsTab = ['software', 'software-projects', 'software-services', 'software-courses'].includes(tab);
  const isSoftwareHrTab = ['software-team', 'software-attendance', 'software-leaves', 'software-salary'].includes(tab);
  const isPlottingTab = ['plotting', 'plotting-hr'].includes(tab);
  const isRentTab = ['rent', 'rent-hr'].includes(tab);
  const isElectronicsTab = tab.startsWith('electronics');
  const isConstructionTab = tab.startsWith('construction');
  const isVideographyTab = tab.startsWith('videography');
  const isCarBookingTab = tab.startsWith('car-booking');

  type VerticalDashboardHeader = {
    name: string;
    subtitle: string;
    publicHref: string;
    kpis: Array<{ label: string; value: string | number }>;
    tabs: Array<{ key: AdminTab; label: string }>;
  };

  const activeVerticalDashboard: VerticalDashboardHeader | null = isParlourTab
    ? {
        name: 'Golden Beauty Parlour & Academy Dashboard',
        subtitle: 'Salon Appointments, Sub-Services CRUD, POS Billing & Beauty Academy',
        publicHref: '/golden-beauty',
        kpis: [
          { label: 'Appointments', value: appointments.length },
          { label: 'Services & Categories', value: services.length },
          { label: 'CRM Customers', value: customers.length },
          { label: 'Academy Students', value: students.filter((s: any) => s.vertical !== 'COMPUTER').length },
        ],
        tabs: [
          { key: 'appointments', label: 'Queue & Tokens' },
          { key: 'services', label: 'Services & Offers' },
          { key: 'customers', label: 'Customers CRM' },
          { key: 'products', label: 'POS & Stock' },
          { key: 'bills', label: 'Invoices' },
          { key: 'students', label: 'Beauty Academy' },
          { key: 'parlour-hr', label: 'Staff & Payroll' },
        ],
      }
    : isEventsTab || tab === 'events-hr'
      ? {
          name: 'Jay Gurudev Events & Decor Dashboard',
          subtitle: 'Stage Sets, Bridal/Groom Entries, Gallery, Videos & Crew Payroll',
          publicHref: '/events',
          kpis: [
            { label: 'Event Bookings', value: eventBookings.length },
            { label: 'Catalog Packages', value: eventCatalog.length },
            { label: 'Media Gallery Items', value: eventMedia.length },
          ],
          tabs: [
            { key: 'events-plans', label: 'Bookings & Plans' },
            { key: 'events-services', label: 'Event Catalog' },
            { key: 'events-customers', label: 'Clients' },
            { key: 'events-gallery', label: 'Photo Gallery' },
            { key: 'events-videos', label: 'YouTube Videos' },
            { key: 'events-hr', label: 'Crew HR' },
          ],
        }
      : isPlottingTab
        ? {
            name: 'KashiPlot Real Estate Dashboard',
            subtitle: 'Approved Townships, Plot Dimensions, Media Tours & Registry Ledger',
            publicHref: '/plotting',
            kpis: [
              { label: 'Approved Colonies', value: colonies.length },
              { label: 'Available Plots', value: colonies.reduce((s: number, c: any) => s + Number(c.availablePlots || 0), 0) },
              { label: 'Plot Bookings', value: plotBookings.length },
            ],
            tabs: [
              { key: 'plotting', label: 'Colonies, Plots & Media' },
              { key: 'plotting-hr', label: 'Field Agents & Payroll' },
            ],
          }
        : isRentTab
          ? {
              name: 'Commercial Rent & Bijli Meter Dashboard',
              subtitle: 'Floors, Carpet Dimensions, Unit Availability, Leases & Electricity Logs',
              publicHref: '/rent',
              kpis: [
                { label: 'Building Floors', value: floors.length },
                { label: 'Available Suites', value: floors.flatMap((f: any) => f.halls || []).filter((h: any) => h.status === 'AVAILABLE_FOR_LEASE').length },
                { label: 'Active Leases', value: leases.length },
              ],
              tabs: [
                { key: 'rent', label: 'Floors, Units & Bijli' },
                { key: 'rent-hr', label: 'Property Team & HR' },
              ],
            }
          : isSoftwareOpsTab || isSoftwareHrTab
            ? {
                name: 'RB Software & Computer Institute Dashboard',
                subtitle: 'SaaS Builds with Live Redirects, Tech Services, Cohorts & Engineering HR',
                publicHref: '/software',
                kpis: [
                  { label: 'Live Software Builds', value: projects.length },
                  { label: 'Tech Services', value: softwareServices.length },
                  { label: 'Client Leads', value: softwareInquiries.length },
                  { label: 'Courses', value: courses.length },
                ],
                tabs: [
                  { key: 'software-projects', label: 'Live Projects & URLs' },
                  { key: 'software-services', label: 'Dev Services' },
                  { key: 'software-courses', label: 'Courses & Interns' },
                  { key: 'software-team', label: 'Tech Team' },
                  { key: 'software-attendance', label: 'Attendance' },
                  { key: 'software-salary', label: 'Salary' },
                ],
              }
            : isElectronicsTab
              ? {
                  name: 'Electronics, Appliances & Solar Dashboard',
                  subtitle: 'Split AC, Coolers, Fridge, LED TV, Inverters, POS & PM Subsidy Solar',
                  publicHref: '/electronics',
                  kpis: [{ label: 'Workspace', value: 'Shop & Online Store' }],
                  tabs: [
                    { key: 'electronics-products', label: 'Appliances & Stock' },
                    { key: 'electronics-orders', label: 'POS & Orders' },
                    { key: 'electronics-repairs', label: 'Repair Cards' },
                    { key: 'electronics-solar', label: 'Solar Subsidy' },
                    { key: 'electronics-suppliers', label: 'Suppliers' },
                    { key: 'electronics-hr', label: 'Technicians HR' },
                  ],
                }
              : isConstructionTab
                ? {
                    name: 'Building Construction Consultancy Dashboard',
                    subtitle: 'Site Progress, Cement/Steel Market Benchmark Rates & Engineers HR',
                    publicHref: '/construction',
                    kpis: [{ label: 'Workspace', value: 'BOQ & Supervision' }],
                    tabs: [
                      { key: 'construction-projects', label: 'Projects & BOQ' },
                      { key: 'construction-rates', label: 'Material Rates' },
                      { key: 'construction-visits', label: 'Site Visits' },
                      { key: 'construction-contractors', label: 'Contractors' },
                      { key: 'construction-hr', label: 'Engineers HR' },
                    ],
                  }
                : isVideographyTab
                  ? {
                      name: '4K Videography, Photo & Drone Dashboard',
                      subtitle: 'Wedding Dates Calendar, Cinema Packages & Camera Equipment Ledger',
                      publicHref: '/videography',
                      kpis: [{ label: 'Workspace', value: 'Cinema & Drone' }],
                      tabs: [
                        { key: 'videography-bookings', label: 'Shoot Calendar' },
                        { key: 'videography-packages', label: 'Cinema Packages' },
                        { key: 'videography-equipment', label: 'Camera Gear' },
                        { key: 'videography-hr', label: 'Camera Crew HR' },
                      ],
                    }
                  : isCarBookingTab
                    ? {
                        name: 'Car Booking & Baraat Fleet Dashboard',
                        subtitle: 'Dulha Luxury Cars, Baraat SUV Convoys, Categories & Drivers Payroll',
                        publicHref: '/car-booking',
                        kpis: [{ label: 'Workspace', value: 'Convoy & Chauffeur' }],
                        tabs: [
                          { key: 'car-booking-bookings', label: 'Convoy Bookings' },
                          { key: 'car-booking-vehicles', label: 'Fleet Vehicles' },
                          { key: 'car-booking-categories', label: 'Vehicle Types' },
                          { key: 'car-booking-hr', label: 'Drivers Payroll' },
                        ],
                      }
                    : null;

  const activeEventSubTab: EventsSubTab = isEventsTab ? (tab.replace('events-', '') as EventsSubTab) : 'plans';
  const activeSoftwareSubTab: SoftwareSubTab =
    tab === 'software-services' ? 'services' : tab === 'software-courses' ? 'courses' : 'projects';
  const activeSoftwareHrSubTab: VerticalHrSubTab =
    tab === 'software-attendance'
      ? 'attendance'
      : tab === 'software-leaves'
        ? 'leaves'
        : tab === 'software-salary'
          ? 'salaries'
          : 'team';

  const verticalsSummary = [
    {
      tabKey: 'events-plans' as AdminTab,
      name: 'Jay Gurudev Events',
      type: 'Bridal & Stage Entry Only',
      icon: PartyPopper,
      metric: `${eventBookings.length} Confirmed • ${eventMedia.length} Media Items`,
      sub: `${eventCatalog.length} Bridal/Stage Plans & Services`,
    },
    {
      tabKey: 'appointments' as AdminTab,
      name: 'Golden Beauty Parlour',
      type: 'Salon, POS, Offers, Academy & HR',
      icon: Scissors,
      metric: `${appointments.length} Bookings • ${services.length} Services • ${offers.length} Offers`,
      sub: `${customers.length} Clients • ${products.length} SKUs • ${students.length} Students`,
    },
    {
      tabKey: 'plotting' as AdminTab,
      name: 'Plotting & Lands',
      type: 'Residential Townships',
      icon: Compass,
      metric: `${colonies.length} Approved Colony • ${plotBookings.length} Bookings`,
      sub: `${colonies[0]?.availablePlots ?? 0} Available Plots`,
    },
    {
      tabKey: 'rent' as AdminTab,
      name: 'Office Rent & Bijli',
      type: 'Commercial Leasing',
      icon: Key,
      metric: `${floors.length} Floors • ${leases.length} Active Leases`,
      sub: 'Monthly Sub-Meter Electricity',
    },
    {
      tabKey: 'software-projects' as AdminTab,
      name: 'RB Software & Training',
      type: 'SaaS & Computer Courses',
      icon: Code2,
      metric: `${projects.length} Builds • ${courses.length} Courses`,
      sub: `${softwareInquiries.length} Software Inquiries`,
    },
    {
      tabKey: 'other-companies' as AdminTab,
      name: 'Other Companies (Dynamic)',
      type: 'Partner Services & Websites',
      icon: Building,
      metric: `${otherCompanies.length} Published Companies`,
      sub: 'Auto-synced to Homepage Services',
    },
    {
      tabKey: 'electronics' as AdminTab,
      name: 'Electronics, Electrical & Solar',
      type: 'POS, E-Commerce, Repairs & Solar',
      icon: Zap,
      metric: 'SKUs, Repair Job Cards & PM Subsidy',
      sub: 'Indexed store & GST invoicing',
    },
    {
      tabKey: 'construction' as AdminTab,
      name: 'Building Construction Consultancy',
      type: '2D/3D Plans, BOQ, Rates & Site Visits',
      icon: HardHat,
      metric: 'Stages, Material Rates & Contractors',
      sub: 'Built-up estimator & NOC checklist',
    },
    {
      tabKey: 'videography' as AdminTab,
      name: 'Photography & 4K Videography',
      type: 'Wedding Cinema, Drone & Camera Gear',
      icon: Camera,
      metric: 'Multi-Function & Album Delivery',
      sub: 'Conflict calendar & crew P&L',
    },
    {
      tabKey: 'car-booking' as AdminTab,
      name: 'Car Booking & Baraat Fleet',
      type: 'Dulha Luxury, SUVs & Loading Pickups',
      icon: Car,
      metric: 'Multi-Vehicle Convoys & Dispatch',
      sub: 'Conflict checker & driver ledger',
    },
    {
      tabKey: 'accounts-pnl' as AdminTab,
      name: 'Cross-Vertical Accounts & P&L',
      type: 'Revenue, Expenses & Net Profit',
      icon: TrendingUp,
      metric: 'Live 9-Business P&L Consolidated',
      sub: 'Filterable expense ledger',
    },
  ];

  if (!ready || !isAdminSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] text-[#09090B] p-6">
        <div className="rounded-2xl border border-[#E6E0D5] bg-white px-6 py-5 text-center shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
            Kashi Admin Command Center
          </div>
          <div className="mt-1 text-sm font-bold text-[#09090B]">
            {!ready ? 'Restoring session...' : 'Redirecting to Admin Sign In...'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-screen lg:h-screen lg:overflow-hidden transition-colors ${darkTheme ? 'kashi-admin-dark' : ''}`}
      style={{ background: shellBg, color: textPrimary }}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.5)', zIndex: 55 }}
        />
      )}

      {/* Foldered Left Menu Sidebar — fixed independent scroller */}
      <aside
        className={`portal-sidebar-drawer lg:h-screen lg:overflow-hidden flex flex-col justify-between shrink-0 ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '286px',
          background: sidebarBg,
          color: sidebarText,
          borderRight: `1px solid ${sidebarBorder}`,
          padding: '1rem 0.85rem',
        }}
      >
        <div className="shrink-0">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px 12px', borderBottom: `1px solid ${sidebarBorder}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #E6E0D5',
                  borderRadius: '10px',
                  padding: '4px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src={masterSettings?.logoUrl || '/kashi-logo.png'} alt="Kashi" style={{ height: '26px', width: 'auto', objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 900 }}>{masterSettings?.brandName || 'Kashi Service'}</div>
                <div style={{ fontSize: '10px', color: sidebarMuted, fontWeight: 800 }}>MASTER ADMIN FOLDER</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{ background: darkTheme ? 'rgba(255,255,255,0.12)' : '#F3EFE7', border: 'none', borderRadius: '8px', padding: '5px', color: sidebarText, cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', padding: '10px 4px' }}>
            <button
              type="button"
              onClick={() =>
                setOpenSections({
                  master: true,
                  accounts: true,
                  events: true,
                  parlour: true,
                  plotting: true,
                  rent: true,
                  software: true,
                  electronics: true,
                  construction: true,
                  videography: true,
                  carbooking: true,
                })
              }
              style={{ flex: 1, padding: '5px', borderRadius: '7px', border: `1px solid ${sidebarBorder}`, background: 'transparent', color: sidebarMuted, fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() =>
                setOpenSections({
                  master: true,
                  accounts: false,
                  events: false,
                  parlour: false,
                  plotting: false,
                  rent: false,
                  software: false,
                  electronics: false,
                  construction: false,
                  videography: false,
                  carbooking: false,
                })
              }
              style={{ flex: 1, padding: '5px', borderRadius: '7px', border: `1px solid ${sidebarBorder}`, background: 'transparent', color: sidebarMuted, fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              Collapse All
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {sidebarSections.map((sec) => {
            const isOpen = openSections[sec.id];
            return (
              <div key={sec.id}>
                <button
                  type="button"
                  onClick={() => setOpenSections((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '9px',
                    border: 'none',
                    background: darkTheme ? 'rgba(255,255,255,0.08)' : '#F3EFE7',
                    color: sidebarText,
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                    <Folder size={13} /> {sec.title}
                  </span>
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {isOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '4px 0 4px 8px' }}>
                    {sec.items.map((item) => {
                      const Icon = item.icon;
                      const active = tab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setTab(item.key);
                            setDrawerOpen(false);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            padding: '7.5px 10px',
                            borderRadius: '8px',
                            border: 'none',
                            background: active
                              ? darkTheme
                                ? '#ffffff'
                                : '#09090B'
                              : 'transparent',
                            color: active
                              ? darkTheme
                                ? '#09090B'
                                : '#ffffff'
                              : sidebarMuted,
                            fontSize: '11.5px',
                            fontWeight: active ? 800 : 600,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <Icon size={14} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="shrink-0 mt-2" style={{ borderTop: `1px solid ${sidebarBorder}`, paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 800 }}>{user?.name || 'Master Admin'}</div>
            <div style={{ fontSize: '10.5px', color: sidebarMuted, fontWeight: 700 }}>All Folders Active</div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/admin/login');
            }}
            style={{ background: 'rgba(239, 68, 68, 0.16)', border: 'none', borderRadius: '8px', padding: '7px', color: '#f87171', cursor: 'pointer' }}
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content — separate workspace scroller */}
      <div className="portal-main-content admin-outlet-shell flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-y-auto">
        <header
          style={{
            background: headerBg,
            borderBottom: `1px solid ${headerBorder}`,
            padding: '0.75rem clamp(1rem, 2.5vw, 1.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="show-on-tablet-down-inline"
              style={{
                padding: '7px 10px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#18181B' : '#F8F5F0',
                color: darkTheme ? '#FAFAFA' : '#09090B',
                cursor: 'pointer',
              }}
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontWeight: 900, color: darkTheme ? '#FAFAFA' : '#09090B', textTransform: 'capitalize' }}>
                {tab === 'overview'
                  ? 'Master Dashboard — Common Hub & Services'
                  : tab === 'users'
                    ? 'Master Folder — User Details & Credentials'
                    : tab === 'master-entries'
                      ? 'Master Folder — Branches, Departments, Designations, Skills & Holidays'
                      : tab === 'settings'
                      ? 'Master Folder — SMS, Color, Logo & Auto-Enquiry'
                      : tab === 'other-companies'
                        ? 'Master Folder — Other Companies & Dynamic Services'
                        : tab === 'make-website'
                          ? 'Master Folder — Make Website (Home, About, Services, Registration, Contact)'
                          : tab === 'parlour-hr'
                            ? 'Golden Beauty — Staff Check-In, Leaves & Salary Hisab'
                            : tab === 'events-hr'
                              ? 'Jay Gurudev Events — Crew Check-In, Leaves & Salary'
                              : tab === 'plotting-hr'
                                ? 'Plotting & Lands — Agents, Attendance & Salary'
                                : tab === 'rent-hr'
                                  ? 'Office Rent & Bijli — Team, Attendance & Salary'
                                  : isSoftwareHrTab || isSoftwareOpsTab
                                    ? `RB Software — ${tab.replace('software-', '').replace('software', 'Projects & Services')}`
                                    : isEventsTab
                                      ? `Jay Gurudev Events — ${tab.replace('events-', '')}`
                                      : `${tab} Management`}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setTab('settings')}
              title="Open Master Settings & Env Vault"
              className="desktop-web-only"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#18181B' : '#F8F7F4',
                color: darkTheme ? '#FAFAFA' : '#09090B',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Env Vault
            </button>
            <button
              type="button"
              onClick={() => setTab('accounts-pnl')}
              title="Open 9-Vertical Profit & Loss Ledger"
              className="desktop-web-only"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#18181B' : '#F8F7F4',
                color: darkTheme ? '#FAFAFA' : '#09090B',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              9-Vertical P&amp;L
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="desktop-web-only inline-flex items-center gap-1 no-underline"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#18181B' : '#F8F7F4',
                color: darkTheme ? '#FAFAFA' : '#09090B',
                fontSize: '11.5px',
                fontWeight: 700,
              }}
            >
              Live Hub <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={() => setDarkTheme((p) => !p)}
              title={darkTheme ? 'Switch to Crisp White Workspace' : 'Switch to Dark Workspace'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#ffffff' : '#09090B',
                color: darkTheme ? '#09090B' : '#ffffff',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {darkTheme ? <Sun size={14} /> : <Moon size={14} />}
              <span className="hidden sm:inline">{darkTheme ? 'White Theme' : 'Dark Theme'}</span>
            </button>
            <button
              type="button"
              onClick={() => setBellOpen((p) => !p)}
              title="Pending Inquiries"
              style={{
                position: 'relative',
                padding: '7px 10px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#18181B' : '#F8F5F0',
                color: darkTheme ? '#FAFAFA' : '#09090B',
                cursor: 'pointer',
              }}
            >
              <Bell size={16} />
              {inquiries.length > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#09090B', color: '#fff', borderRadius: '999px', fontSize: '9px', fontWeight: 800, padding: '1px 5px' }}>
                  {inquiries.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div style={{ position: 'absolute', right: 0, top: '44px', width: '280px', background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '14px', boxShadow: '0 16px 40px rgba(0,0,0,0.28)', padding: '12px', zIndex: 50 }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: textPrimary, marginBottom: '8px' }}>
                  Incoming Enquiries ({inquiries.length})
                </div>
                {inquiries.length === 0 ? (
                  <p style={{ fontSize: '11.5px', color: textSecondary, margin: 0 }}>No pending customer inquiries.</p>
                ) : (
                  inquiries.slice(0, 4).map((inq: any) => (
                    <div key={inq.id} style={{ padding: '7px', borderBottom: `1px solid ${cardBorder}`, fontSize: '11.5px', color: textPrimary }}>
                      <strong>{inq.customerName}</strong> • {inq.serviceName}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </header>

        <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem', color: textPrimary }}>
          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: darkTheme ? '#272734' : '#09090B', border: darkTheme ? '1px solid #3F3F52' : 'none', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 800 }}>✕</button>
            </div>
          )}

          {/* DEDICATED VERTICAL MINI-DASHBOARD COMMAND HEADER */}
          {activeVerticalDashboard && (
            <div
              style={{
                background: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: '16px',
                padding: '14px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', color: textSecondary }}>
                    Dedicated Vertical Sub-Dashboard
                  </span>
                  <h2 style={{ margin: '2px 0 0', fontSize: '1.1rem', fontWeight: 900, color: textPrimary }}>
                    {activeVerticalDashboard.name}
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: textSecondary }}>
                    {activeVerticalDashboard.subtitle}
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  {activeVerticalDashboard.kpis.map((k) => (
                    <div
                      key={k.label}
                      style={{
                        background: cardAltBg,
                        border: `1px solid ${cardBorder}`,
                        borderRadius: '10px',
                        padding: '6px 11px',
                        textAlign: 'center',
                      }}
                    >
                      <span style={{ display: 'block', fontSize: '9.5px', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>{k.label}</span>
                      <span className="mono-num" style={{ fontSize: '13px', fontWeight: 900, color: textPrimary }}>{k.value}</span>
                    </div>
                  ))}
                  <a
                    href={activeVerticalDashboard.publicHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 no-underline"
                    style={{
                      background: darkTheme ? '#F4F4F5' : '#09090B',
                      color: darkTheme ? '#09090B' : '#FFFFFF',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                    }}
                  >
                    Live Page <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              <div className="app-scroll-pills" style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: '10px' }}>
                {activeVerticalDashboard.tabs.map((vt) => {
                  const isActiveSub = tab === vt.key;
                  return (
                    <button
                      key={vt.key}
                      type="button"
                      onClick={() => setTab(vt.key)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '9px',
                        border: isActiveSub ? 'none' : `1px solid ${cardBorder}`,
                        background: isActiveSub ? (darkTheme ? '#F4F4F5' : '#09090B') : cardAltBg,
                        color: isActiveSub ? (darkTheme ? '#09090B' : '#FFFFFF') : textPrimary,
                        fontSize: '11.5px',
                        fontWeight: isActiveSub ? 800 : 600,
                        whiteSpace: 'nowrap',
                        cursor: 'pointer',
                      }}
                    >
                      {vt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

              {/* MASTER DASHBOARD OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '16px 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Master Executive Hub • {user?.role || 'TENANT_ADMIN'}
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: textPrimary, marginTop: '2px' }}>
                    {user?.name || 'Master Admin'} ({user?.email || 'admin@gmail.com'})
                  </div>
                  <div style={{ fontSize: '12px', color: textSecondary, marginTop: '2px' }}>
                    Branches: <strong>{overview?.stats?.branchesCount ?? 1}</strong> • Customers: <strong>{customers.length}</strong> • Products: <strong>{products.length}</strong> • Academy: <strong>{students.length}</strong> • Staff: <strong>{staffList.length}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button type="button" onClick={() => setTab('appointments')} style={{ padding: '7px 12px', borderRadius: '9px', border: `1px solid ${cardBorder}`, background: cardAltBg, color: textPrimary, fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>
                    Parlour Desk ({appointments.length})
                  </button>
                  <button type="button" onClick={() => setTab('bills')} style={{ padding: '7px 12px', borderRadius: '9px', border: `1px solid ${cardBorder}`, background: cardAltBg, color: textPrimary, fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}>
                    Invoices ({bills.length})
                  </button>
                  <button type="button" onClick={() => setTab('other-companies')} style={{ padding: '7px 12px', borderRadius: '9px', border: 'none', background: darkTheme ? '#F4F4F5' : '#09090B', color: darkTheme ? '#09090B' : '#FFFFFF', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}>
                    + Dynamic Company ({otherCompanies.length})
                  </button>
                </div>
              </div>

              <div className="admin-kpi-grid">
                {[
                  { label: 'Total Portal Users', value: usersList.length || overview?.stats?.staffCount || 0 },
                  { label: 'Active Bookings (Salon+Events)', value: appointments.length + eventBookings.length },
                  { label: 'Pending Auto-Enquiries', value: inquiries.length + softwareInquiries.length },
                  { label: 'Combined Platform Revenue', value: `₹${Number(overview?.stats?.totalRevenue || 0).toLocaleString('en-IN')}` },
                ].map((k) => (
                  <div key={k.label} style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '14px', padding: '16px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>{k.label}</span>
                    <div style={{ marginTop: '4px', fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 900, color: textPrimary }}>
                      {k.value}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background: darkTheme ? '#1A1A24' : '#09090B', border: darkTheme ? `1px solid ${cardBorder}` : 'none', color: '#ffffff', borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ShieldCheck size={22} />
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900 }}>
                      Master Settings &amp; Shared Platform APIs Active
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#D4D4D8' }}>
                      SMS Provider: {masterSettings?.smsProvider || 'MSG91'} • Auto-Enquiry: {masterSettings?.autoEnquiryEnabled !== false ? 'ENABLED' : 'OFF'} • Brand: {masterSettings?.brandName || 'Kashi Service'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setTab('users')}
                    style={{ padding: '7px 12px', borderRadius: '9px', border: '1px solid rgba(255,255,255,0.25)', background: 'transparent', color: '#ffffff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    User Details ({usersList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('settings')}
                    style={{ padding: '7px 12px', borderRadius: '9px', border: 'none', background: '#ffffff', color: '#09090B', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Open Master Settings
                  </button>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '1.35rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: cardAltBg, border: `1px solid ${cardBorder}`, color: textPrimary, textTransform: 'uppercase' }}>
                    Select Any Division To Open Its Dedicated Dashboard
                  </span>
                  <h2 style={{ margin: '6px 0 0', fontSize: '1.25rem', fontWeight: 900, color: textPrimary }}>
                    All Business Vertical Dashboards &amp; Live Metrics
                  </h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
                  {verticalsSummary.map((v) => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setTab(v.tabKey)}
                        style={{
                          textAlign: 'left',
                          background: cardAltBg,
                          border: `1px solid ${cardBorder}`,
                          borderRadius: '14px',
                          padding: '1.15rem',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: darkTheme ? '#2E2E3C' : '#09090B', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon size={19} />
                          </div>
                          <ArrowRight size={16} color={textPrimary} />
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: textSecondary }}>{v.type}</div>
                          <div style={{ fontSize: '15px', fontWeight: 900, color: textPrimary }}>{v.name}</div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: textPrimary, marginTop: '4px' }}>{v.metric}</div>
                          <div style={{ fontSize: '11px', color: textSecondary }}>{v.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Essential Cross-Company Action Feed (Enquiries & Recent POS Bills) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1rem' }}>
                <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '1.15rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 900, color: textPrimary }}>
                      Incoming Enquiries ({inquiries.length + softwareInquiries.length})
                    </h3>
                    <button type="button" onClick={() => setTab('team')} style={{ background: 'none', border: 'none', fontSize: '11.5px', fontWeight: 800, color: textPrimary, cursor: 'pointer', textDecoration: 'underline' }}>
                      Open Desk →
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {inquiries.length === 0 ? (
                      <p style={{ margin: 0, fontSize: '12px', color: textSecondary }}>No pending enquiries.</p>
                    ) : (
                      inquiries.slice(0, 5).map((inq: any) => (
                        <div key={inq.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '10px', background: cardAltBg, border: `1px solid ${cardBorder}`, fontSize: '12px' }}>
                          <div>
                            <div style={{ fontWeight: 800, color: textPrimary }}>
                              {inq.customerName} ({inq.customerPhone})
                            </div>
                            <div style={{ fontSize: '11px', color: textSecondary }}>
                              {inq.serviceType?.toUpperCase()} • {inq.serviceName}
                            </div>
                          </div>
                          <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: cardBg, border: `1px solid ${cardBorder}`, color: textPrimary, textTransform: 'uppercase' }}>
                            {inq.status || 'new'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '1.15rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 900, color: textPrimary }}>
                      Recent Invoices ({bills.length}) &amp; Stock Alerts
                    </h3>
                    <button type="button" onClick={() => setTab('bills')} style={{ background: 'none', border: 'none', fontSize: '11.5px', fontWeight: 800, color: textPrimary, cursor: 'pointer', textDecoration: 'underline' }}>
                      Billing Ledger →
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {bills.slice(0, 4).map((b: any) => (
                      <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '10px', background: cardAltBg, border: `1px solid ${cardBorder}`, fontSize: '12px' }}>
                        <div>
                          <div style={{ fontWeight: 800, color: textPrimary }}>{b.billNumber} • {b.customerName}</div>
                          <div style={{ fontSize: '11px', color: textSecondary }}>{b.billType} • {b.paymentMethod}</div>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 900, color: darkTheme ? '#34D399' : '#047857' }}>
                          ₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                    {(overview?.lowStockProducts || []).slice(0, 2).map((p: any) => (
                      <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', borderRadius: '10px', background: darkTheme ? 'rgba(239, 68, 68, 0.16)' : '#FEF2F2', border: `1px solid ${darkTheme ? 'rgba(239, 68, 68, 0.35)' : '#FECACA'}`, fontSize: '11.5px', color: darkTheme ? '#FCA5A5' : '#991B1B' }}>
                        <strong>Low Stock: {p.name}</strong>
                        <span style={{ fontWeight: 800 }}>{p.stockQuantity} left</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'users' && (
            <AdminMasterUsersPanel
              users={usersList}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'master-entries' && (
            <AdminMasterEntriesPanel setMsg={setMsg} />
          )}

          {tab === 'settings' && (
            <AdminMasterSettingsPanel
              initialSettings={masterSettings}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'env-vault' && <AdminCredentialsVaultPanel setMsg={setMsg} />}

          {tab === 'other-companies' && (
            <AdminOtherCompaniesPanel
              companies={otherCompanies}
              onRefresh={loadAll}
              setMsg={setMsg}
              onMakeWebsite={(companyId) => {
                setSelectedWebsiteCompanyId(companyId);
                setTab('make-website');
              }}
            />
          )}

          {tab === 'make-website' && (
            <AdminMakeWebsitePanel
              companies={otherCompanies}
              initialCompanyId={selectedWebsiteCompanyId}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'team' && (
            <AdminStaffInquiriesPanel
              staffList={staffList}
              inquiries={inquiries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {isEventsTab && (
            <AdminEventsPanel
              eventCatalog={eventCatalog}
              eventBookings={eventBookings}
              productions={eventProductions}
              eventMedia={eventMedia}
              inquiries={inquiries}
              initialSubTab={activeEventSubTab}
              onSubTabChange={(sub) => setTab(`events-${sub}` as AdminTab)}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'appointments' && (
            <AdminAppointmentsSlotsPanel
              appointments={appointments}
              staffList={staffList}
              services={services}
              customers={customers}
              slotsConfig={slotsConfig}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'customers' && (
            <>
              <ModernDataList
                title="Customers CRM Directory & Complete History"
                subtitle="Searchable indexed customer database with full booking, token number & bill history"
                rows={customers}
                getRowId={(c) => c.id}
                searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''}`}
                headerRight={
                  <button type="button" onClick={() => setCustomerModalOpen(true)} className="rounded-xl bg-[#09090B] inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer">
                    <Plus size={14} /> Add Customer
                  </button>
                }
                columns={[
                  {
                    key: 'name',
                    label: 'Customer',
                    sortValue: (c) => c.name,
                    render: (c) => (
                      <div>
                        <p className="font-bold text-[#09090B]">{c.name}</p>
                        <p className="text-[11px] text-zinc-500">{c.email || 'No email'}</p>
                      </div>
                    ),
                  },
                  { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold text-[#09090B]">{c.phone}</span> },
                  { key: 'visits', label: 'Visits', align: 'center', sortValue: (c) => Number(c.totalVisits || 0), render: (c) => <span className="mono-num font-bold text-[#09090B]">{c.totalVisits || 0}</span> },
                  { key: 'spend', label: 'Total Spend', align: 'right', sortValue: (c) => Number(c.totalSpend || 0), render: (c) => <span className="mono-num font-extrabold text-emerald-700">₹{Number(c.totalSpend || 0).toLocaleString('en-IN')}</span> },
                  {
                    key: 'hist',
                    label: 'Record',
                    align: 'right',
                    render: (c) => (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await adminService.getCustomerHistory(c.id);
                          setCustomerHistoryModal(res.data || { customer: c, appointments: [], bills: [] });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                      >
                        <Eye size={12} /> Full History
                      </button>
                    ),
                  },
                ]}
              />

              <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title="Add Customer" subtitle="Register a new client into Kashi CRM">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await adminService.createCustomer(newCustomer);
                    setNewCustomer({ name: '', phone: '', email: '' });
                    setCustomerModalOpen(false);
                    setMsg('Customer created!');
                    loadAll();
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Full Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <input required placeholder="Phone Number" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <input type="email" placeholder="Email (Optional)" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Customer</button>
                </form>
              </ModernModal>

              <ModernModal
                open={Boolean(customerHistoryModal)}
                onClose={() => setCustomerHistoryModal(null)}
                title={`Customer Full History: ${customerHistoryModal?.customer?.name || ''}`}
                subtitle={`${customerHistoryModal?.customer?.phone || ''} • Visits: ${customerHistoryModal?.customer?.totalVisits || 0} • Spend: ₹${Number(customerHistoryModal?.customer?.totalSpend || 0).toLocaleString('en-IN')}`}
                maxWidth="max-w-2xl"
              >
                {customerHistoryModal && (
                  <div className="space-y-4 text-xs">
                    <div>
                      <h4 className="font-extrabold text-[#09090B] mb-2 m-0">Appointments &amp; Booking Token Numbers ({customerHistoryModal.appointments?.length || 0})</h4>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {(customerHistoryModal.appointments || []).map((ap: any) => (
                          <div key={ap.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-2.5">
                            <div>
                              <span className="mono-num rounded bg-[#09090B] px-2 py-0.5 text-[10px] font-bold text-white mr-2">{ap.tokenDisplay || ap.appointmentNumber}</span>
                              <strong>{ap.date} • {ap.scheduledStartTime}</strong>
                              <span className="ml-2 text-zinc-500">Staff: {ap.staff?.name || 'Unassigned'}</span>
                            </div>
                            <span className="font-bold uppercase">{ap.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-[#09090B] mb-2 m-0">Invoices &amp; Purchases ({customerHistoryModal.bills?.length || 0})</h4>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {(customerHistoryModal.bills || []).map((b: any) => (
                          <div key={b.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-2.5">
                            <span><strong>{b.billNumber}</strong> • {b.billType} ({b.paymentMethod})</span>
                            <span className="mono-num font-bold text-emerald-700">₹{Number(b.paidAmount).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </ModernModal>
            </>
          )}

          {tab === 'services' && (
            <AdminServicesOffersPanel
              services={services}
              offers={offers}
              coupons={coupons}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'products' && (
            <>
              <AdminProductsPosPanel
                products={products}
                customers={customers}
                onRefresh={loadAll}
                setMsg={setMsg}
              />
              <AdminStaffProductAssignPanel
                products={products}
                staffList={staffList}
                assignedProducts={assignedProducts}
                onRefresh={loadAll}
                setMsg={setMsg}
              />
            </>
          )}

          {tab === 'bills' && (
            <ModernDataList
              title="POS Invoices & Billing Ledger"
              subtitle="Service & retail product bills with instant filter"
              rows={bills}
              getRowId={(b) => b.id}
              searchKeys={(b) => `${b.billNumber} ${b.customerName} ${b.billType} ${b.paymentMethod}`}
              filterOptions={[
                { value: 'SERVICE', label: 'Salon Service' },
                { value: 'PRODUCT', label: 'Retail Product' },
              ]}
              getFilterValue={(b) => b.billType || 'SERVICE'}
              columns={[
                { key: 'no', label: 'Invoice #', render: (b) => <span className="mono-num font-extrabold text-[#09090B]">{b.billNumber}</span> },
                { key: 'cust', label: 'Customer', render: (b) => <span className="font-bold text-[#09090B]">{b.customerName}</span> },
                { key: 'meta', label: 'Type & Mode', render: (b) => <span className="text-[11px] text-zinc-500">{b.billType} • {b.paymentMethod} • {b.paymentStatus}</span> },
                {
                  key: 'amt',
                  label: 'Paid / Balance',
                  align: 'right',
                  sortValue: (b) => Number(b.paidAmount || 0),
                  render: (b) => (
                    <div className="text-right">
                      <span className="mono-num font-extrabold text-emerald-700">₹{Number(b.paidAmount).toLocaleString('en-IN')}</span>
                      {Number(b.balanceAmount) > 0 && <div className="text-[10.5px] font-bold text-rose-600">Bal ₹{Number(b.balanceAmount)}</div>}
                    </div>
                  ),
                },
              ]}
            />
          )}

          {tab === 'students' && (
            <AdminAcademyFullPanel
              students={students}
              plans={parlourPlans}
              courses={courses}
              products={products}
              certificates={certificates}
              studentAttendances={studentAttendances}
              studentLeaves={studentLeaves}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'parlour-hr' && (
            <AdminParlourHrPanel
              staffList={staffList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'events-hr' && (
            <AdminVerticalHrPanel
              vertical="EVENTS"
              verticalLabel="Jay Gurudev Events"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'plotting' && (
            <AdminPlottingPanel
              colonies={colonies}
              plotBookings={plotBookings}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'plotting-hr' && (
            <AdminVerticalHrPanel
              vertical="PLOTTING"
              verticalLabel="Plotting & Lands"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'rent' && (
            <AdminRentMeterPanel
              floors={floors}
              leases={leases}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'rent-hr' && (
            <AdminVerticalHrPanel
              vertical="RENT"
              verticalLabel="Office Rent & Bijli"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {isSoftwareOpsTab && (
            <AdminSoftwareCoursesPanel
              projects={projects}
              softwareServices={softwareServices}
              softwareInquiries={softwareInquiries}
              courses={courses}
              initialSubTab={activeSoftwareSubTab}
              onSubTabChange={(sub) =>
                setTab(sub === 'services' ? 'software-services' : sub === 'courses' ? 'software-courses' : 'software-projects')
              }
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {isSoftwareHrTab && (
            <AdminVerticalHrPanel
              vertical="SOFTWARE"
              verticalLabel="RB Software & Tech"
              initialSubTab={activeSoftwareHrSubTab}
              onSubTabChange={(sub) =>
                setTab(
                  sub === 'attendance'
                    ? 'software-attendance'
                    : sub === 'leaves'
                      ? 'software-leaves'
                      : sub === 'salaries'
                        ? 'software-salary'
                        : 'software-team',
                )
              }
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {(tab === 'electronics' || tab === 'electronics-products' || tab === 'electronics-orders' || tab === 'electronics-repairs' || tab === 'electronics-solar' || tab === 'electronics-suppliers') && (
            <AdminElectronicsPanel
              setMsg={setMsg}
              initialSubTab={
                tab === 'electronics-orders'
                  ? 'orders'
                  : tab === 'electronics-repairs'
                    ? 'repairs'
                    : tab === 'electronics-solar'
                      ? 'solar'
                      : tab === 'electronics-suppliers'
                        ? 'suppliers'
                        : 'products'
              }
            />
          )}
          {tab === 'electronics-hr' && (
            <AdminVerticalHrPanel
              vertical="ELECTRONICS"
              verticalLabel="Electronics & Solar Technicians"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {(tab === 'construction' || tab === 'construction-projects' || tab === 'construction-rates' || tab === 'construction-visits' || tab === 'construction-contractors') && (
            <AdminConstructionPanel
              setMsg={setMsg}
              initialSubTab={
                tab === 'construction-rates'
                  ? 'rates'
                  : tab === 'construction-visits'
                    ? 'visits'
                    : tab === 'construction-contractors'
                      ? 'contractors'
                      : 'projects'
              }
            />
          )}
          {tab === 'construction-hr' && (
            <AdminVerticalHrPanel
              vertical="CONSTRUCTION"
              verticalLabel="Building Construction Team"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {(tab === 'videography' || tab === 'videography-bookings' || tab === 'videography-packages' || tab === 'videography-equipment') && (
            <AdminVideographyPanel
              setMsg={setMsg}
              initialSubTab={
                tab === 'videography-packages'
                  ? 'packages'
                  : tab === 'videography-equipment'
                    ? 'equipment'
                    : 'bookings'
              }
            />
          )}
          {tab === 'videography-hr' && (
            <AdminVerticalHrPanel
              vertical="VIDEOGRAPHY"
              verticalLabel="Camera & Drone Crew"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {(tab === 'car-booking' || tab === 'car-booking-bookings' || tab === 'car-booking-vehicles' || tab === 'car-booking-categories') && (
            <AdminCarBookingPanel
              setMsg={setMsg}
              initialSubTab={
                tab === 'car-booking-vehicles'
                  ? 'vehicles'
                  : tab === 'car-booking-categories'
                    ? 'categories'
                    : 'bookings'
              }
            />
          )}
          {tab === 'car-booking-hr' && (
            <AdminVerticalHrPanel
              vertical="CAR_BOOKING"
              verticalLabel="Fleet Drivers & Operations"
              staffList={staffList}
              usersList={usersList}
              attendance={staffAttendance}
              leaves={leaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {tab === 'accounts-pnl' && <AdminAccountsPnlPanel setMsg={setMsg} />}
        </div>
      </div>

      <MobileBottomNav
        items={[
          { id: 'overview', label: 'Master', icon: LayoutDashboard, active: tab === 'overview', onClick: () => setTab('overview') },
          { id: 'events', label: 'Events', icon: Crown, active: isEventsTab, onClick: () => setTab('events-plans') },
          { id: 'appointments', label: 'Parlour', icon: Scissors, active: tab === 'appointments', onClick: () => setTab('appointments') },
          { id: 'students', label: 'Academy', icon: GraduationCap, active: tab === 'students', onClick: () => setTab('students') },
          { id: 'more', label: 'Menu', icon: Menu, active: drawerOpen, onClick: () => setDrawerOpen(true) },
        ]}
      />
    </div>
  );
}
