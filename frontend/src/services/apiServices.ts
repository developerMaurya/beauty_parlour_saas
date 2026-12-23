import { apiRequest, API_BASE_URL, DEFAULT_TENANT_SLUG, getStoredToken, resolveApiBaseUrl } from '@/lib/api';
import type {
  AppointmentRecord,
  AuthUser,
  ColonyRecord,
  CustomerRecord,
  EventBookingRecord,
  EventCatalogRecord,
  OfferItem,
  PackageItem,
  PlatformWebsiteData,
  ProductRecord,
  RentalFloorRecord,
  ServiceItem,
  SoftwareProjectRecord,
  StaffMember,
  StudentRecord,
} from '@/types';

export const authService = {
  login: (
    portal: 'admin' | 'student' | 'customer' | 'superadmin',
    payload: {
      email?: string;
      username?: string;
      phone?: string;
      identifier?: string;
      password: string;
      vertical?: string;
    },
  ) =>
    apiRequest<{ accessToken: string; refreshToken?: string; user: AuthUser }>(
      portal === 'superadmin' ? '/superadmin/auth/login' : `/${portal}/auth/login`,
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  googleLogin: (portal: 'admin' | 'customer' | 'student', credential: string) =>
    apiRequest<{ accessToken: string; refreshToken?: string; user: AuthUser }>(
      `/${portal}/auth/google`,
      { method: 'POST', body: JSON.stringify({ credential }) },
    ),

  unifiedLogin: (payload: {
    email?: string;
    username?: string;
    phone?: string;
    identifier?: string;
    password: string;
  }) =>
    apiRequest<{ accessToken: string; refreshToken?: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerAdmin: (payload: { name: string; phone?: string; email: string; password: string }) =>
    apiRequest<{ accessToken: string; refreshToken?: string; user: AuthUser }>('/admin/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerCustomer: (payload: { name: string; phone: string; email?: string; password: string }) =>
    apiRequest<{ accessToken: string; refreshToken?: string; user: AuthUser }>('/customer/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<AuthUser>('/auth/me'),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest('/auth/change-password', { method: 'POST', body: JSON.stringify(payload) }),

  updateAdminProfile: (payload: { name: string; email?: string }) =>
    apiRequest('/admin/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
};

export const publicService = {
  getWebsite: () => apiRequest<PlatformWebsiteData>('/public/website'),
  getServices: () => apiRequest<ServiceItem[]>('/public/services'),
  getPackages: () => apiRequest<PackageItem[]>('/public/packages'),
  getOffers: () => apiRequest<{ offers: OfferItem[]; coupons: any[] }>('/public/offers'),
  getCourses: () => apiRequest<{ plans: any[]; courses: any[] }>('/public/courses'),
  getStaff: () => apiRequest<StaffMember[]>('/public/staff'),
  getLiveQueue: () => apiRequest<AppointmentRecord[]>('/public/live-queue'),
  trackBooking: (q: string) =>
    apiRequest<{ matches: any[]; currentServing: string | null; waitingCount: number }>(
      `/public/track?q=${encodeURIComponent(q)}`,
    ),
  createBooking: (payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>('/public/book', { method: 'POST', body: JSON.stringify(payload) }),
  createInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/public/inquiry', { method: 'POST', body: JSON.stringify(payload) }),
  validateCoupon: (code: string, amount: number) =>
    apiRequest('/public/coupons/validate', { method: 'POST', body: JSON.stringify({ code, amount }) }),
  getOtherCompanies: () => apiRequest<any[]>('/public/other-companies'),
  getOtherCompanyBySlug: (slug: string) => apiRequest<any>(`/public/other-companies/${slug}`),
  registerForCompany: (slug: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/public/other-companies/${slug}/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const verticalsService = {
  getBusinessVerticals: () =>
    apiRequest<any[]>('/platform/services'),
  getEventCatalog: (itemType?: string) =>
    apiRequest<EventCatalogRecord[]>(`/events/catalog${itemType ? `?itemType=${itemType}` : ''}`),
  createEventCatalogItem: (payload: Record<string, unknown>) =>
    apiRequest<EventCatalogRecord>('/events/catalog', { method: 'POST', body: JSON.stringify(payload) }),
  updateEventCatalogItem: (id: string, payload: Record<string, unknown>) =>
    apiRequest<EventCatalogRecord>(`/events/catalog/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEventCatalogItem: (id: string) => apiRequest(`/events/catalog/${id}`, { method: 'DELETE' }),
  getEventBookings: () => apiRequest<EventBookingRecord[]>('/events/bookings'),
  bookEvent: (payload: Record<string, unknown>) =>
    apiRequest<EventBookingRecord>('/events/book', { method: 'POST', body: JSON.stringify(payload) }),
  updateEventBooking: (id: string, payload: Record<string, unknown>) =>
    apiRequest<EventBookingRecord>(`/events/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEventBooking: (id: string) => apiRequest(`/events/bookings/${id}`, { method: 'DELETE' }),
  getEventProductions: () => apiRequest<any[]>('/events/productions'),
  createEventProduction: (payload: Record<string, unknown>) =>
    apiRequest<any>('/events/productions', { method: 'POST', body: JSON.stringify(payload) }),
  updateEventProduction: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/events/productions/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEventProduction: (id: string) =>
    apiRequest(`/events/productions/${id}`, { method: 'DELETE' }),
  getEventMedia: () => apiRequest<any[]>('/events/media'),
  addEventMedia: (payload: Record<string, unknown>) =>
    apiRequest<any>('/events/media', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEventMedia: (id: string) =>
    apiRequest(`/events/media/${id}`, { method: 'DELETE' }),

  getDynamicSites: (slug?: string) =>
    apiRequest<any[]>(slug ? `/sites?slug=${encodeURIComponent(slug)}` : '/sites'),
  saveDynamicSite: (payload: Record<string, unknown>) =>
    apiRequest<any>('/sites', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDynamicSite: (id: string) =>
    apiRequest(`/sites/${id}`, { method: 'DELETE' }),

  getBuildingItems: () => apiRequest<any[]>('/building/items'),
  saveBuildingItem: (payload: Record<string, unknown>) =>
    apiRequest<any>('/building/items', { method: 'POST', body: JSON.stringify(payload) }),
  deleteBuildingItem: (id: string) =>
    apiRequest(`/building/items/${id}`, { method: 'DELETE' }),

  getColonies: () => apiRequest<ColonyRecord[]>('/plotting/colonies'),
  getPlottingMasters: () =>
    apiRequest<{
      categories: string[];
      locations: string[];
      districts: string[];
      states: string[];
      areaTypes?: string[];
      amenities?: string[];
    }>('/plotting/masters'),
  savePlottingMasters: (payload: {
    categories: string[];
    locations: string[];
    districts: string[];
    states: string[];
    areaTypes?: string[];
    amenities?: string[];
  }) => apiRequest('/plotting/masters', { method: 'PUT', body: JSON.stringify(payload) }),
  createColony: (payload: Record<string, unknown>) =>
    apiRequest<ColonyRecord>('/plotting/colonies', { method: 'POST', body: JSON.stringify(payload) }),
  updateColony: (id: string, payload: Record<string, unknown>) =>
    apiRequest<ColonyRecord>(`/plotting/colonies/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteColony: (id: string) => apiRequest(`/plotting/colonies/${id}`, { method: 'DELETE' }),
  createPlot: (payload: Record<string, unknown>) =>
    apiRequest<any>('/plotting/plots', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlot: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/plotting/plots/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deletePlot: (id: string) => apiRequest(`/plotting/plots/${id}`, { method: 'DELETE' }),
  bookPlot: (plotId: string, payload: Record<string, unknown>) =>
    apiRequest(`/plotting/plots/${plotId}/book`, { method: 'POST', body: JSON.stringify(payload) }),
  updatePlotBooking: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/plotting/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deletePlotBooking: (id: string) => apiRequest(`/plotting/bookings/${id}`, { method: 'DELETE' }),
  getPlotBookings: () => apiRequest<any[]>('/plotting/bookings'),
  getPlottingCommissions: () => apiRequest<any>('/plotting/commissions'),
  savePlotCommissionRule: (plotId: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/plotting/plots/${plotId}/commission`, { method: 'PATCH', body: JSON.stringify(payload) }),
  savePlotBookingCommission: (bookingId: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/plotting/bookings/${bookingId}/commission`, { method: 'POST', body: JSON.stringify(payload) }),

  getRentConfig: () => apiRequest<any>('/rent/config'),
  updateRentConfig: (payload: Record<string, unknown>) =>
    apiRequest<any>('/rent/config', { method: 'PATCH', body: JSON.stringify(payload) }),
  saveHouseOwner: (payload: Record<string, unknown>, id?: string) =>
    apiRequest<any[]>(id ? `/rent/owners/${id}` : '/rent/owners', {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    }),
  deleteHouseOwner: (id: string) => apiRequest<any[]>(`/rent/owners/${id}`, { method: 'DELETE' }),
  getRentApplications: () => apiRequest<any[]>('/rent/applications'),
  applyOnlineRent: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/rent/apply', { method: 'POST', body: JSON.stringify(payload) }),
  approveRentApplication: (id: string, payload?: Record<string, unknown>) =>
    apiRequest<any>(`/rent/applications/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    }),
  getRentalFloors: () => apiRequest<RentalFloorRecord[]>('/rent/floors'),
  createRentalFloor: (payload: Record<string, unknown>) =>
    apiRequest<any>('/rent/floors', { method: 'POST', body: JSON.stringify(payload) }),
  deleteRentalFloor: (id: string) => apiRequest(`/rent/floors/${id}`, { method: 'DELETE' }),
  getRentalHalls: () => apiRequest<any[]>('/rent/halls'),
  createRentalHall: (payload: Record<string, unknown>) =>
    apiRequest<any>('/rent/halls', { method: 'POST', body: JSON.stringify(payload) }),
  updateRentalHall: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/rent/halls/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteRentalHall: (id: string) => apiRequest(`/rent/halls/${id}`, { method: 'DELETE' }),
  createRentalLease: (payload: Record<string, unknown>) =>
    apiRequest('/rent/leases', { method: 'POST', body: JSON.stringify(payload) }),
  updateRentalLease: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/rent/leases/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteRentalLease: (id: string) => apiRequest(`/rent/leases/${id}`, { method: 'DELETE' }),
  getRentalLeases: () => apiRequest<any>('/rent/leases'),
  recordRentalElectricity: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/rent/leases/${id}/electricity`, { method: 'POST', body: JSON.stringify(payload) }),
  toggleRentalElectricityPayment: (id: string, entryId: string, paymentStatus?: string) =>
    apiRequest(`/rent/leases/${id}/electricity/${entryId}`, { method: 'PATCH', body: JSON.stringify({ paymentStatus }) }),
  recordRentalLeasePayment: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/rent/leases/${id}/payments`, { method: 'POST', body: JSON.stringify(payload) }),

  getSoftwareOverview: () => apiRequest('/software/overview'),
  getSoftwareServices: () => apiRequest<any[]>('/software/services'),
  createSoftwareService: (payload: Record<string, unknown>) =>
    apiRequest('/software/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateSoftwareService: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/software/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSoftwareService: (id: string) =>
    apiRequest(`/software/services/${id}`, { method: 'DELETE' }),
  getSoftwareProjects: () => apiRequest<SoftwareProjectRecord[]>('/software/projects'),
  createSoftwareProject: (payload: Record<string, unknown>) =>
    apiRequest('/software/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateSoftwareProject: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/software/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSoftwareProject: (id: string) =>
    apiRequest(`/software/projects/${id}`, { method: 'DELETE' }),
  getSoftwareInquiries: () => apiRequest<any[]>('/software/inquiries'),
  updateSoftwareInquiry: (id: string, payloadOrStatus: string | Record<string, unknown>) =>
    apiRequest(`/software/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(typeof payloadOrStatus === 'string' ? { status: payloadOrStatus } : payloadOrStatus),
    }),
  deleteSoftwareInquiry: (id: string) =>
    apiRequest(`/software/inquiries/${id}`, { method: 'DELETE' }),
  submitSoftwareInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/software/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  getSoftwareInternships: () => apiRequest<any[]>('/software/internships'),
  createSoftwareInternship: (payload: Record<string, unknown>) =>
    apiRequest('/software/internships', { method: 'POST', body: JSON.stringify(payload) }),
};

export const adminService = {
  getOverview: () => apiRequest<any>('/admin/dashboard/overview'),
  getParlourDashboard: () => apiRequest<any>('/admin/parlour/dashboard'),

  // Parlour Categories & Services (100% Dynamic from DB)
  getParlourCategories: () => apiRequest<any[]>('/admin/parlour/categories'),
  createParlourCategory: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourCategory: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourCategory: (id: string) =>
    apiRequest(`/admin/parlour/categories/${id}`, { method: 'DELETE' }),
  getParlourServices: () => apiRequest<any[]>('/admin/parlour/services'),
  createParlourService: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourService: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourService: (id: string) =>
    apiRequest(`/admin/parlour/services/${id}`, { method: 'DELETE' }),

  // Parlour Packages / Plans CRUD (Bundled Services + Image, Features, Optional Price, Price Options)
  getParlourPackages: () => apiRequest<any[]>('/admin/parlour/packages'),
  createParlourPackage: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/packages', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourPackage: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/packages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourPackage: (id: string) =>
    apiRequest(`/admin/parlour/packages/${id}`, { method: 'DELETE' }),

  // Parlour Offers (No Coupons • From-To Date Validity • Optional Price)
  getParlourOffers: () => apiRequest<any[]>('/admin/parlour/offers'),
  createParlourOffer: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/offers', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourOffer: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/offers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourOffer: (id: string) =>
    apiRequest(`/admin/parlour/offers/${id}`, { method: 'DELETE' }),

  // Parlour Products CRUD
  getParlourProducts: () => apiRequest<any[]>('/admin/parlour/products'),
  createParlourProduct: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourProduct: (id: string) =>
    apiRequest(`/admin/parlour/products/${id}`, { method: 'DELETE' }),

  // Parlour Customers CRM CRUD
  getParlourCustomers: () => apiRequest<any[]>('/admin/parlour/customers'),
  getParlourCustomerHistory: (id: string) => apiRequest<any>(`/admin/parlour/customers/${id}/history`),
  createParlourCustomer: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/customers', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourCustomer: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/customers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourCustomer: (id: string) =>
    apiRequest(`/admin/parlour/customers/${id}`, { method: 'DELETE' }),

  // Parlour Sell POS & Bills/Payments Management
  sellParlourItems: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/sell', { method: 'POST', body: JSON.stringify(payload) }),
  getParlourBills: () => apiRequest<any[]>('/admin/parlour/bills'),
  updateParlourBillPayment: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/bills/${id}/payment`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourBill: (id: string) =>
    apiRequest(`/admin/parlour/bills/${id}`, { method: 'DELETE' }),

  // Parlour Inquiries CRUD & Conversion
  getParlourInquiries: () => apiRequest<any[]>('/admin/parlour/inquiries'),
  createParlourInquiry: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourInquiry: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  convertParlourInquiry: (id: string) =>
    apiRequest<any>(`/admin/parlour/inquiries/${id}/convert-customer`, { method: 'POST', body: JSON.stringify({}) }),
  deleteParlourInquiry: (id: string) =>
    apiRequest(`/admin/parlour/inquiries/${id}`, { method: 'DELETE' }),

  // Parlour Gallery (Cloud Photos & Videos + YouTube)
  getParlourGallery: () => apiRequest<any[]>('/admin/parlour/gallery'),
  createParlourGalleryItem: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/gallery', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourGalleryItem: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourGalleryItem: (id: string) =>
    apiRequest(`/admin/parlour/gallery/${id}`, { method: 'DELETE' }),

  // Parlour Accessories & Equipment Expense CRUD
  getParlourAccessories: () => apiRequest<any[]>('/admin/parlour/accessories'),
  createParlourAccessory: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/accessories', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourAccessory: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/accessories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourAccessory: (id: string) =>
    apiRequest(`/admin/parlour/accessories/${id}`, { method: 'DELETE' }),

  // Parlour Purchase Plan & Maintenance Tracker CRUD
  getParlourPurchases: () => apiRequest<any[]>('/admin/parlour/purchases'),
  createParlourPurchase: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour/purchases', { method: 'POST', body: JSON.stringify(payload) }),
  updateParlourPurchase: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour/purchases/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourPurchase: (id: string) =>
    apiRequest(`/admin/parlour/purchases/${id}`, { method: 'DELETE' }),

  // Cloudinary Media Upload
  uploadMultipleMediaFiles: async (files: FileList | File[]) => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('files', f));
    const token = getStoredToken();
    const res = await fetch(`${resolveApiBaseUrl()}/upload/images`, {
      method: 'POST',
      headers: {
        'x-tenant-slug': DEFAULT_TENANT_SLUG,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message || 'Multi-upload failed');
    return json;
  },
  uploadMediaFile: async (file: File, folder = 'kashi-media') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    const token = getStoredToken();
    const res = await fetch(`${resolveApiBaseUrl()}/upload`, {
      method: 'POST',
      headers: {
        'x-tenant-slug': DEFAULT_TENANT_SLUG,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message || 'Upload failed');
    return json;
  },
};

function toQueryString(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return '';
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== null) qs.set(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export const verticalsOpsService = {
  // Electronics, Electrical & Solar
  getPublicElectronics: (params?: Record<string, any>) =>
    apiRequest<any>(`/public/electronics/overview${toQueryString(params)}`),
  placePublicElectronicsOrder: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/electronics/orders', { method: 'POST', body: JSON.stringify(payload) }),
  submitPublicRepair: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/electronics/repairs', { method: 'POST', body: JSON.stringify(payload) }),
  submitPublicSolarSurvey: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/electronics/solar-survey', { method: 'POST', body: JSON.stringify(payload) }),
  getElectronicsSummary: () => apiRequest<any>('/admin/electronics/summary'),
  getElectronicsCategories: () => apiRequest<any[]>('/admin/electronics/categories'),
  createElectronicsCategory: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/electronics/categories', { method: 'POST', body: JSON.stringify(payload) }),
  getElectronicsProducts: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/electronics/products${toQueryString(params)}`),
  createElectronicsProduct: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/electronics/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateElectronicsProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/electronics/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteElectronicsProduct: (id: string) =>
    apiRequest(`/admin/electronics/products/${id}`, { method: 'DELETE' }),
  getElectronicsOrders: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/electronics/orders${toQueryString(params)}`),
  createElectronicsOrder: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/electronics/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateElectronicsOrder: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/electronics/orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getRepairJobs: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/electronics/repairs${toQueryString(params)}`),
  createRepairJob: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/electronics/repairs', { method: 'POST', body: JSON.stringify(payload) }),
  updateRepairJob: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/electronics/repairs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getSolarProjects: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/electronics/solar${toQueryString(params)}`),
  createSolarProject: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/electronics/solar', { method: 'POST', body: JSON.stringify(payload) }),
  updateSolarProject: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/electronics/solar/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Building Construction Consultancy
  getPublicConstruction: (params?: Record<string, any>) =>
    apiRequest<any>(`/public/construction/overview${toQueryString(params)}`),
  estimateConstruction: (builtUpAreaSqFt: number, floorsCount = 1) =>
    apiRequest<any>(`/public/construction/estimate?builtUpAreaSqFt=${builtUpAreaSqFt}&floorsCount=${floorsCount}`),
  submitPublicSiteVisit: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/construction/site-visit', { method: 'POST', body: JSON.stringify(payload) }),
  getConstructionProjects: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/construction/projects${toQueryString(params)}`),
  createConstructionProject: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/construction/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateConstructionProject: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/construction/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getMaterialRates: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/construction/material-rates${toQueryString(params)}`),
  createMaterialRate: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/construction/material-rates', { method: 'POST', body: JSON.stringify(payload) }),
  getSiteVisits: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/construction/site-visits${toQueryString(params)}`),
  updateSiteVisit: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/construction/site-visits/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getContractors: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/construction/contractors${toQueryString(params)}`),
  createContractor: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/construction/contractors', { method: 'POST', body: JSON.stringify(payload) }),

  // Photography & Videography
  getPublicVideography: (params?: Record<string, any>) =>
    apiRequest<any>(`/public/videography/overview${toQueryString(params)}`),
  checkVideographyAvailability: (eventDate: string) =>
    apiRequest<any>(`/public/videography/availability?eventDate=${encodeURIComponent(eventDate)}`),
  bookPublicVideography: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/videography/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  getPhotographyPackages: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/videography/packages${toQueryString(params)}`),
  createPhotographyPackage: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/videography/packages', { method: 'POST', body: JSON.stringify(payload) }),
  getPhotographyBookings: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/videography/bookings${toQueryString(params)}`),
  createPhotographyBooking: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/videography/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updatePhotographyBooking: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/videography/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getCameraEquipment: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/videography/equipment${toQueryString(params)}`),
  createCameraEquipment: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/videography/equipment', { method: 'POST', body: JSON.stringify(payload) }),

  // Car Booking & Vehicle Fleet
  getPublicCarBooking: (params?: Record<string, any>) =>
    apiRequest<any>(`/public/car-booking/overview${toQueryString(params)}`),
  checkVehicleAvailability: (eventDate: string, vehicleIds: string[] = []) =>
    apiRequest<any>(`/public/car-booking/availability${toQueryString({ eventDate, vehicleIds: vehicleIds.join(',') })}`),
  bookPublicVehicle: (payload: Record<string, unknown>) =>
    apiRequest<any>('/public/car-booking/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  getVehicleCategories: () => apiRequest<any[]>('/admin/car-booking/categories'),
  createVehicleCategory: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/car-booking/categories', { method: 'POST', body: JSON.stringify(payload) }),
  getVehicles: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/car-booking/vehicles${toQueryString(params)}`),
  createVehicle: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/car-booking/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  getVehicleBookings: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/car-booking/bookings${toQueryString(params)}`),
  createVehicleBooking: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/car-booking/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicleBooking: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/car-booking/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Unified Cross-Vertical P&L & Expenses
  getCrossVerticalPnl: () => apiRequest<any>('/admin/accounts/pnl'),
  getVerticalExpenses: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/accounts/expenses${toQueryString(params)}`),
  createVerticalExpense: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/accounts/expenses', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVerticalExpense: (id: string) =>
    apiRequest(`/admin/accounts/expenses/${id}`, { method: 'DELETE' }),

  // Complete CRUD & Operations for all 9 .md files
  updateElectronicsCategory: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/electronics/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteElectronicsCategory: (id: string) =>
    apiRequest(`/admin/electronics/categories/${id}`, { method: 'DELETE' }),
  deleteElectronicsOrder: (id: string) =>
    apiRequest(`/admin/electronics/orders/${id}`, { method: 'DELETE' }),
  deleteRepairJob: (id: string) =>
    apiRequest(`/admin/electronics/repairs/${id}`, { method: 'DELETE' }),
  deleteSolarProject: (id: string) =>
    apiRequest(`/admin/electronics/solar/${id}`, { method: 'DELETE' }),
  deleteConstructionProject: (id: string) =>
    apiRequest(`/admin/construction/projects/${id}`, { method: 'DELETE' }),
  updateMaterialRate: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/construction/material-rates/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteMaterialRate: (id: string) =>
    apiRequest(`/admin/construction/material-rates/${id}`, { method: 'DELETE' }),
  createSiteVisit: (payload: Record<string, unknown>) =>
    apiRequest('/admin/construction/site-visits', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSiteVisit: (id: string) =>
    apiRequest(`/admin/construction/site-visits/${id}`, { method: 'DELETE' }),
  updateContractor: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/construction/contractors/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteContractor: (id: string) =>
    apiRequest(`/admin/construction/contractors/${id}`, { method: 'DELETE' }),
  updatePhotographyPackage: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/videography/packages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deletePhotographyPackage: (id: string) =>
    apiRequest(`/admin/videography/packages/${id}`, { method: 'DELETE' }),
  deletePhotographyBooking: (id: string) =>
    apiRequest(`/admin/videography/bookings/${id}`, { method: 'DELETE' }),
  updateCameraEquipment: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/videography/equipment/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCameraEquipment: (id: string) =>
    apiRequest(`/admin/videography/equipment/${id}`, { method: 'DELETE' }),
  updateVehicleCategory: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/car-booking/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteVehicleCategory: (id: string) =>
    apiRequest(`/admin/car-booking/categories/${id}`, { method: 'DELETE' }),
  updateVehicle: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/car-booking/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteVehicle: (id: string) =>
    apiRequest(`/admin/car-booking/vehicles/${id}`, { method: 'DELETE' }),
  deleteVehicleBooking: (id: string) =>
    apiRequest(`/admin/car-booking/bookings/${id}`, { method: 'DELETE' }),
  listSuppliers: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/suppliers${toQueryString(params)}`),
  createSupplier: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/suppliers', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSupplier: (id: string) => apiRequest(`/admin/suppliers/${id}`, { method: 'DELETE' }),
  listPurchases: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/purchases${toQueryString(params)}`),
  createPurchase: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/purchases', { method: 'POST', body: JSON.stringify(payload) }),
  listRentRecords: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/rent/records${toQueryString(params)}`),
  createRentRecord: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/rent/records', { method: 'POST', body: JSON.stringify(payload) }),
  updateRentRecord: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/rent/records/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  listRentComplaints: (params?: Record<string, any>) =>
    apiRequest<any[]>(`/admin/rent/complaints${toQueryString(params)}`),
  createRentComplaint: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/rent/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  updateRentComplaint: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/rent/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateEventBookingOps: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/events/bookings/${id}/ops`, { method: 'PATCH', body: JSON.stringify(payload) }),
  recordPlotInstallment: (id: string, amount: number) =>
    apiRequest<any>(`/admin/plotting/bookings/${id}/installment`, { method: 'POST', body: JSON.stringify({ amount }) }),
  listSoftwareInternships: () => apiRequest<any>('/admin/software/internships'),
  createInternshipProgram: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/software/internships', { method: 'POST', body: JSON.stringify(payload) }),
  createInternContract: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/software/contracts', { method: 'POST', body: JSON.stringify(payload) }),
  listAcademyTests: () => apiRequest<any[]>('/admin/academy/tests'),
  createAcademyTest: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/academy/tests', { method: 'POST', body: JSON.stringify(payload) }),
  submitTestAttempt: (testId: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/academy/tests/${testId}/attempt`, { method: 'POST', body: JSON.stringify(payload) }),
  getIntegrationCredentials: () => apiRequest<any>('/admin/integrations/credentials'),
  saveIntegrationCredentials: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/integrations/credentials', { method: 'PATCH', body: JSON.stringify(payload) }),
  getPublicClientConfig: () => apiRequest<any>('/public/integrations/client-config'),
};

export const studentService = {
  getDashboard: () => apiRequest('/student/dashboard/overview'),
  getProfile: () => apiRequest('/student/profile'),
  getCourses: () => apiRequest('/student/courses'),
  getSchedule: () => apiRequest('/student/schedule'),
  getAttendance: () => apiRequest('/student/attendance'),
  getTests: () => apiRequest('/student/tests'),
  getLeaves: () => apiRequest('/student/leaves'),
  applyLeave: (payload: Record<string, unknown>) =>
    apiRequest('/student/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  getPayments: () => apiRequest('/student/payments'),
  getCertificates: () => apiRequest('/student/certificates'),
  getRequests: () => apiRequest('/student/requests'),
  createRequest: (payload: Record<string, unknown>) =>
    apiRequest('/student/requests', { method: 'POST', body: JSON.stringify(payload) }),
};

export const customerService = {
  getDashboard: () => apiRequest('/customer/dashboard/overview'),
  getProfile: () => apiRequest('/customer/profile'),
  updateProfile: (payload: Record<string, unknown>) =>
    apiRequest('/customer/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getPackages: () => apiRequest('/customer/packages'),
  getAddresses: () => apiRequest('/customer/addresses'),
  addAddress: (payload: Record<string, unknown>) =>
    apiRequest('/customer/addresses', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAddress: (id: string) => apiRequest(`/customer/addresses/${id}`, { method: 'DELETE' }),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/customer/appointments'),
  bookAppointment: (payload: Record<string, unknown>) =>
    apiRequest('/customer/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  getPayments: () => apiRequest('/customer/payments'),
  getRequests: () => apiRequest('/customer/requests'),
  createRequest: (payload: Record<string, unknown>) =>
    apiRequest('/customer/requests', { method: 'POST', body: JSON.stringify(payload) }),
  getWishlist: () => apiRequest('/customer/wishlist'),
  addWishlistItem: (payload: Record<string, unknown>) =>
    apiRequest('/customer/wishlist', { method: 'POST', body: JSON.stringify(payload) }),
  deleteWishlistItem: (id: string) => apiRequest(`/customer/wishlist/${id}`, { method: 'DELETE' }),
};

export const superAdminService = {
  getDashboard: () => apiRequest('/superadmin/dashboard'),
  getTenants: () => apiRequest('/superadmin/tenants'),
  getPlans: () => apiRequest('/superadmin/plans'),
};

