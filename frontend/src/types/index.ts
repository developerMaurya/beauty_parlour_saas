export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export type PortalUserType = 'SUPERADMIN' | 'ADMIN' | 'STAFF' | 'STUDENT' | 'CUSTOMER';

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  profilePhoto?: string;
  username?: string;
  role: string;
  userType: PortalUserType;
  tenantId?: string;
  tenantSlug?: string;
  staffId?: string;
  studentId?: string;
  customerId?: string;
  businessVertical?: 'BEAUTY' | 'SOFTWARE' | 'EVENT' | 'PLOTTING' | 'RENT' | string;
  verticalRole?: string;
  targetBusiness?: string;
  permissions?: string[];
  designation?: string;
  employeeId?: string;
}

export interface BranchItem {
  id: string;
  _id?: string;
  name: string;
  code?: string;
  phone?: string;
  email?: string;
  openingTime: string;
  closingTime: string;
  isDefault?: boolean;
  status: string;
  address?: Record<string, string>;
}

export interface ServiceItem {
  id: string;
  _id?: string;
  name: string;
  code?: string;
  description?: string;
  price: number;
  discountPrice: number;
  durationMinutes: number;
  homeServiceAllowed?: boolean;
  features?: string[];
  highlights?: string;
  productsUsed?: string;
  imageUrl?: string;
  gallery?: string[];
  category?: { id: string; name: string; slug: string };
}

export interface PackageItem {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  originalPrice: number;
  discountPrice?: number;
  durationMinutes: number;
  validityDays: number;
  products?: string[];
  options?: string[];
  homeServiceAllowed?: boolean;
  services?: Array<{ id: string; name: string; quantity: number }>;
}

export interface OfferItem {
  id: string;
  _id?: string;
  name: string;
  serviceName?: string;
  description?: string;
  discountType: string;
  discountValue: number;
  minimumAmount?: number;
  serviceIds?: string[];
  includedServices?: Array<{
    id: string;
    name: string;
    imageUrl?: string;
    durationMinutes?: number;
    categoryName?: string;
    price: number;
    discountPrice?: number;
    effectivePrice: number;
  }>;
  servicesCount?: number;
  totalOriginalPrice?: number;
  discountAmount?: number;
  finalOfferPrice?: number;
  discountPercent?: number;
  validFrom?: string;
  validUntil?: string | null;
  isExpired?: boolean;
  isScheduled?: boolean;
  effectiveStatus?: string;
  status: string;
}

export interface StaffMember {
  id: string;
  _id?: string;
  name: string;
  email?: string;
  phone: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  skills?: string[];
  salary?: number;
  commissionRate?: number;
  businessVertical?: string;
  verticalRole?: string;
  dateOfBirth?: string;
  status: string;
}

export interface CustomerRecord {
  id: string;
  _id?: string;
  customerId?: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints?: number;
  totalVisits?: number;
  totalSpend?: number;
  status: string;
}

export interface ProductRecord {
  id: string;
  _id?: string;
  name: string;
  sku?: string;
  category?: string;
  brand?: string;
  costPrice?: number;
  sellingPrice: number;
  stockQuantity: number;
  minStockAlert?: number;
  status?: string;
}

export interface AppointmentRecord {
  id: string;
  _id?: string;
  appointmentNumber: string;
  serviceMode: string;
  date: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  durationMinutes: number;
  tokenNumber?: number;
  tokenDisplay?: string;
  chairOrStation?: string;
  queueStatus: string;
  status: string;
  totalAmount: number;
  paidAmount: number;
  servicesJson?: Array<{ id?: string; name: string; price?: number }>;
  customer?: { id: string; name: string; phone: string };
  staff?: { id: string; name: string; designation?: string };
  branch?: { id: string; name: string };
}

export interface StudentRecord {
  id: string;
  _id?: string;
  studentId?: string;
  name: string;
  phone: string;
  email?: string;
  course: string;
  batch?: string;
  vertical?: string;
  college?: string;
  degree?: string;
  projectAssigned?: string;
  githubRepo?: string;
  totalAmount?: number;
  paidAmount?: number;
  status: string;
  plan?: { name: string };
}

export interface EventCatalogRecord {
  id: string;
  _id?: string;
  itemType: 'EVENT' | 'PACKAGE' | string;
  name: string;
  category: string;
  categoryName?: string;
  description?: string;
  features?: string[];
  rate: number;
  discount: number;
  finalPrice: number;
  showPrice?: boolean;
  setupTime?: string;
  crewSize?: string;
  advanceRequired?: string;
  imageUrl?: string;
  includedServiceIds?: string[];
  includedServices?: any[];
  status: string;
}

export interface EventBookingRecord {
  id: string;
  _id?: string;
  bookingNumber: string;
  customerName: string;
  customerPhone: string;
  itemName: string;
  itemType: string;
  eventDate: string;
  paymentDate?: string;
  venue?: string;
  totalAmount: number;
  advancePaid: number;
  balanceAmount: number;
  paymentMode: string;
  status: string;
}

export interface ColonyRecord {
  id: string;
  _id?: string;
  name: string;
  location: string;
  totalPlots: number;
  availablePlots: number;
  bookedPlots: number;
  soldPlots: number;
  pricePerSqYd: number;
  reraRegistration?: string;
  approvedBy?: string;
  plots?: PlotRecord[];
}

export interface PlotRecord {
  id: string;
  _id?: string;
  colonyId: string;
  number: string;
  colonyName?: string;
  location?: string;
  biswa: number;
  sizeSqFt: number;
  price: number;
  roadWidth?: string;
  dimensions?: string;
  facing?: string;
  amenities?: string[];
  status: string;
}

export interface RentalFloorRecord {
  id: string;
  name: string;
  code: string;
  totalAreaSqFt: number;
  halls?: CommercialHallRecord[];
}

export interface CommercialHallRecord {
  id: string;
  title: string;
  floorName?: string;
  totalCarpetSqFt: number;
  monthlyRent: number;
  securityDeposit: number;
  locationSpecs?: string;
  amenities?: string[];
  contactPerson?: string;
  contactPhone?: string;
  status: string;
}

export interface SoftwareProjectRecord {
  id: string;
  name: string;
  categoryName?: string;
  services?: string[];
  description?: string;
  features?: string[];
  licenseType?: string;
  price: number;
  discount?: number;
  amcFee?: number;
  clientIndustry?: string;
  domainName?: string;
  hostingProvider?: string;
  redirectUrl?: string;
  imageUrl?: string;
  status: string;
}

export interface OtherCompanyServiceItem {
  id: string;
  name: string;
  price?: string;
  description?: string;
  image?: string;
}

export interface OtherCompanyRecord {
  id: string;
  slug: string;
  companyName: string;
  category: string;
  description?: string;
  address?: string;
  pincode?: string;
  state?: string;
  permanentLocation?: string;
  roadAndVillage?: string;
  landmark?: string;
  redirectUrl?: string;
  whatsappNumber?: string;
  contactPhone?: string;
  contactEmail?: string;
  officeHours?: string;
  mapEmbedUrl?: string;
  websiteTitle?: string;
  heroTagline?: string;
  heroHeading?: string;
  heroSubheading?: string;
  heroImage?: string;
  aboutTitle?: string;
  aboutDescription?: string;
  aboutImage?: string;
  aboutHighlights?: string[];
  registrationEnabled?: boolean;
  registrationTabLabel?: string;
  registrationTitle?: string;
  registrationDescription?: string;
  endpointPath?: string;
  apiEndpoint?: string;
  photos?: string[];
  servicesOffered?: OtherCompanyServiceItem[];
  showInDefaultServices?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface PlatformWebsiteData {
  tenant?: {
    id: string;
    name: string;
    slug: string;
    phone?: string;
    email?: string;
    address?: Record<string, string>;
    branding?: Record<string, string>;
  };
  website?: {
    businessName?: string;
    tagline?: string;
    heroHeading?: string;
    heroSubheading?: string;
    contactPhone?: string;
    whatsappPhone?: string;
    contactEmail?: string;
    address?: string;
    faqs?: Array<{ q: string; a: string }>;
  };
  otherCompanies?: OtherCompanyRecord[];
  branches?: BranchItem[];
  categories?: Array<{ id: string; name: string; slug: string; icon?: string }>;
  services?: ServiceItem[];
  packages?: PackageItem[];
  offers?: OfferItem[];
  staff?: StaffMember[];
  courses?: Array<{
    id: string;
    name: string;
    code?: string;
    category: string;
    duration: number;
    durationUnit?: string;
    fee: number;
    skills?: string[];
    vertical: string;
    description?: string;
  }>;
}

