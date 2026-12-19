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
  Layers,
  BriefcaseBusiness,
  Clock,
  Eye,
  Building,
  Globe,
  IndianRupee,
  BookOpen,
  Tag,
  Zap,
  HardHat,
  Camera,
  Car,
  TrendingUp,
  ExternalLink,
  Edit3,
  Trash2,
  PhoneCall,
  Search,
  RefreshCw,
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
import { AdminPlottingPanel, type PlottingSubTab } from '@/components/admin/AdminPlottingPanel';
import { AdminRentMeterPanel, type RentSubTab } from '@/components/admin/AdminRentMeterPanel';
import { AdminSoftwareCoursesPanel, type SoftwareSubTab } from '@/components/admin/AdminSoftwareCoursesPanel';
import { AdminVerticalHrPanel, type VerticalHrSubTab } from '@/components/admin/AdminVerticalHrPanel';
import {
  AdminMasterUsersPanel,
  AdminMasterSettingsPanel,
} from '@/components/admin/AdminMasterSuitePanel';
import { AdminMasterOverviewPanel } from '@/components/admin/AdminMasterOverviewPanel';
import { AdminVerticalDashboardPanel, type VerticalDashboardKey } from '@/components/admin/AdminVerticalDashboardPanel';
import { AdminLeaveManagementPanel } from '@/components/admin/AdminLeaveManagementPanel';
import { AdminCredentialsVaultPanel } from '@/components/admin/AdminCredentialsVaultPanel';
import { AdminOtherCompaniesPanel } from '@/components/admin/AdminOtherCompaniesPanel';
import { AdminMakeWebsitePanel } from '@/components/admin/AdminMakeWebsitePanel';
import { AdminMasterEntriesPanel, type AdminMasterEntryType } from '@/components/admin/AdminMasterEntriesPanel';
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
  | 'master-branches'
  | 'master-departments'
  | 'master-designations'
  | 'master-skills'
  | 'master-roles'
  | 'master-holidays'
  | 'leave-records'
  | 'settings'
  | 'env-vault'
  | 'other-dashboard'
  | 'other-companies'
  | 'make-website'
  | 'other-hr'
  | 'team'
  | 'events-dashboard'
  | 'events-plans'
  | 'events-services'
  | 'events-offers'
  | 'events-servers'
  | 'events-customers'
  | 'events-inquiries'
  | 'events-history'
  | 'events-gallery'
  | 'events-videos'
  | 'events-hr'
  | 'parlour-dashboard'
  | 'appointments'
  | 'customers'
  | 'services'
  | 'products'
  | 'bills'
  | 'inquiries'
  | 'students'
  | 'parlour-hr'
  | 'parlour-users'
  | 'parlour-courses'
  | 'parlour-attendance'
  | 'parlour-leaves'
  | 'parlour-payroll'
  | 'parlour-org'
  | 'parlour-subservices'
  | 'parlour-offers'
  | 'parlour-coupons'
  | 'parlour-notifications'
  | 'plotting-dashboard'
  | 'plotting'
  | 'plotting-available'
  | 'plotting-sales'
  | 'plotting-commissions'
  | 'plotting-hr'
  | 'rent-dashboard'
  | 'rent'
  | 'rent-owners'
  | 'rent-leases'
  | 'rent-bijli'
  | 'rent-payments'
  | 'rent-hr'
  | 'software-dashboard'
  | 'software'
  | 'software-projects'
  | 'software-services'
  | 'software-team'
  | 'software-attendance'
  | 'software-salary'
  | 'software-courses'
  | 'electronics-dashboard'
  | 'electronics'
  | 'electronics-products'
  | 'electronics-orders'
  | 'electronics-repairs'
  | 'electronics-solar'
  | 'electronics-suppliers'
  | 'electronics-hr'
  | 'construction-dashboard'
  | 'construction'
  | 'construction-projects'
  | 'construction-rates'
  | 'construction-visits'
  | 'construction-contractors'
  | 'construction-hr'
  | 'videography-dashboard'
  | 'videography'
  | 'videography-bookings'
  | 'videography-packages'
  | 'videography-equipment'
  | 'videography-hr'
  | 'car-booking-dashboard'
  | 'car-booking'
  | 'car-booking-bookings'
  | 'car-booking-availability'
  | 'car-booking-vehicles'
  | 'car-booking-customers'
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
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    parlour: true,
    events: false,
    plotting: false,
    rent: false,
    software: false,
    electronics: false,
    construction: false,
    videography: false,
    carbooking: false,
    other: false,
  });

  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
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
  const [subServices, setSubServices] = useState<any[]>([]);
  const [assignedProducts, setAssignedProducts] = useState<any[]>([]);
  const [slotsConfig, setSlotsConfig] = useState<any>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [studentAttendances, setStudentAttendances] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [salaries, setSalaries] = useState<any[]>([]);
  const [businessVerticals, setBusinessVerticals] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [otherCompanies, setOtherCompanies] = useState<any[]>([]);
  const [selectedWebsiteCompanyId, setSelectedWebsiteCompanyId] = useState<string | undefined>(undefined);
  const [msg, setMsg] = useState('');
  const masterEntryTypeByTab: Partial<Record<AdminTab, AdminMasterEntryType>> = {
    'master-branches': 'branches',
    'master-departments': 'departments',
    'master-designations': 'designations',
    'master-skills': 'skills',
    'master-roles': 'roles',
    'master-holidays': 'holidays',
  };
  const masterEntryType = masterEntryTypeByTab[tab];
  const masterEntryTitle = masterEntryType
    ? {
        branches: 'Branches',
        departments: 'Departments',
        designations: 'Designations',
        skills: 'Skills',
        roles: 'Roles & Permissions',
        holidays: 'Holidays',
      }[masterEntryType]
    : '';

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '', dateOfBirth: '' });
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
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

  function navigateAdminTab(nextTab: string) {
    const next = nextTab as AdminTab;
    if (next === tab) return;
    window.history.pushState(
      { ...(window.history.state || {}), adminDashboard: true, adminTab: next },
      '',
      window.location.href,
    );
    setTab(next);
  }

  useEffect(() => {
    if (!ready || !user || !isAdminSession) return;
    window.history.replaceState(
      { ...(window.history.state || {}), adminDashboard: true, adminTab: tab },
      '',
      window.location.href,
    );
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state?.adminDashboard && typeof state.adminTab === 'string') {
        setTab(state.adminTab as AdminTab);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [ready, user, isAdminSession]);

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
        adminService.getSubServices(),
        adminService.getPayments(),
        verticalsService.getBusinessVerticals(),
        adminService.getNotifications(),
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

      if (results[32].status === 'rejected') {
        const reason = results[32].reason;
        setMsg(`Salary ledger could not load: ${reason instanceof Error ? reason.message : String(reason)}`);
      }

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
      setSubServices(Array.isArray(val(35)) ? val(35) : []);
      setPayments(Array.isArray(val(36)) ? val(36) : []);
      setBusinessVerticals(Array.isArray(val(37)) ? val(37) : []);
      setNotifications(Array.isArray(val(38)) ? val(38) : []);
    } catch {
      // handled gracefully
    }
  }

  const sidebarSections = [
    {
      id: 'parlour',
      title: 'Golden Beauty Parlour',
      items: [
        { key: 'parlour-dashboard' as AdminTab, label: 'Parlour Dashboard', icon: LayoutDashboard },
        { key: 'appointments' as AdminTab, label: 'Appointments', icon: Calendar },
        { key: 'customers' as AdminTab, label: 'Customers CRM', icon: Users },
        { key: 'services' as AdminTab, label: 'Services', icon: Sparkles },
        { key: 'parlour-subservices' as AdminTab, label: 'Sub-Services', icon: Layers },
        { key: 'parlour-offers' as AdminTab, label: 'Offers', icon: Crown },
        { key: 'parlour-coupons' as AdminTab, label: 'Coupons', icon: Tag },
        { key: 'products' as AdminTab, label: 'Products & POS', icon: ShoppingBag },
        { key: 'bills' as AdminTab, label: 'Bills & Payment History', icon: Receipt },
        { key: 'inquiries' as AdminTab, label: 'Inquiries & Leads', icon: MessageSquare },
        { key: 'students' as AdminTab, label: 'Academy Students', icon: GraduationCap },
        { key: 'parlour-courses' as AdminTab, label: 'Courses & Plans', icon: BookOpen },
        { key: 'parlour-hr' as AdminTab, label: 'Staff & Employees', icon: Users },
        { key: 'parlour-users' as AdminTab, label: 'Users & Logins', icon: UserCog },
        { key: 'parlour-attendance' as AdminTab, label: 'Attendance', icon: Clock },
        { key: 'parlour-leaves' as AdminTab, label: 'Leave Records', icon: Calendar },
        { key: 'parlour-payroll' as AdminTab, label: 'Salary & Payroll', icon: IndianRupee },
        { key: 'parlour-org' as AdminTab, label: 'Branches, Roles & Holidays', icon: Building },
        { key: 'parlour-notifications' as AdminTab, label: 'Notifications & Birthdays', icon: Bell },
      ],
    },
    {
      id: 'events',
      title: 'Jay Gurudev Events',
      items: [
        { key: 'events-dashboard' as AdminTab, label: 'Events Dashboard', icon: LayoutDashboard },
        { key: 'events-plans' as AdminTab, label: 'Plans & Combos', icon: Crown },
        { key: 'events-services' as AdminTab, label: 'Stage Services', icon: Sparkles },
        { key: 'events-offers' as AdminTab, label: 'Offers & Discounts', icon: Tag },
        { key: 'events-servers' as AdminTab, label: 'Servers & Crew', icon: Server },
        { key: 'events-customers' as AdminTab, label: 'Bookings & P&L', icon: Calendar },
        { key: 'events-inquiries' as AdminTab, label: 'Inquiries', icon: MessageSquare },
        { key: 'events-history' as AdminTab, label: 'History', icon: History },
        { key: 'events-gallery' as AdminTab, label: 'Gallery', icon: ImageIcon },
        { key: 'events-videos' as AdminTab, label: 'Videos', icon: Youtube },
        { key: 'events-hr' as AdminTab, label: 'Team, Users & HR', icon: Users },
      ],
    },
    {
      id: 'plotting',
      title: 'Plotting & Lands',
      items: [
        { key: 'plotting-dashboard' as AdminTab, label: 'Plotting Dashboard', icon: LayoutDashboard },
        { key: 'plotting' as AdminTab, label: 'Colonies & Plots', icon: MapPin },
        { key: 'plotting-available' as AdminTab, label: 'Available Plots', icon: Compass },
        { key: 'plotting-sales' as AdminTab, label: 'Buyers & EMI Sales', icon: Receipt },
        { key: 'plotting-commissions' as AdminTab, label: 'Agents & Commission', icon: TrendingUp },
        { key: 'plotting-hr' as AdminTab, label: 'Team, Users & HR', icon: Users },
      ],
    },
    {
      id: 'rent',
      title: 'Office Rent & Bijli',
      items: [
        { key: 'rent-dashboard' as AdminTab, label: 'Rent Dashboard', icon: LayoutDashboard },
        { key: 'rent' as AdminTab, label: 'Floors & Units', icon: Building2 },
        { key: 'rent-owners' as AdminTab, label: 'Owners Directory', icon: ShieldCheck },
        { key: 'rent-leases' as AdminTab, label: 'Customers & Leases', icon: Users },
        { key: 'rent-bijli' as AdminTab, label: 'Bijli Meter History', icon: Zap },
        { key: 'rent-payments' as AdminTab, label: 'Payment History Ever', icon: History },
        { key: 'rent-hr' as AdminTab, label: 'Team, Users & HR', icon: UserCog },
      ],
    },
    {
      id: 'software',
      title: 'RB Software & Tech',
      items: [
        { key: 'software-dashboard' as AdminTab, label: 'Software Dashboard', icon: LayoutDashboard },
        { key: 'software-projects' as AdminTab, label: 'Projects', icon: Code2 },
        { key: 'software-services' as AdminTab, label: 'Software Services', icon: Server },
        { key: 'software-courses' as AdminTab, label: 'Courses & Leads', icon: GraduationCap },
        { key: 'software-team' as AdminTab, label: 'Employees & Users', icon: Users },
        { key: 'software-attendance' as AdminTab, label: 'Attendance & Leaves', icon: Clock },
        { key: 'software-salary' as AdminTab, label: 'Payroll & Org Setup', icon: IndianRupee },
      ],
    },
    {
      id: 'electronics',
      title: 'Electronics & Appliances',
      items: [
        { key: 'electronics-dashboard' as AdminTab, label: 'Store Dashboard', icon: LayoutDashboard },
        { key: 'electronics-products' as AdminTab, label: 'All Products & Catalog', icon: ShoppingBag },
        { key: 'electronics-orders' as AdminTab, label: 'Customer Orders', icon: Receipt },
        { key: 'electronics-repairs' as AdminTab, label: 'Repairs & Tickets', icon: Zap },
        { key: 'electronics-solar' as AdminTab, label: 'Solar Projects', icon: Sun },
        { key: 'electronics-suppliers' as AdminTab, label: 'Suppliers & Stock', icon: Server },
        { key: 'electronics-hr' as AdminTab, label: 'Team, Users & HR', icon: Users },
      ],
    },
    {
      id: 'construction',
      title: 'Building Construction',
      items: [
        { key: 'construction-dashboard' as AdminTab, label: 'Construction Dashboard', icon: LayoutDashboard },
        { key: 'construction-projects' as AdminTab, label: 'Projects', icon: HardHat },
        { key: 'construction-rates' as AdminTab, label: 'Material Rates', icon: IndianRupee },
        { key: 'construction-visits' as AdminTab, label: 'Site Visits', icon: MapPin },
        { key: 'construction-contractors' as AdminTab, label: 'Contractors', icon: Users },
        { key: 'construction-hr' as AdminTab, label: 'Team, Users & HR', icon: Clock },
      ],
    },
    {
      id: 'videography',
      title: 'Photo & Videography',
      items: [
        { key: 'videography-dashboard' as AdminTab, label: 'Videography Dashboard', icon: LayoutDashboard },
        { key: 'videography-bookings' as AdminTab, label: 'Bookings', icon: Camera },
        { key: 'videography-packages' as AdminTab, label: 'Packages', icon: Crown },
        { key: 'videography-equipment' as AdminTab, label: 'Equipment', icon: Server },
        { key: 'videography-hr' as AdminTab, label: 'Team, Users & HR', icon: Users },
      ],
    },
    {
      id: 'carbooking',
      title: 'Car Booking & Fleet',
      items: [
        { key: 'car-booking-dashboard' as AdminTab, label: 'Fleet Dashboard', icon: LayoutDashboard },
        { key: 'car-booking-availability' as AdminTab, label: 'Date Availability & No.', icon: Calendar },
        { key: 'car-booking-bookings' as AdminTab, label: 'Bookings & Commission', icon: Car },
        { key: 'car-booking-vehicles' as AdminTab, label: 'Vehicles & Plates', icon: Server },
        { key: 'car-booking-customers' as AdminTab, label: 'Fleet Customers', icon: Users },
        { key: 'car-booking-categories' as AdminTab, label: 'Categories', icon: Folder },
        { key: 'car-booking-hr' as AdminTab, label: 'Drivers, Users & HR', icon: UserCog },
      ],
    },
    {
      id: 'other',
      title: 'Other Companies',
      items: [
        { key: 'other-dashboard' as AdminTab, label: 'Companies Dashboard', icon: LayoutDashboard },
        { key: 'other-companies' as AdminTab, label: 'Partner Companies', icon: Building },
        { key: 'other-hr' as AdminTab, label: 'Team, Users & HR', icon: Users },
      ],
    },
    {
      id: 'website-manage',
      title: 'Website Manage',
      items: [
        { key: 'settings' as AdminTab, label: 'Logo, Contact & WhatsApp', icon: Settings },
        { key: 'env-vault' as AdminTab, label: 'Credentials & Cloud Keys', icon: Key },
        { key: 'master-branches' as AdminTab, label: 'Company Branches', icon: Building2 },
        { key: 'make-website' as AdminTab, label: 'Website Builder', icon: Globe },
      ],
    },
  ];

  const activeSectionId = tab.startsWith('events-')
    ? 'events'
    : ['appointments', 'customers', 'services', 'products', 'bills', 'inquiries', 'students', 'parlour-hr'].includes(tab) ||
        tab.startsWith('parlour-')
      ? 'parlour'
      : tab.startsWith('software-') || tab === 'software'
        ? 'software'
        : tab.startsWith('plotting')
          ? 'plotting'
          : tab.startsWith('rent')
            ? 'rent'
            : tab.startsWith('electronics')
              ? 'electronics'
              : tab.startsWith('construction')
                ? 'construction'
                : tab.startsWith('videography')
                  ? 'videography'
                  : tab.startsWith('car-booking')
                    ? 'carbooking'
                    : ['other-dashboard', 'other-companies', 'other-hr'].includes(tab)
                      ? 'other'
                      : ['settings', 'env-vault', 'master-branches', 'make-website'].includes(tab)
                        ? 'website-manage'
                        : 'parlour';
  useEffect(() => {
    setOpenSections((current) =>
      current[activeSectionId] ? current : { ...current, [activeSectionId]: true },
    );
  }, [activeSectionId]);

  const dashboardVerticalMap: Partial<Record<AdminTab, VerticalDashboardKey>> = {
    'parlour-dashboard': 'parlour',
    'events-dashboard': 'events',
    'plotting-dashboard': 'plotting',
    'rent-dashboard': 'rent',
    'software-dashboard': 'software',
    'electronics-dashboard': 'electronics',
    'construction-dashboard': 'construction',
    'videography-dashboard': 'videography',
    'car-booking-dashboard': 'carbooking',
    'other-dashboard': 'other',
  };
  const activeDashboardVertical = dashboardVerticalMap[tab];
  const activeFolderSection = tab === 'overview' ? null : sidebarSections.find((s) => s.id === activeSectionId) || null;

  const sidebarBg = darkTheme
    ? '#0B1120'
    : 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)';
  const sidebarText = '#F1F5F9';
  const sidebarMuted = '#94A3B8';
  const sidebarBorder = 'rgba(255, 255, 255, 0.1)';
  const shellBg = darkTheme ? '#0F172A' : '#F4F7FB';
  const headerBg = darkTheme ? '#162033' : '#FFFFFF';
  const headerBorder = darkTheme ? '#334155' : '#E2E8F0';
  const cardBg = darkTheme ? '#1E293B' : '#FFFFFF';
  const cardAltBg = darkTheme ? '#263348' : '#F8FAFC';
  const cardBorder = darkTheme ? '#334155' : '#E2E8F0';
  const textPrimary = darkTheme ? '#F1F5F9' : '#1E293B';
  const textSecondary = darkTheme ? '#94A3B8' : '#64748B';
  const accentBtnBg = darkTheme ? '#6366F1' : '#4F46E5';
  const accentBtnText = '#FFFFFF';

  const isEventsTab = tab.startsWith('events-') && tab !== 'events-hr' && tab !== 'events-dashboard';
  const isParlourTab =
    ['appointments', 'customers', 'services', 'products', 'bills', 'inquiries', 'students', 'parlour-hr'].includes(tab) ||
    tab.startsWith('parlour-');
  const isSoftwareOpsTab = ['software', 'software-projects', 'software-services', 'software-courses'].includes(tab);
  const isSoftwareHrTab = ['software-team', 'software-attendance', 'software-salary'].includes(tab);

  const activeEventSubTab: EventsSubTab = isEventsTab ? (tab.replace('events-', '') as EventsSubTab) : 'plans';
  const activeSoftwareSubTab: SoftwareSubTab =
    tab === 'software-services' ? 'services' : tab === 'software-courses' ? 'courses' : 'projects';
  const activeSoftwareHrSubTab: VerticalHrSubTab =
    tab === 'software-attendance' ? 'attendance' : tab === 'software-salary' ? 'salaries' : 'team';

  const verticalName = (codes: string[], fallback: string) =>
    businessVerticals.find((vertical) => codes.includes(String(vertical.code).toUpperCase()))?.name || fallback;
  const verticalsSummary = [
    {
      verticalKey: 'EVENT',
      tabKey: 'events-dashboard' as AdminTab,
      name: verticalName(['EVENT'], 'Jay Gurudev Events'),
      type: 'Bridal, Stage, Servers & Crew',
      icon: PartyPopper,
      metric: `${eventBookings.length} Confirmed • ${eventMedia.length} Media Items`,
      sub: `${eventCatalog.length} Bridal/Stage Plans & Services`,
    },
    {
      verticalKey: 'PARLOUR',
      tabKey: 'parlour-dashboard' as AdminTab,
      name: verticalName(['BEAUTY', 'PARLOUR'], 'Golden Beauty Parlour'),
      type: 'Salon, POS, Offers, Academy & HR',
      icon: Scissors,
      metric: `${appointments.length} Bookings • ${services.length} Services • ${offers.length} Offers`,
      sub: `${customers.length} Clients • ${products.length} SKUs • ${students.length} Students`,
    },
    {
      verticalKey: 'PLOTTING',
      tabKey: 'plotting-dashboard' as AdminTab,
      name: verticalName(['PLOTTING'], 'Plotting & Lands'),
      type: 'Residential Townships',
      icon: Compass,
      metric: `${colonies.length} Approved Colony • ${plotBookings.length} Bookings`,
      sub: `${colonies[0]?.availablePlots ?? 0} Available Plots`,
    },
    {
      verticalKey: 'RENT',
      tabKey: 'rent-dashboard' as AdminTab,
      name: verticalName(['RENT'], 'Office Rent & Bijli'),
      type: 'Commercial Leasing',
      icon: Key,
      metric: `${floors.length} Floors • ${leases.length} Active Leases`,
      sub: 'Monthly Sub-Meter Electricity',
    },
    {
      verticalKey: 'SOFTWARE',
      tabKey: 'software-dashboard' as AdminTab,
      name: verticalName(['SOFTWARE'], 'RB Software & Training'),
      type: 'SaaS & Computer Courses',
      icon: Code2,
      metric: `${projects.length} Builds • ${courses.length} Courses`,
      sub: `${softwareInquiries.length} Software Inquiries`,
    },
    {
      verticalKey: 'DYNAMIC',
      tabKey: 'other-dashboard' as AdminTab,
      name: 'Other Companies',
      type: 'Partner Services & Websites',
      icon: Building,
      metric: `${otherCompanies.length} Published Companies`,
      sub: 'Auto-synced to Homepage Services',
    },
    {
      verticalKey: 'ELECTRONICS',
      tabKey: 'electronics-dashboard' as AdminTab,
      name: 'Electronics, Electrical & Solar',
      type: 'POS, E-Commerce, Repairs & Solar',
      icon: Zap,
      metric: 'SKUs, Repair Job Cards & PM Subsidy',
      sub: 'Indexed store & GST invoicing',
    },
    {
      verticalKey: 'CONSTRUCTION',
      tabKey: 'construction-dashboard' as AdminTab,
      name: 'Building Construction Consultancy',
      type: '2D/3D Plans, BOQ, Rates & Site Visits',
      icon: HardHat,
      metric: 'Stages, Material Rates & Contractors',
      sub: 'Built-up estimator & NOC checklist',
    },
    {
      verticalKey: 'VIDEOGRAPHY',
      tabKey: 'videography-dashboard' as AdminTab,
      name: 'Photography & 4K Videography',
      type: 'Wedding Cinema, Drone & Camera Gear',
      icon: Camera,
      metric: 'Multi-Function & Album Delivery',
      sub: 'Conflict calendar & crew P&L',
    },
    {
      verticalKey: 'CAR_BOOKING',
      tabKey: 'car-booking-dashboard' as AdminTab,
      name: 'Car Booking & Baraat Fleet',
      type: 'Dulha Luxury, SUVs & Loading Pickups',
      icon: Car,
      metric: 'Multi-Vehicle Convoys & Dispatch',
      sub: 'Conflict checker & driver ledger',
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
      className={`kashi-admin-shell flex min-h-screen lg:h-screen lg:overflow-hidden transition-colors ${darkTheme ? 'kashi-admin-dark' : ''}`}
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
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#F8FAFC' }}>{masterSettings?.brandName || 'Kashi Service'}</div>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 600, letterSpacing: '0.04em' }}>OWNER ADMIN PANEL</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '8px', padding: '5px', color: '#F1F5F9', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 4px 8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={13} color="#94A3B8" style={{ position: 'absolute', left: '9px', top: '8px', pointerEvents: 'none' }} />
              <input
                value={sidebarFilter}
                onChange={(e) => setSidebarFilter(e.target.value)}
                placeholder="Quick find..."
                style={{
                  width: '100%',
                  padding: '6px 24px 6px 28px',
                  borderRadius: '8px',
                  border: `1px solid ${sidebarBorder}`,
                  background: 'rgba(255,255,255,0.06)',
                  color: '#F8FAFC',
                  fontSize: '11.5px',
                  outline: 'none',
                }}
              />
              {sidebarFilter && (
                <button
                  type="button"
                  onClick={() => setSidebarFilter('')}
                  style={{ position: 'absolute', right: '6px', top: '6px', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const anyClosed = sidebarSections.some((s) => !openSections[s.id]);
                const next: Record<string, boolean> = {};
                sidebarSections.forEach((s) => {
                  next[s.id] = anyClosed ? true : s.id === activeSectionId;
                });
                setOpenSections(next);
              }}
              title="Toggle All Folders"
              style={{ padding: '6px 9px', borderRadius: '8px', border: `1px solid ${sidebarBorder}`, background: 'rgba(255,255,255,0.05)', color: sidebarMuted, fontSize: '10.5px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {sidebarSections.some((s) => !openSections[s.id]) ? 'All +' : 'Min -'}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <button
            type="button"
            onClick={() => {
              navigateAdminTab('overview');
              setDrawerOpen(false);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '9px 11px',
              borderRadius: '10px',
              border: tab === 'overview' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              background: tab === 'overview' ? '#4F46E5' : 'rgba(255,255,255,0.07)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <LayoutDashboard size={15} />
            <span>All Businesses Hub</span>
          </button>

          {sidebarSections
            .map((sec) => {
              const q = sidebarFilter.trim().toLowerCase();
              const filteredItems = q
                ? sec.items.filter((it) => it.label.toLowerCase().includes(q) || sec.title.toLowerCase().includes(q))
                : sec.items;
              return { ...sec, items: filteredItems, forceOpen: Boolean(q && filteredItems.length > 0) };
            })
            .filter((sec) => sec.items.length > 0)
            .map((sec) => {
              const hasActiveChild = sec.items.some((i) => i.key === tab);
              const isOpen = sec.forceOpen || Boolean(openSections[sec.id]);
              return (
                <div key={sec.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!hasActiveChild && !isOpen && sec.items[0]) {
                        setOpenSections((prev) => ({ ...prev, [sec.id]: true }));
                        navigateAdminTab(sec.items[0].key);
                        setDrawerOpen(false);
                      } else {
                        setOpenSections((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }));
                      }
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 11px',
                      borderRadius: '10px',
                      border: `1px solid ${hasActiveChild ? 'rgba(99, 102, 241, 0.45)' : 'rgba(255,255,255,0.06)'}`,
                      background: hasActiveChild ? 'rgba(79, 70, 229, 0.18)' : 'rgba(255,255,255,0.07)',
                      color: '#F8FAFC',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <Folder size={14} color="#818CF8" /> {sec.title}
                    </span>
                    {isOpen ? <ChevronDown size={15} color="#94A3B8" /> : <ChevronRight size={15} color="#94A3B8" />}
                  </button>
                  {isOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '5px 0 5px 8px' }}>
                      {sec.items.map((item) => {
                        const Icon = item.icon;
                        const active = tab === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              navigateAdminTab(item.key);
                              setOpenSections((prev) => ({ ...prev, [sec.id]: true }));
                              setDrawerOpen(false);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '9px',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              border: 'none',
                              background: active ? '#4F46E5' : 'transparent',
                              color: active ? '#FFFFFF' : '#CBD5E1',
                              fontSize: '12.5px',
                              fontWeight: active ? 600 : 500,
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <Icon size={15} />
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

        <div className="shrink-0 mt-2 space-y-2 pb-10 lg:pb-11" style={{ borderTop: `1px solid ${sidebarBorder}`, paddingTop: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '4px' }}>
            {[
              { key: 'accounts-pnl' as AdminTab, label: 'P&L', icon: TrendingUp },
              { key: 'settings' as AdminTab, label: 'Settings', icon: Settings },
              { key: 'env-vault' as AdminTab, label: 'Keys', icon: Key },
            ].map((util) => {
              const Icon = util.icon;
              const active = tab === util.key;
              return (
                <button
                  key={util.key}
                  type="button"
                  onClick={() => {
                    navigateAdminTab(util.key);
                    setDrawerOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '6px 4px',
                    borderRadius: '7px',
                    border: 'none',
                    background: active ? '#4F46E5' : 'rgba(255,255,255,0.06)',
                    color: active ? '#FFFFFF' : '#CBD5E1',
                    fontSize: '10.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={12} />
                  <span>{util.label}</span>
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#F1F5F9' }}>{user?.name || 'Owner Admin'}</div>
              <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 500 }}>All Business Verticals</div>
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
              <h1 style={{ margin: 0, fontSize: 'clamp(1.05rem, 1.9vw, 1.25rem)', fontWeight: 600, color: textPrimary }}>
                {tab === 'overview'
                  ? 'All Businesses Hub — Select Any Service Workspace'
                  : activeDashboardVertical && activeFolderSection
                    ? `${activeFolderSection.title} — Dashboard`
                    : tab === 'users'
                    ? 'User Details & Credentials'
                    : tab === 'leave-records'
                      ? 'Staff & Student Leave Records'
                    : masterEntryType
                      ? `${masterEntryTitle}`
                      : tab === 'settings'
                      ? 'Platform Settings — SMS, Color, Logo & Auto-Enquiry'
                      : tab === 'env-vault'
                        ? 'API Credentials & Integrations'
                        : tab === 'other-companies'
                          ? 'Other Companies & Dynamic Services'
                          : tab === 'make-website'
                            ? 'Other Companies — Website Builder'
                            : tab === 'other-hr'
                              ? 'Other Companies — Team, Users & HR'
                              : tab === 'parlour-hr' || tab === 'parlour-users' || tab === 'parlour-attendance' || tab === 'parlour-leaves' || tab === 'parlour-payroll' || tab === 'parlour-org'
                                ? 'Golden Beauty Parlour — Team, Users, Leaves & Payroll'
                                : tab === 'events-hr'
                                  ? 'Jay Gurudev Events — Crew, Users, Attendance & Salary'
                                  : tab === 'events-servers'
                                    ? 'Jay Gurudev Events — Servers, FX Rigs & Crew'
                                    : tab === 'plotting-hr'
                                      ? 'Plotting & Lands — Agents, Users, Attendance & Salary'
                                      : tab === 'rent-hr'
                                        ? 'Office Rent & Bijli — Team, Users, Attendance & Salary'
                                        : isSoftwareHrTab || isSoftwareOpsTab
                                          ? `RB Software — ${tab.replace('software-', '').replace('software', 'Projects & Services')}`
                                          : isEventsTab
                                            ? `Jay Gurudev Events — ${tab.replace('events-', '')}`
                                            : activeFolderSection
                                              ? `${activeFolderSection.title} — ${activeFolderSection.items.find((i) => i.key === tab)?.label || 'Overview'}`
                                              : tab.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            <button
              type="button"
              onClick={async () => {
                setRefreshing(true);
                await loadAll();
                setRefreshing(false);
                setMsg('Dashboard synced with latest database records');
              }}
              title="Refresh All Live Data"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6.5px 10px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden md:inline">Sync</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 no-underline whitespace-nowrap shrink-0"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
              }}
            >
              <span>Live Hub</span>
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={() => setDarkTheme((p) => !p)}
              title={darkTheme ? 'Switch to Soft Light Workspace' : 'Switch to Dark Workspace'}
              className="whitespace-nowrap shrink-0"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6.5px 12px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#334155' : '#EEF2FF',
                color: darkTheme ? '#F8FAFC' : '#3730A3',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {darkTheme ? <Sun size={14} /> : <Moon size={14} />}
              <span className="hidden sm:inline">{darkTheme ? 'Light Mode' : 'Dark Mode'}</span>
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
                background: cardAltBg,
                color: textPrimary,
                cursor: 'pointer',
              }}
            >
              <Bell size={16} />
              {inquiries.length > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#4F46E5', color: '#fff', borderRadius: '999px', fontSize: '9px', fontWeight: 600, padding: '1px 5px' }}>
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

        {activeFolderSection && (
          <div
            style={{
              background: headerBg,
              borderBottom: `1px solid ${headerBorder}`,
              padding: '0.55rem clamp(1rem, 2.5vw, 1.5rem)',
              position: 'sticky',
              top: '57px',
              zIndex: 35,
            }}
          >
            <div className="app-scroll-pills items-center">
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: textSecondary,
                  paddingRight: '8px',
                  borderRight: `1px solid ${headerBorder}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {activeFolderSection.title}
              </span>
              {activeFolderSection.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateAdminTab(item.key)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition"
                    style={{
                      padding: '6px 11px',
                      borderRadius: '999px',
                      border: active ? 'none' : `1px solid ${cardBorder}`,
                      background: active ? '#4F46E5' : cardAltBg,
                      color: active ? '#FFFFFF' : textPrimary,
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    <Icon size={13} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ width: '100%', maxWidth: '100%', margin: 0, padding: 'clamp(0.75rem, 1.5vw, 1.25rem)', display: 'flex', flexDirection: 'column', gap: '1rem', color: textPrimary }}>
          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: darkTheme ? '#272734' : '#09090B', border: darkTheme ? '1px solid #3F3F52' : 'none', color: '#FFFFFF', fontSize: '13px', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
          )}

          {activeDashboardVertical && (
            <AdminVerticalDashboardPanel
              vertical={activeDashboardVertical}
              darkTheme={darkTheme}
              onNavigateTab={navigateAdminTab}
              data={{
                appointments,
                customers,
                services,
                products,
                bills,
                students,
                inquiries,
                staffList,
                staffAttendance,
                eventCatalog,
                eventBookings,
                eventProductions,
                eventMedia,
                colonies,
                plotBookings,
                floors,
                leases,
                projects,
                softwareServices,
                softwareInquiries,
                courses,
                otherCompanies,
              }}
            />
          )}

          {/* BUSINESSES HUB OVERVIEW */}
          {tab === 'overview' && (
            <AdminMasterOverviewPanel
              userName={user?.name}
              userEmail={user?.email}
              branchesCount={overview?.stats?.branchesCount ?? 1}
              darkTheme={darkTheme}
              verticalsSummary={verticalsSummary}
              fallback={{
                staffList,
                students,
                customers,
                bills,
                appointments,
                eventBookings,
                plotBookings,
                leases,
                projects,
                inquiries,
                softwareInquiries,
                overviewRevenue: Number(overview?.stats?.totalRevenue || 0),
              }}
              onNavigateTab={navigateAdminTab}
              setMsg={setMsg}
            />
          )}

          {tab === 'leave-records' && (
            <AdminLeaveManagementPanel
              staffList={staffList}
              students={students}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'users' && (
            <AdminMasterUsersPanel
              users={usersList}
              businessVerticals={businessVerticals}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {masterEntryType && <AdminMasterEntriesPanel entryType={masterEntryType} setMsg={setMsg} />}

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
                navigateAdminTab('make-website');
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
              staffList={staffList}
              customers={customers}
              offers={offers}
              initialSubTab={activeEventSubTab}
              onSubTabChange={(sub) => navigateAdminTab(`events-${sub}`)}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'appointments' && (
            <AdminAppointmentsSlotsPanel
              appointments={appointments}
              staffList={staffList}
              services={services}
              products={products}
              customers={customers}
              slotsConfig={slotsConfig}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'customers' && (
            <>
              <div className="kashi-card p-4">
                {(() => {
                  const mmdd = new Date().toISOString().slice(5, 10);
                  const birthdays = customers.filter((customer) => customer.dateOfBirth && String(customer.dateOfBirth).slice(5, 10) === mmdd);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="m-0 text-xs font-extrabold text-[#09090B]">Today's Birthdays ({birthdays.length})</p>
                        <p className="m-0 text-[11.5px] text-zinc-500">{birthdays.length ? birthdays.map((customer) => customer.name).join(', ') : 'No birthday customer today'}</p>
                      </div>
                      {birthdays.map((customer) => (
                        <button key={customer.id} type="button" onClick={async () => {
                          const result = await adminService.wishBirthday({ id: customer.id, role: 'CUSTOMER', name: customer.name, phone: customer.phone, message: `Happy Birthday ${customer.name}!` });
                          setMsg(result.data?.message || 'Birthday wish sent!');
                          if (result.data?.whatsappUrl) window.open(result.data.whatsappUrl, '_blank');
                        }} className="rounded-xl border border-pink-200 bg-pink-50 px-3 py-2 text-[11px] font-bold text-pink-700 cursor-pointer">
                          Wish {customer.name}
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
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
                  { key: 'status', label: 'Status', render: (c) => <select value={String(c.status || 'ACTIVE').toUpperCase()} onChange={async (e) => { await adminService.updateCustomer(c.id, { status: e.target.value }); setMsg(`${c.name} marked ${e.target.value}`); loadAll(); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[10.5px] font-bold"><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="BLOCKED">Blocked</option></select> },
                  {
                    key: 'hist',
                    label: 'Manage & History',
                    align: 'right',
                    render: (c) => (
                      <div className="inline-flex items-center gap-1.5">
                        {c.phone && (
                          <a
                            href={`tel:${String(c.phone).replace(/[^+\d]/g, '')}`}
                            title="Call Customer"
                            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-1.5 text-emerald-700 hover:bg-emerald-50 no-underline"
                          >
                            <PhoneCall size={12} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCustomer({
                              id: c.id,
                              name: c.name || '',
                              phone: c.phone || '',
                              email: c.email || '',
                              dateOfBirth: c.dateOfBirth ? String(c.dateOfBirth).slice(0, 10) : '',
                            })
                          }
                          title="Edit Customer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                        >
                          <Edit3 size={11} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await adminService.getCustomerHistory(c.id);
                            setCustomerHistoryModal(res.data || { customer: c, appointments: [], bills: [] });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                        >
                          <Eye size={12} /> History
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminService.deleteCustomer(c.id);
                            setMsg(`Removed customer ${c.name}`);
                            loadAll();
                          }}
                          title="Delete Customer"
                          className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer hover:text-rose-700"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ),
                  },
                ]}
              />
              <ModernModal open={Boolean(editingCustomer)} onClose={() => setEditingCustomer(null)} title="Edit Customer Profile">
                {editingCustomer && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await adminService.updateCustomer(editingCustomer.id, {
                        name: editingCustomer.name,
                        phone: editingCustomer.phone,
                        email: editingCustomer.email || null,
                        dateOfBirth: editingCustomer.dateOfBirth || null,
                      });
                      setEditingCustomer(null);
                      setMsg('Customer updated!');
                      loadAll();
                    }}
                    className="space-y-3"
                  >
                    <input required placeholder="Full Name" value={editingCustomer.name} onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                    <input required placeholder="Phone Number" value={editingCustomer.phone} onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                    <input type="email" placeholder="Email (Optional)" value={editingCustomer.email} onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Date of Birth</label>
                      <input type="date" value={editingCustomer.dateOfBirth} onChange={(e) => setEditingCustomer({ ...editingCustomer, dateOfBirth: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
                    </div>
                    <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Changes</button>
                  </form>
                )}
              </ModernModal>

              <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title="Add Customer" subtitle="Register a new client into Kashi CRM">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await adminService.createCustomer(newCustomer);
                    setNewCustomer({ name: '', phone: '', email: '', dateOfBirth: '' });
                    setCustomerModalOpen(false);
                    setMsg('Customer created!');
                    loadAll();
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Full Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <input required placeholder="Phone Number" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <input type="email" placeholder="Email (Optional)" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Customer Date of Birth (for Birthday Wishes)</label>
                    <input type="date" value={newCustomer.dateOfBirth} onChange={(e) => setNewCustomer({ ...newCustomer, dateOfBirth: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
                  </div>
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

          {['services', 'parlour-subservices', 'parlour-offers', 'parlour-coupons'].includes(tab) && (
            <AdminServicesOffersPanel
              services={services}
              subServices={subServices}
              offers={offers}
              coupons={coupons}
              initialSubTab={
                tab === 'parlour-subservices'
                  ? 'subservices'
                  : tab === 'parlour-offers'
                    ? 'offers'
                    : tab === 'parlour-coupons'
                      ? 'coupons'
                      : 'services'
              }
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'products' && (
            <>
              <AdminProductsPosPanel
                products={products}
                customers={customers}
                staffList={staffList}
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
            <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {(() => {
                const now = new Date();
                const today = now.toISOString().slice(0, 10);
                const month = today.slice(0, 7);
                const year = today.slice(0, 4);
                const totalFor = (predicate: (bill: any) => boolean) => bills.filter(predicate).reduce((sum, bill) => sum + Number(bill.paidAmount || 0), 0);
                const stats = [
                  { label: 'Today Collected', value: totalFor((bill) => String(bill.createdAt || '').slice(0, 10) === today) },
                  { label: 'This Month', value: totalFor((bill) => String(bill.createdAt || '').slice(0, 7) === month) },
                  { label: 'This Year', value: totalFor((bill) => String(bill.createdAt || '').slice(0, 4) === year) },
                  { label: 'All Payments', value: payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0) },
                ];
                return stats.map((stat) => (
                  <div key={stat.label} className="kashi-card p-4">
                    <p className="text-[11px] font-bold uppercase text-zinc-500">{stat.label}</p>
                    <p className="mono-num text-lg font-extrabold text-emerald-700">₹{stat.value.toLocaleString('en-IN')}</p>
                  </div>
                ));
              })()}
            </div>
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
                {
                  key: 'wa',
                  label: 'Share',
                  align: 'right',
                  render: (b) => {
                    const msgText = encodeURIComponent(
                      `Hello ${b.customerName || 'Customer'}, Kashi Service Invoice ${b.billNumber}: Paid ₹${Number(b.paidAmount || 0).toLocaleString('en-IN')}${Number(b.balanceAmount || 0) > 0 ? ` (Balance ₹${Number(b.balanceAmount).toLocaleString('en-IN')})` : ' (Settled)'}. Thank you!`,
                    );
                    const phone = String(b.customerPhone || b.customer?.phone || '').replace(/\D/g, '');
                    return (
                      <div className="inline-flex items-center gap-1.5">
                        {Number(b.balanceAmount || 0) > 0 && (
                          <button type="button" onClick={async () => {
                            await adminService.recordPayment({
                              billId: b.id,
                              customerId: b.customerId || undefined,
                              appointmentId: b.appointmentId || undefined,
                              amount: Number(b.balanceAmount || 0),
                              totalAmount: Number(b.grandTotal || 0),
                              paymentType: 'BILL_PAYMENT',
                              paymentMethod: b.paymentMethod || 'Cash',
                              invoiceNumber: b.billNumber,
                            });
                            setMsg(`Payment settled for ${b.billNumber}`);
                            loadAll();
                          }} className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10.5px] font-bold text-emerald-700 cursor-pointer">Settle</button>
                        )}
                        <button type="button" onClick={async () => { await adminService.deleteBill(b.id); setMsg(`Invoice ${b.billNumber} deleted`); loadAll(); }} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                        <a
                        href={`https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${msgText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 no-underline hover:bg-emerald-100"
                      >
                        <MessageSquare size={11} /> Receipt
                        </a>
                      </div>
                    );
                  },
                },
              ]}
            />
            <ModernDataList
              title="Complete Payment History"
              subtitle="Every successful, partial or bill-linked payment"
              rows={payments}
              getRowId={(payment) => payment.id}
              searchKeys={(payment) => `${payment.invoiceNumber || ''} ${payment.paymentMethod || ''} ${payment.customer?.name || ''}`}
              columns={[
                { key: 'invoice', label: 'Invoice / Transaction', render: (payment) => <div><p className="mono-num font-extrabold text-[#09090B] m-0">{payment.invoiceNumber || payment.id}</p><p className="text-[11px] text-zinc-500 m-0">{payment.paymentType}</p></div> },
                { key: 'party', label: 'Customer', render: (payment) => <span>{payment.customer?.name || payment.bill?.customerName || 'Walk-in'}</span> },
                { key: 'mode', label: 'Method', render: (payment) => <span className="text-xs font-bold">{payment.paymentMethod}</span> },
                { key: 'amount', label: 'Paid Amount', align: 'right', render: (payment) => <span className="mono-num font-extrabold text-emerald-700">₹{Number(payment.amount || 0).toLocaleString('en-IN')}</span> },
              ]}
            />
            </>
          )}

          {tab === 'inquiries' && (
            <ModernDataList
              title="Parlour Inquiries & Leads"
              subtitle="Manage enquiries, assignment, status and follow-up history"
              rows={inquiries}
              getRowId={(inquiry) => inquiry.id}
              searchKeys={(inquiry) => `${inquiry.inquiryNumber || ''} ${inquiry.customerName || ''} ${inquiry.customerPhone || ''} ${inquiry.serviceName || ''}`}
              filterOptions={[
                { value: 'NEW', label: 'New' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'FOLLOW_UP', label: 'Follow-up' },
                { value: 'CONFIRMED', label: 'Confirmed' },
                { value: 'CLOSED', label: 'Closed' },
              ]}
              getFilterValue={(inquiry) => inquiry.status || 'NEW'}
              headerRight={
                <button type="button" onClick={async () => {
                  await adminService.createInquiry({ customerName: 'Walk-in Inquiry', customerPhone: '', serviceName: 'Salon Consultation', serviceType: 'parlour', status: 'NEW' });
                  setMsg('Inquiry created!');
                  loadAll();
                }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"><Plus size={14} /> New Inquiry</button>
              }
              columns={[
                { key: 'customer', label: 'Customer', render: (inquiry) => <div><p className="font-bold text-[#09090B] m-0">{inquiry.customerName}</p><p className="mono-num text-[11px] text-zinc-500 m-0">{inquiry.customerPhone || 'No phone'}</p></div> },
                { key: 'service', label: 'Service / Need', render: (inquiry) => <span className="text-xs">{inquiry.serviceName || 'Consultation'}</span> },
                { key: 'status', label: 'Status', render: (inquiry) => <select value={inquiry.status || 'NEW'} onChange={async (e) => { await adminService.updateInquiry(inquiry.id, { status: e.target.value }); setMsg('Inquiry status updated!'); loadAll(); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold"><option value="NEW">New</option><option value="PENDING">Pending</option><option value="FOLLOW_UP">Follow-up</option><option value="CONFIRMED">Confirmed</option><option value="CLOSED">Closed</option></select> },
                { key: 'actions', label: 'Manage', align: 'right', render: (inquiry) => <button type="button" onClick={async () => { await adminService.deleteInquiry(inquiry.id); setMsg('Inquiry deleted!'); loadAll(); }} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button> },
              ]}
            />
          )}

          {(tab === 'students' || tab === 'parlour-courses') && (
            <AdminAcademyFullPanel
              students={students}
              plans={parlourPlans}
              courses={courses}
              services={services}
              products={products}
              certificates={certificates}
              studentAttendances={studentAttendances}
              initialSubTab={tab === 'parlour-courses' ? 'courses' : 'students'}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {['parlour-hr', 'parlour-users', 'parlour-attendance', 'parlour-leaves', 'parlour-payroll', 'parlour-org'].includes(tab) && (
            <AdminParlourHrPanel
              staffList={staffList}
              usersList={usersList}
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              initialSubTab={
                tab === 'parlour-users'
                  ? 'users'
                  : tab === 'parlour-attendance'
                    ? 'attendance'
                    : tab === 'parlour-leaves'
                      ? 'leaves'
                      : tab === 'parlour-payroll'
                        ? 'salaries'
                        : tab === 'parlour-org'
                          ? 'org'
                          : 'staff'
              }
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'parlour-notifications' && (
            <div className="space-y-4">
              <div className="kashi-card p-4">
                <h2 className="m-0 text-sm font-extrabold text-[#09090B]">Today’s Birthdays</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    ...customers.map((person) => ({ ...person, birthdayRole: 'CUSTOMER' })),
                    ...staffList.map((person) => ({ ...person, birthdayRole: 'STAFF' })),
                  ]
                    .filter((person) => person.dateOfBirth && String(person.dateOfBirth).slice(5, 10) === new Date().toISOString().slice(5, 10))
                    .map((person) => (
                      <span key={`${person.birthdayRole}-${person.id}`} className="rounded-full bg-pink-50 px-3 py-1.5 text-xs font-bold text-pink-700">
                        {person.name} · {person.birthdayRole.toLowerCase()}
                      </span>
                    ))}
                </div>
              </div>
              <ModernDataList
                title="Parlour Notifications"
                subtitle="Tenant-scoped notifications; mark items as read when handled"
                rows={notifications}
                getRowId={(notification) => notification.id}
                searchKeys={(notification) => `${notification.title || ''} ${notification.message || ''} ${notification.type || ''}`}
                columns={[
                  { key: 'notification', label: 'Notification', render: (notification) => <div><p className="m-0 font-bold text-[#09090B]">{notification.title}</p><p className="m-0 text-[11px] text-zinc-500">{notification.message}</p></div> },
                  { key: 'type', label: 'Type', render: (notification) => <span className="text-xs font-semibold">{notification.type}</span> },
                  { key: 'date', label: 'Received', render: (notification) => <span className="text-xs">{new Date(notification.createdAt).toLocaleString()}</span> },
                  { key: 'read', label: 'Status', align: 'right', render: (notification) => notification.isRead
                    ? <span className="text-xs text-zinc-500">Read</span>
                    : <button type="button" onClick={async () => { await adminService.markNotificationRead(notification.id); setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, isRead: true } : item)); }} className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">Mark read</button> },
                ]}
              />
            </div>
          )}

          {tab === 'events-hr' && (
            <AdminVerticalHrPanel
              vertical="EVENTS"
              verticalLabel="Jay Gurudev Events"
              staffList={staffList}
              usersList={usersList}
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {['plotting', 'plotting-available', 'plotting-sales', 'plotting-commissions'].includes(tab) && (
            <AdminPlottingPanel
              colonies={colonies}
              plotBookings={plotBookings}
              staffList={staffList}
              usersList={usersList}
              initialSubTab={
                (tab === 'plotting-available'
                  ? 'available'
                  : tab === 'plotting-sales'
                    ? 'sales'
                    : tab === 'plotting-commissions'
                      ? 'commissions'
                      : 'plots') as PlottingSubTab
              }
              onSubTabChange={(sub) =>
                navigateAdminTab(
                  sub === 'available'
                    ? 'plotting-available'
                    : sub === 'sales'
                      ? 'plotting-sales'
                      : sub === 'commissions'
                        ? 'plotting-commissions'
                        : 'plotting',
                )
              }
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
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {['rent', 'rent-owners', 'rent-leases', 'rent-bijli', 'rent-payments'].includes(tab) && (
            <AdminRentMeterPanel
              floors={floors}
              leases={leases}
              customers={customers}
              initialSubTab={
                (tab === 'rent-owners'
                  ? 'owners'
                  : tab === 'rent-leases'
                    ? 'leases'
                    : tab === 'rent-bijli'
                      ? 'bijli'
                      : tab === 'rent-payments'
                        ? 'payments'
                        : 'units') as RentSubTab
              }
              onSubTabChange={(sub) =>
                navigateAdminTab(
                  sub === 'owners'
                    ? 'rent-owners'
                    : sub === 'leases'
                      ? 'rent-leases'
                      : sub === 'bijli'
                        ? 'rent-bijli'
                        : sub === 'payments'
                          ? 'rent-payments'
                          : 'rent',
                )
              }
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
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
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
                navigateAdminTab(sub === 'services' ? 'software-services' : sub === 'courses' ? 'software-courses' : 'software-projects')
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
                navigateAdminTab(
                  sub === 'attendance'
                    ? 'software-attendance'
                    : sub === 'salaries'
                        ? 'software-salary'
                        : 'software-team',
                )
              }
              staffList={staffList}
              usersList={usersList}
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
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
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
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
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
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
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {['car-booking', 'car-booking-bookings', 'car-booking-availability', 'car-booking-vehicles', 'car-booking-customers', 'car-booking-categories'].includes(tab) && (
            <AdminCarBookingPanel
              setMsg={setMsg}
              customers={customers}
              onRefresh={loadAll}
              initialSubTab={
                tab === 'car-booking-availability'
                  ? 'availability'
                  : tab === 'car-booking-vehicles'
                    ? 'vehicles'
                    : tab === 'car-booking-customers'
                      ? 'customers'
                      : tab === 'car-booking-categories'
                        ? 'categories'
                        : 'bookings'
              }
              onSubTabChange={(sub) =>
                navigateAdminTab(
                  sub === 'availability'
                    ? 'car-booking-availability'
                    : sub === 'vehicles'
                      ? 'car-booking-vehicles'
                      : sub === 'customers'
                        ? 'car-booking-customers'
                        : sub === 'categories'
                          ? 'car-booking-categories'
                          : 'car-booking-bookings',
                )
              }
            />
          )}
          {tab === 'car-booking-hr' && (
            <AdminVerticalHrPanel
              vertical="CAR_BOOKING"
              verticalLabel="Fleet Drivers & Operations"
              staffList={staffList}
              usersList={usersList}
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {tab === 'other-hr' && (
            <AdminVerticalHrPanel
              vertical="OTHER"
              verticalLabel="Other Companies"
              staffList={staffList}
              usersList={usersList}
              students={students}
              attendance={staffAttendance}
              staffLeaves={leaves}
              studentLeaves={studentLeaves}
              salaries={salaries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
          {tab === 'accounts-pnl' && <AdminAccountsPnlPanel businessVerticals={businessVerticals} setMsg={setMsg} />}
        </div>
      </div>

      <MobileBottomNav
        items={[
          { id: 'overview', label: 'Businesses', icon: LayoutDashboard, active: tab === 'overview', onClick: () => navigateAdminTab('overview') },
          { id: 'parlour', label: 'Parlour', icon: Scissors, active: isParlourTab, onClick: () => navigateAdminTab('parlour-dashboard') },
          { id: 'events', label: 'Events', icon: Crown, active: tab.startsWith('events-'), onClick: () => navigateAdminTab('events-dashboard') },
          { id: 'software', label: 'Software', icon: Code2, active: tab.startsWith('software-'), onClick: () => navigateAdminTab('software-dashboard') },
          { id: 'more', label: 'Menu', icon: Menu, active: drawerOpen, onClick: () => setDrawerOpen(true) },
        ]}
      />
    </div>
  );
}
