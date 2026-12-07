import { apiRequest, API_BASE_URL, DEFAULT_TENANT_SLUG, getStoredToken } from '@/lib/api';
import type {
  AppointmentRecord,
  AuthUser,
  ColonyRecord,
  CustomerRecord,
  EventBookingRecord,
  EventCatalogRecord,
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
    portal: 'admin' | 'staff' | 'student' | 'customer' | 'superadmin',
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

  googleLogin: (portal: 'admin' | 'customer' | 'student' | 'staff', credential: string) =>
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
};

export const publicService = {
  getWebsite: () => apiRequest<PlatformWebsiteData>('/public/website'),
  getServices: () => apiRequest<ServiceItem[]>('/public/services'),
  getPackages: () => apiRequest<PackageItem[]>('/public/packages'),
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

  getColonies: () => apiRequest<ColonyRecord[]>('/plotting/colonies'),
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
  updateSoftwareInquiry: (id: string, status: string) =>
    apiRequest(`/software/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  submitSoftwareInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/software/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  getSoftwareInternships: () => apiRequest<any[]>('/software/internships'),
  createSoftwareInternship: (payload: Record<string, unknown>) =>
    apiRequest('/software/internships', { method: 'POST', body: JSON.stringify(payload) }),
};

export const adminService = {
  getOverview: () => apiRequest('/admin/dashboard/overview'),
  getLiveQueue: () => apiRequest<AppointmentRecord[]>('/admin/dashboard/live-queue'),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/admin/appointments'),
  createAppointment: (payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>('/admin/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  assignAppointmentStaff: (id: string, payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>(`/admin/appointments/${id}/assign-staff`, { method: 'PATCH', body: JSON.stringify(payload) }),
  transitionAppt: (id: string, action: 'confirm' | 'check-in' | 'start' | 'complete' | 'cancel') =>
    apiRequest(`/admin/appointments/${id}/${action}`, { method: 'POST', body: JSON.stringify({}) }),
  getSlots: () => apiRequest<any>('/admin/slots'),
  updateSlots: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/slots', { method: 'PATCH', body: JSON.stringify(payload) }),
  getCustomers: () => apiRequest<CustomerRecord[]>('/admin/customers'),
  getCustomerHistory: (id: string) => apiRequest<any>(`/admin/customers/${id}/history`),
  createCustomer: (payload: Record<string, unknown>) =>
    apiRequest<CustomerRecord>('/admin/customers', { method: 'POST', body: JSON.stringify(payload) }),
  getStaff: () => apiRequest<StaffMember[]>('/admin/staff'),
  createStaff: (payload: Record<string, unknown>) =>
    apiRequest<StaffMember>('/admin/staff', { method: 'POST', body: JSON.stringify(payload) }),
  updateStaff: (id: string, payload: Record<string, unknown>) =>
    apiRequest<StaffMember>(`/admin/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteStaff: (id: string) => apiRequest(`/admin/staff/${id}`, { method: 'DELETE' }),
  getServices: () => apiRequest<ServiceItem[]>('/admin/services'),
  createService: (payload: Record<string, unknown>) =>
    apiRequest<ServiceItem>('/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateService: (id: string, payload: Record<string, unknown>) =>
    apiRequest<ServiceItem>(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteService: (id: string) => apiRequest(`/admin/services/${id}`, { method: 'DELETE' }),
  getPackages: () => apiRequest<PackageItem[]>('/admin/packages'),
  getOffers: () => apiRequest<any[]>('/admin/offers'),
  createOffer: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/offers', { method: 'POST', body: JSON.stringify(payload) }),
  updateOffer: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/offers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteOffer: (id: string) => apiRequest(`/admin/offers/${id}`, { method: 'DELETE' }),
  getCoupons: () => apiRequest<any[]>('/admin/coupons'),
  createCoupon: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/coupons', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCoupon: (id: string) => apiRequest(`/admin/coupons/${id}`, { method: 'DELETE' }),
  getAssignedProducts: () => apiRequest<any[]>('/admin/dashboard/assigned-products'),
  assignProductToStaff: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/dashboard/assign-product', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAssignedProduct: (id: string) =>
    apiRequest(`/admin/dashboard/assigned-products/${id}`, { method: 'DELETE' }),
  getProducts: () => apiRequest<ProductRecord[]>('/admin/products'),
  createProduct: (payload: Record<string, unknown>) =>
    apiRequest<ProductRecord>('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest<ProductRecord>(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id: string) => apiRequest(`/admin/products/${id}`, { method: 'DELETE' }),
  getParlourPlans: () => apiRequest<any[]>('/admin/parlour-plans'),
  createParlourPlan: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/parlour-plans', { method: 'POST', body: JSON.stringify(payload) }),
  deleteParlourPlan: (id: string) => apiRequest(`/admin/parlour-plans/${id}`, { method: 'DELETE' }),
  getCourses: (vertical?: string) =>
    apiRequest<any[]>(`/admin/courses${vertical ? `?vertical=${vertical}` : ''}`),
  createCourse: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/courses', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCourse: (id: string) => apiRequest(`/admin/courses/${id}`, { method: 'DELETE' }),
  getBills: () => apiRequest('/admin/bills'),
  createBill: (payload: Record<string, unknown>) =>
    apiRequest('/admin/bills', { method: 'POST', body: JSON.stringify(payload) }),
  getStudents: (vertical?: string) =>
    apiRequest<StudentRecord[]>(`/admin/students${vertical ? `?vertical=${vertical}` : ''}`),
  createStudent: (payload: Record<string, unknown>) =>
    apiRequest<StudentRecord>('/admin/students', { method: 'POST', body: JSON.stringify(payload) }),
  assignStudentPlan: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/students/${id}/assign-plan`, { method: 'POST', body: JSON.stringify(payload) }),
  deductStudentService: (id: string, payload: { serviceName: string; note?: string }) =>
    apiRequest<any>(`/admin/students/${id}/deduct-service`, { method: 'POST', body: JSON.stringify(payload) }),
  assignStudentProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/students/${id}/assign-product`, { method: 'POST', body: JSON.stringify(payload) }),
  getStudentPayments: (id: string) => apiRequest<any[]>(`/admin/students/${id}/payments`),
  recordStudentPayment: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/students/${id}/payments`, { method: 'POST', body: JSON.stringify(payload) }),
  getCertificates: () => apiRequest<any[]>('/admin/certificates'),
  issueCertificate: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/students/${id}/certificates`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteCertificate: (id: string) => apiRequest(`/admin/certificates/${id}`, { method: 'DELETE' }),
  getStudentAttendances: (date?: string) =>
    apiRequest<any[]>(`/admin/student-attendance${date ? `?date=${date}` : ''}`),
  punchStudentAttendance: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/student-attendance/punch', { method: 'POST', body: JSON.stringify(payload) }),
  getStudentLeaves: () => apiRequest<any[]>('/admin/student-leaves'),
  createStudentLeave: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/student-leaves', { method: 'POST', body: JSON.stringify(payload) }),
  approveStudentLeave: (id: string) => apiRequest(`/admin/student-leaves/${id}/approve`, { method: 'POST', body: JSON.stringify({}) }),
  rejectStudentLeave: (id: string) => apiRequest(`/admin/student-leaves/${id}/reject`, { method: 'POST', body: JSON.stringify({}) }),
  getStaffAttendance: (date?: string) => apiRequest<any[]>(`/admin/attendance${date ? `?date=${date}` : ''}`),
  punchStaffAttendance: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/attendance/check-in', { method: 'POST', body: JSON.stringify(payload) }),
  getLeaves: () => apiRequest<any[]>('/admin/leaves'),
  createLeave: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  approveLeave: (id: string) => apiRequest(`/admin/leaves/${id}/approve`, { method: 'POST', body: JSON.stringify({}) }),
  rejectLeave: (id: string) => apiRequest(`/admin/leaves/${id}/reject`, { method: 'POST', body: JSON.stringify({}) }),
  getSalaries: () => apiRequest<any[]>('/admin/salaries'),
  createSalary: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/salaries', { method: 'POST', body: JSON.stringify(payload) }),
  updateSalary: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/salaries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSalary: (id: string) => apiRequest(`/admin/salaries/${id}`, { method: 'DELETE' }),
  getInquiries: () => apiRequest('/admin/inquiries'),
  updateInquiry: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getUsers: () => apiRequest<any[]>('/admin/users'),
  createUser: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteUser: (id: string) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
  getBranches: () => apiRequest<any[]>('/admin/branches'),
  createBranch: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/branches', { method: 'POST', body: JSON.stringify(payload) }),
  deleteBranch: (id: string) => apiRequest(`/admin/branches/${id}`, { method: 'DELETE' }),
  getDepartments: () => apiRequest<any[]>('/admin/departments'),
  createDepartment: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/departments', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDepartment: (id: string) => apiRequest(`/admin/departments/${id}`, { method: 'DELETE' }),
  getDesignations: () => apiRequest<any[]>('/admin/designations'),
  createDesignation: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/designations', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDesignation: (id: string) => apiRequest(`/admin/designations/${id}`, { method: 'DELETE' }),
  getSkills: () => apiRequest<any[]>('/admin/skills'),
  createSkill: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/skills', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSkill: (id: string) => apiRequest(`/admin/skills/${id}`, { method: 'DELETE' }),
  getRoles: () => apiRequest<any[]>('/admin/roles'),
  createRole: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/roles', { method: 'POST', body: JSON.stringify(payload) }),
  deleteRole: (id: string) => apiRequest(`/admin/roles/${id}`, { method: 'DELETE' }),
  getHolidays: () => apiRequest<any[]>('/admin/holidays'),
  createHoliday: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/holidays', { method: 'POST', body: JSON.stringify(payload) }),
  deleteHoliday: (id: string) => apiRequest(`/admin/holidays/${id}`, { method: 'DELETE' }),
  getMasterSettings: () => apiRequest<any>('/admin/master-settings'),
  updateMasterSettings: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/master-settings', { method: 'PATCH', body: JSON.stringify(payload) }),
  getOtherCompanies: () => apiRequest<any[]>('/admin/other-companies'),
  createOtherCompany: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/other-companies', { method: 'POST', body: JSON.stringify(payload) }),
  updateOtherCompany: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/other-companies/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteOtherCompany: (id: string) =>
    apiRequest(`/admin/other-companies/${id}`, { method: 'DELETE' }),
  uploadMultipleMediaFiles: async (files: FileList | File[]) => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('files', f));
    const token = getStoredToken();
    const res = await fetch(`${API_BASE_URL}/upload/images`, {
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
    const res = await fetch(`${API_BASE_URL}/upload`, {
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

export const staffService = {
  getOverview: () => apiRequest('/staff/dashboard/overview'),
  getToday: () => apiRequest('/staff/dashboard/today'),
  getSoftwareDashboard: () => apiRequest('/staff/dashboard/software'),
  getSoftwareInterns: () => apiRequest('/staff/dashboard/software/interns'),
  createSoftwareIntern: (payload: Record<string, unknown>) =>
    apiRequest('/staff/dashboard/software/interns', { method: 'POST', body: JSON.stringify(payload) }),
  getSoftwareCourses: () => apiRequest('/staff/dashboard/software/courses'),
  checkIn: (notes?: string) =>
    apiRequest('/staff/attendance/check-in', { method: 'POST', body: JSON.stringify({ notes }) }),
  checkOut: (notes?: string) =>
    apiRequest('/staff/attendance/check-out', { method: 'POST', body: JSON.stringify({ notes }) }),
  getTodayAttendance: () => apiRequest('/staff/attendance/today'),
  getAttendance: () => apiRequest('/staff/attendance'),
  getLeaves: () => apiRequest('/staff/leaves'),
  applyLeave: (payload: Record<string, unknown>) =>
    apiRequest('/staff/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  getEarnings: () => apiRequest('/staff/earnings'),
  getBirthdays: () => apiRequest('/staff/birthdays'),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/staff/appointments'),
  transitionAppt: (id: string, action: 'check-in' | 'start' | 'complete') =>
    apiRequest(`/staff/appointments/${id}/${action}`, { method: 'POST', body: JSON.stringify({}) }),
  getCustomers: () => apiRequest<CustomerRecord[]>('/staff/customers'),
  createCustomer: (payload: Record<string, unknown>) =>
    apiRequest('/staff/customers', { method: 'POST', body: JSON.stringify(payload) }),
  getProducts: () => apiRequest<ProductRecord[]>('/staff/products'),
  createProduct: (payload: Record<string, unknown>) =>
    apiRequest('/staff/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/staff/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id: string) => apiRequest(`/staff/products/${id}`, { method: 'DELETE' }),
  getStudents: (params?: { search?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const qStr = qs.toString();
    return apiRequest<StudentRecord[]>(`/staff/students${qStr ? `?${qStr}` : ''}`);
  },
  getParlourPlans: () => apiRequest<any[]>('/staff/parlour-plans'),
  createStudent: (payload: Record<string, unknown>) =>
    apiRequest('/staff/students', { method: 'POST', body: JSON.stringify(payload) }),
  assignStudentPlan: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/staff/students/${id}/assign-plan`, { method: 'POST', body: JSON.stringify(payload) }),
  deductStudentService: (id: string, payload: { serviceName: string; note?: string }) =>
    apiRequest(`/staff/students/${id}/deduct-service`, { method: 'POST', body: JSON.stringify(payload) }),
  assignStudentProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/staff/students/${id}/assign-product`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteStudent: (id: string) => apiRequest(`/staff/students/${id}`, { method: 'DELETE' }),
  getPosBills: () => apiRequest<any[]>('/staff/pos-bills'),
  createPosBill: (payload: Record<string, unknown>) =>
    apiRequest<any>('/staff/pos-bills', { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (id: string, status: string) =>
    apiRequest(`/staff/tasks/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),
};

export const studentService = {
  getDashboard: () => apiRequest('/student/dashboard/overview'),
  getCourses: () => apiRequest('/student/courses'),
  getAttendance: () => apiRequest('/student/attendance'),
  getPayments: () => apiRequest('/student/payments'),
  getCertificates: () => apiRequest('/student/certificates'),
};

export const customerService = {
  getDashboard: () => apiRequest('/customer/dashboard/overview'),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/customer/appointments'),
  bookAppointment: (payload: Record<string, unknown>) =>
    apiRequest('/customer/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  getPayments: () => apiRequest('/customer/payments'),
  getRequests: () => apiRequest('/customer/requests'),
  createRequest: (payload: Record<string, unknown>) =>
    apiRequest('/customer/requests', { method: 'POST', body: JSON.stringify(payload) }),
};

export const superAdminService = {
  getDashboard: () => apiRequest('/superadmin/dashboard'),
  getTenants: () => apiRequest('/superadmin/tenants'),
  getPlans: () => apiRequest('/superadmin/plans'),
};

