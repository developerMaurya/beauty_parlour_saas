import { apiRequest } from '@/lib/api';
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

  registerCustomer: (payload: { name: string; phone: string; email?: string; password: string }) =>
    apiRequest<{ accessToken: string; user: AuthUser }>('/customer/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<AuthUser>('/auth/me'),
};

export const publicService = {
  getWebsite: () => apiRequest<PlatformWebsiteData>('/public/website'),
  getServices: () => apiRequest<ServiceItem[]>('/public/services'),
  getPackages: () => apiRequest<PackageItem[]>('/public/packages'),
  getStaff: () => apiRequest<StaffMember[]>('/public/staff'),
  getLiveQueue: () => apiRequest<AppointmentRecord[]>('/public/live-queue'),
  createBooking: (payload: Record<string, unknown>) =>
    apiRequest<AppointmentRecord>('/public/book', { method: 'POST', body: JSON.stringify(payload) }),
  createInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/public/inquiry', { method: 'POST', body: JSON.stringify(payload) }),
  validateCoupon: (code: string, amount: number) =>
    apiRequest('/public/coupons/validate', { method: 'POST', body: JSON.stringify({ code, amount }) }),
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

  getColonies: () => apiRequest<ColonyRecord[]>('/plotting/colonies'),
  createColony: (payload: Record<string, unknown>) =>
    apiRequest<ColonyRecord>('/plotting/colonies', { method: 'POST', body: JSON.stringify(payload) }),
  bookPlot: (plotId: string, payload: Record<string, unknown>) =>
    apiRequest(`/plotting/plots/${plotId}/book`, { method: 'POST', body: JSON.stringify(payload) }),

  getRentalFloors: () => apiRequest<RentalFloorRecord[]>('/rental-floors'),
  createRentalLease: (payload: Record<string, unknown>) =>
    apiRequest('/rent/houses', { method: 'POST', body: JSON.stringify(payload) }),
  getRentalLeases: () => apiRequest('/rent/houses'),

  getSoftwareOverview: () => apiRequest('/software/overview'),
  getSoftwareProjects: () => apiRequest<SoftwareProjectRecord[]>('/software/projects'),
  createSoftwareProject: (payload: Record<string, unknown>) =>
    apiRequest('/software/projects', { method: 'POST', body: JSON.stringify(payload) }),
  submitSoftwareInquiry: (payload: Record<string, unknown>) =>
    apiRequest('/software/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  getSoftwareInternships: () => apiRequest('/software/internships'),
};

export const adminService = {
  getOverview: () => apiRequest('/admin/dashboard/overview'),
  getLiveQueue: () => apiRequest<AppointmentRecord[]>('/admin/dashboard/live-queue'),
  getAppointments: () => apiRequest<AppointmentRecord[]>('/admin/appointments'),
  transitionAppt: (id: string, action: 'confirm' | 'check-in' | 'start' | 'complete' | 'cancel') =>
    apiRequest(`/admin/appointments/${id}/${action}`, { method: 'POST', body: JSON.stringify({}) }),
  getCustomers: () => apiRequest<CustomerRecord[]>('/admin/customers'),
  createCustomer: (payload: Record<string, unknown>) =>
    apiRequest<CustomerRecord>('/admin/customers', { method: 'POST', body: JSON.stringify(payload) }),
  getStaff: () => apiRequest<StaffMember[]>('/admin/staff'),
  createStaff: (payload: Record<string, unknown>) =>
    apiRequest<StaffMember>('/admin/staff', { method: 'POST', body: JSON.stringify(payload) }),
  getServices: () => apiRequest<ServiceItem[]>('/admin/services'),
  createService: (payload: Record<string, unknown>) =>
    apiRequest<ServiceItem>('/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateService: (id: string, payload: Record<string, unknown>) =>
    apiRequest<ServiceItem>(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteService: (id: string) => apiRequest(`/admin/services/${id}`, { method: 'DELETE' }),
  getPackages: () => apiRequest<PackageItem[]>('/admin/packages'),
  getProducts: () => apiRequest<ProductRecord[]>('/admin/products'),
  createProduct: (payload: Record<string, unknown>) =>
    apiRequest<ProductRecord>('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  getBills: () => apiRequest('/admin/bills'),
  createBill: (payload: Record<string, unknown>) =>
    apiRequest('/admin/bills', { method: 'POST', body: JSON.stringify(payload) }),
  getStudents: (vertical?: string) =>
    apiRequest<StudentRecord[]>(`/admin/students${vertical ? `?vertical=${vertical}` : ''}`),
  createStudent: (payload: Record<string, unknown>) =>
    apiRequest<StudentRecord>('/admin/students', { method: 'POST', body: JSON.stringify(payload) }),
  getInquiries: () => apiRequest('/admin/inquiries'),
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
  deleteProduct: (id: string) => apiRequest(`/staff/products/${id}`, { method: 'DELETE' }),
  getStudents: () => apiRequest<StudentRecord[]>('/staff/students'),
  createStudent: (payload: Record<string, unknown>) =>
    apiRequest('/staff/students', { method: 'POST', body: JSON.stringify(payload) }),
  deleteStudent: (id: string) => apiRequest(`/staff/students/${id}`, { method: 'DELETE' }),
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

