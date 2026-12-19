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
  getMasterAnalytics: (params?: { vertical?: string; period?: string; date?: string }) => {
    const qs = new URLSearchParams();
    if (params?.vertical) qs.set('vertical', params.vertical);
    if (params?.period) qs.set('period', params.period);
    if (params?.date) qs.set('date', params.date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<any>(`/admin/dashboard/master-analytics${suffix}`);
  },
  wishBirthday: (payload: { id: string; role: string; name: string; phone?: string; message?: string }) =>
    apiRequest<{ success: boolean; message: string; whatsappUrl?: string | null }>('/admin/birthdays/wish', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getLiveQueue: () => apiRequest<AppointmentRecord[]>('/admin/dashboard/live-queue'),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/admin/appointments'),
  createAppointment: (payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>('/admin/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointment: (id: string, payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>(`/admin/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteAppointment: (id: string) => apiRequest(`/admin/appointments/${id}`, { method: 'DELETE' }),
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
  updateCustomer: (id: string, payload: Record<string, unknown>) =>
    apiRequest<CustomerRecord>(`/admin/customers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCustomer: (id: string) => apiRequest(`/admin/customers/${id}`, { method: 'DELETE' }),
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
  getSubServices: () => apiRequest<any[]>('/admin/sub-services'),
  createSubService: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/sub-services', { method: 'POST', body: JSON.stringify(payload) }),
  updateSubService: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/sub-services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSubService: (id: string) => apiRequest(`/admin/sub-services/${id}`, { method: 'DELETE' }),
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
  updateCoupon: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/coupons/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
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
  updateParlourPlan: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/parlour-plans/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteParlourPlan: (id: string) => apiRequest(`/admin/parlour-plans/${id}`, { method: 'DELETE' }),
  getCourses: (vertical?: string) =>
    apiRequest<any[]>(`/admin/courses${vertical ? `?vertical=${vertical}` : ''}`),
  createCourse: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/courses', { method: 'POST', body: JSON.stringify(payload) }),
  updateCourse: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/courses/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCourse: (id: string) => apiRequest(`/admin/courses/${id}`, { method: 'DELETE' }),
  getBills: () => apiRequest('/admin/bills'),
  createBill: (payload: Record<string, unknown>) =>
    apiRequest('/admin/bills', { method: 'POST', body: JSON.stringify(payload) }),
  updateBill: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/bills/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteBill: (id: string) => apiRequest(`/admin/bills/${id}`, { method: 'DELETE' }),
  getPayments: () => apiRequest<any[]>('/admin/payments'),
  getNotifications: () => apiRequest<any[]>('/admin/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest(`/admin/notifications/${id}/read`, { method: 'PATCH' }),
  recordPayment: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/payments', { method: 'POST', body: JSON.stringify(payload) }),
  getStudents: (vertical?: string) =>
    apiRequest<StudentRecord[]>(`/admin/students${vertical ? `?vertical=${vertical}` : ''}`),
  createStudent: (payload: Record<string, unknown>) =>
    apiRequest<StudentRecord>('/admin/students', { method: 'POST', body: JSON.stringify(payload) }),
  updateStudent: (id: string, payload: Record<string, unknown>) =>
    apiRequest<StudentRecord>(`/admin/students/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteStudent: (id: string) => apiRequest(`/admin/students/${id}`, { method: 'DELETE' }),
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
  setStudentAttendanceStatus: (payload: { studentId: string; date: string; status: 'present' | 'absent' }) =>
    apiRequest<any>('/admin/student-attendance/status', { method: 'POST', body: JSON.stringify(payload) }),
  getStudentLeaves: () => apiRequest<any[]>('/admin/student-leaves'),
  createStudentLeave: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/student-leaves', { method: 'POST', body: JSON.stringify(payload) }),
  getStaffAttendance: (date?: string) => apiRequest<any[]>(`/admin/attendance${date ? `?date=${date}` : ''}`),
  setStaffAttendanceStatus: (payload: { staffId: string; date: string; status: 'present' | 'absent' }) =>
    apiRequest<any>('/admin/attendance/status', { method: 'POST', body: JSON.stringify(payload) }),
  getLeaves: () => apiRequest<any[]>('/admin/leaves'),
  createLeave: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  getSalaries: () => apiRequest<any[]>('/admin/salaries'),
  createSalary: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/salaries', { method: 'POST', body: JSON.stringify(payload) }),
  updateSalary: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/salaries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSalary: (id: string) => apiRequest(`/admin/salaries/${id}`, { method: 'DELETE' }),
  getInquiries: () => apiRequest('/admin/inquiries'),
  createInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/admin/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateInquiry: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteInquiry: (id: string) => apiRequest(`/admin/inquiries/${id}`, { method: 'DELETE' }),
  getUsers: () => apiRequest<any[]>('/admin/users'),
  createUser: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteUser: (id: string) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
  getBranches: () => apiRequest<any[]>('/admin/branches'),
  createBranch: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/branches', { method: 'POST', body: JSON.stringify(payload) }),
  updateBranch: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/branches/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteBranch: (id: string) => apiRequest(`/admin/branches/${id}`, { method: 'DELETE' }),
  getDepartments: () => apiRequest<any[]>('/admin/departments'),
  createDepartment: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/departments', { method: 'POST', body: JSON.stringify(payload) }),
  updateDepartment: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/departments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteDepartment: (id: string) => apiRequest(`/admin/departments/${id}`, { method: 'DELETE' }),
  getDesignations: () => apiRequest<any[]>('/admin/designations'),
  createDesignation: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/designations', { method: 'POST', body: JSON.stringify(payload) }),
  updateDesignation: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/designations/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteDesignation: (id: string) => apiRequest(`/admin/designations/${id}`, { method: 'DELETE' }),
  getSkills: () => apiRequest<any[]>('/admin/skills'),
  createSkill: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/skills', { method: 'POST', body: JSON.stringify(payload) }),
  updateSkill: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/skills/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSkill: (id: string) => apiRequest(`/admin/skills/${id}`, { method: 'DELETE' }),
  getRoles: () => apiRequest<any[]>('/admin/roles'),
  createRole: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/roles', { method: 'POST', body: JSON.stringify(payload) }),
  updateRole: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/roles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteRole: (id: string) => apiRequest(`/admin/roles/${id}`, { method: 'DELETE' }),
  getHolidays: () => apiRequest<any[]>('/admin/holidays'),
  createHoliday: (payload: Record<string, unknown>) =>
    apiRequest<any>('/admin/holidays', { method: 'POST', body: JSON.stringify(payload) }),
  updateHoliday: (id: string, payload: Record<string, unknown>) =>
    apiRequest<any>(`/admin/holidays/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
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

