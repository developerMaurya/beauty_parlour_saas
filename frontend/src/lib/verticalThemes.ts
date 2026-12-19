export type VerticalThemeId =
  | 'kashi'
  | 'golden-beauty'
  | 'events'
  | 'plotting'
  | 'rent'
  | 'software'
  | 'electronics'
  | 'construction'
  | 'videography'
  | 'car-booking';

export interface VerticalNavItem {
  label: string;
  href: string;
  exact?: boolean;
}

export interface VerticalSubServiceItem {
  label: string;
  sub: string;
  href: string;
}

export interface VerticalBrandTheme {
  id: VerticalThemeId;
  basePath: string;
  brandName: string;
  shortTag: string;
  tagline: string;
  accentHex: string;
  accentSecondaryHex: string;
  headerBgHex: string;
  headerSurfaceHex: string;
  heroGradient: string;
  canvasBgHex: string;
  borderTintHex: string;
  badgeTextHex: string;
  ctaBgHex: string;
  ctaTextHex: string;
  menuItems: VerticalNavItem[];
  subServices: VerticalSubServiceItem[];
  ctaLabel: string;
  ctaHref: string;
}

export const VERTICAL_THEMES: Record<VerticalThemeId, VerticalBrandTheme> = {
  kashi: {
    id: 'kashi',
    basePath: '/',
    brandName: 'Kashi Service',
    shortTag: '9-Vertical Group',
    tagline: 'Multi-Vertical Varanasi Ecosystem',
    accentHex: '#09090B',
    accentSecondaryHex: '#C9A45C',
    headerBgHex: '#09090B',
    headerSurfaceHex: '#FFFFFF',
    heroGradient: 'linear-gradient(135deg, #09090B 0%, #18181B 52%, #27221B 100%)',
    canvasBgHex: '#F8F5F0',
    borderTintHex: '#E6E0D5',
    badgeTextHex: '#09090B',
    ctaBgHex: '#09090B',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Home', href: '/', exact: true },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    subServices: [],
    ctaLabel: 'Book Slot',
    ctaHref: '/book',
  },
  'golden-beauty': {
    id: 'golden-beauty',
    basePath: '/golden-beauty',
    brandName: 'Golden Beauty Parlour',
    shortTag: 'Bridal Studio & Academy',
    tagline: 'Couture Makeup • Hair • Cosmetology Academy',
    accentHex: '#9D174D',
    accentSecondaryHex: '#D97706',
    headerBgHex: '#250714',
    headerSurfaceHex: '#FFFBFD',
    heroGradient: 'linear-gradient(135deg, #1E0510 0%, #500C28 54%, #18080D 100%)',
    canvasBgHex: '#FDF9FB',
    borderTintHex: '#F3D4E2',
    badgeTextHex: '#831843',
    ctaBgHex: '#9D174D',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Parlour Home', href: '/golden-beauty', exact: true },
      { label: 'Bridal Packages', href: '/golden-beauty/packages' },
      { label: 'Beauty Academy', href: '/golden-beauty/academy' },
      { label: 'Gallery & Queue', href: '/golden-beauty/gallery' },
    ],
    subServices: [
      { label: 'Makeup Studio (Bridal, Party & Engagement)', sub: 'HD, Airbrush & Glam lookbooks', href: '/golden-beauty/services?category=Makeup%20Studio' },
      { label: 'Hair Cutting & Styling (U-Cut, V-Cut, Layer)', sub: 'Precision cuts, Keratin & Balayage', href: '/golden-beauty/services?category=Hair%20Cutting%20%26%20Styling' },
      { label: 'Skin, Body Massage & Spa Pedicure', sub: '24K HydraFacial, Aroma Massage & Nails', href: '/golden-beauty/services?category=Skin%2C%20Massage%20%26%20Pedicure' },
      { label: 'Nail Extension, Lens Setting & Ear Piercing', sub: 'Gel Nails, Contact Lens & Sterile Piercing', href: '/golden-beauty/services?category=Nails%2C%20Lens%20Setting%20%26%20Ear%20Piercing' },
      { label: 'Doorstep Home Visit Salon', sub: 'Verified artists at your venue', href: '/golden-beauty/services?category=HOME' },
      { label: 'All Bridal & Pre-Bridal Packages', sub: 'Curated wedding & family combos', href: '/golden-beauty/packages' },
    ],
    ctaLabel: 'Book Parlour Slot',
    ctaHref: '/book?vertical=parlour',
  },
  events: {
    id: 'events',
    basePath: '/events',
    brandName: 'Jay Gurudev Events',
    shortTag: 'Stage & Productions',
    tagline: 'Royal Mandaps • Truss Lighting • Sound & FX',
    accentHex: '#B45309',
    accentSecondaryHex: '#4338CA',
    headerBgHex: '#0B0F26',
    headerSurfaceHex: '#FDFBF7',
    heroGradient: 'linear-gradient(135deg, #090D24 0%, #1E1B4B 54%, #181024 100%)',
    canvasBgHex: '#FAF9F5',
    borderTintHex: '#F3DFB1',
    badgeTextHex: '#92400E',
    ctaBgHex: '#B45309',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Events Home', href: '/events', exact: true },
      { label: 'Stage Packages', href: '/events/packages' },
      { label: 'Stage Gallery', href: '/events/gallery' },
      { label: 'Book Event', href: '/events/book' },
    ],
    subServices: [
      { label: 'Aadiyogi & Theme Stages', sub: 'Signature 3D royal stage structures', href: '/events/services' },
      { label: 'Vedic Crystal & Floral Mandaps', sub: 'Custom bridal entry tunnels & decor', href: '/events/services' },
      { label: 'JBL Concert Sound & Truss DJ', sub: 'Full-scale audio & warm lighting rigs', href: '/events/services' },
      { label: 'Cold Pyro, Fog & VIP Crew', sub: 'Trained supervisors & SFX effects', href: '/events/packages' },
    ],
    ctaLabel: 'Reserve Event Date',
    ctaHref: '/events/book',
  },
  plotting: {
    id: 'plotting',
    basePath: '/plotting',
    brandName: 'KashiPlot Realty',
    shortTag: 'VDA Freehold Townships',
    tagline: 'Gated Colonies • Corner Plots • Clear Registry',
    accentHex: '#047857',
    accentSecondaryHex: '#10B981',
    headerBgHex: '#022C22',
    headerSurfaceHex: '#F7FCFA',
    heroGradient: 'linear-gradient(135deg, #022C22 0%, #065F46 54%, #091E19 100%)',
    canvasBgHex: '#F5FAF8',
    borderTintHex: '#BCEBD6',
    badgeTextHex: '#065F46',
    ctaBgHex: '#047857',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Townships Home', href: '/plotting', exact: true },
      { label: 'EMI & Registry', href: '/plotting/calculator' },
      { label: 'Site Cab Visit', href: '/plotting/visit' },
    ],
    subServices: [
      { label: 'Residential Freehold Plots', sub: '30ft–40ft blacktop colony roads', href: '/plotting/colonies' },
      { label: 'Commercial Corner Highway Plots', sub: 'Prime Ring Road & Nai Bazzar access', href: '/plotting/colonies' },
      { label: 'Plot Area & EMI Estimator', sub: '0% flexible installment plans', href: '/plotting/calculator' },
      { label: 'Khatauni & Registry Audit', sub: 'Complimentary cab site inspection', href: '/plotting/visit' },
    ],
    ctaLabel: 'Book Plot Visit',
    ctaHref: '/plotting/visit',
  },
  rent: {
    id: 'rent',
    basePath: '/rent',
    brandName: 'Kashi Commercial Spaces',
    shortTag: 'Floors & Smart Bijli',
    tagline: 'Showrooms • IT Suites • Sub-Meter Billing',
    accentHex: '#0E7490',
    accentSecondaryHex: '#06B6D4',
    headerBgHex: '#081C28',
    headerSurfaceHex: '#F6FCFD',
    heroGradient: 'linear-gradient(135deg, #081C28 0%, #0F3B4C 54%, #091218 100%)',
    canvasBgHex: '#F5FBFC',
    borderTintHex: '#B8E8F2',
    badgeTextHex: '#155E75',
    ctaBgHex: '#0E7490',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Rent Home', href: '/rent', exact: true },
      { label: 'Bijli Sub-Meter', href: '/rent/bijli-meter' },
      { label: 'Apply Lease', href: '/rent/apply' },
    ],
    subServices: [
      { label: 'Ground Floor Glass Showrooms', sub: 'Main highway facing retail fronts', href: '/rent/spaces' },
      { label: 'IT & Corporate Office Suites', sub: 'Fiber internet + 24x7 DG backup', href: '/rent/spaces' },
      { label: 'Transparent Bijli Meter Calc', sub: 'Verify old/new readings & tariff', href: '/rent/bijli-meter' },
      { label: 'Zero-Brokerage Online Lease', sub: 'Submit company move-in online', href: '/rent/apply' },
    ],
    ctaLabel: 'Apply Lease Online',
    ctaHref: '/rent/apply',
  },
  software: {
    id: 'software',
    basePath: '/software',
    brandName: 'RB Software & Academy',
    shortTag: 'SaaS & Tech Institute',
    tagline: 'Next.js Platforms • NestJS Cloud • Coding Batches',
    accentHex: '#4338CA',
    accentSecondaryHex: '#0EA5E9',
    headerBgHex: '#07071E',
    headerSurfaceHex: '#F8F9FF',
    heroGradient: 'linear-gradient(135deg, #07071E 0%, #1E1B5E 54%, #0B1120 100%)',
    canvasBgHex: '#F6F7FF',
    borderTintHex: '#D1D8FC',
    badgeTextHex: '#3730A3',
    ctaBgHex: '#4338CA',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Software Home', href: '/software', exact: true },
      { label: 'Live SaaS Builds', href: '/software/projects' },
      { label: 'Tech Academy', href: '/software/courses' },
      { label: 'Get Quote', href: '/software/quote' },
    ],
    subServices: [
      { label: 'Custom SaaS & Web Platforms', sub: 'Next.js TypeScript & Enterprise UI', href: '/software/projects' },
      { label: 'NestJS & PostgreSQL Cloud APIs', sub: 'High-throughput indexed backends', href: '/software/services' },
      { label: 'Android, iOS & POS Billing Apps', sub: 'Cross-platform mobile apps & ERPs', href: '/software/services' },
      { label: 'B.Tech / BCA Live Internships', sub: 'Production coding cohorts & jobs', href: '/software/courses' },
    ],
    ctaLabel: 'Start Tech Build',
    ctaHref: '/software/quote',
  },
  electronics: {
    id: 'electronics',
    basePath: '/electronics',
    brandName: 'KashiVolt Electronics & Solar',
    shortTag: 'AC • Inverter • Solar',
    tagline: 'GST Showroom • Repairs • PM Surya Ghar Solar',
    accentHex: '#B45309',
    accentSecondaryHex: '#10B981',
    headerBgHex: '#0E131D',
    headerSurfaceHex: '#FFFDF8',
    heroGradient: 'linear-gradient(135deg, #0E131D 0%, #2C2108 54%, #090D16 100%)',
    canvasBgHex: '#FCFBF7',
    borderTintHex: '#F5E0B5',
    badgeTextHex: '#92400E',
    ctaBgHex: '#B45309',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Showroom Home', href: '/electronics', exact: true },
      { label: 'Appliance Repairs', href: '/electronics/repairs' },
      { label: 'PM Solar Calc', href: '/electronics/solar' },
    ],
    subServices: [
      { label: 'Split ACs, Inverters & Appliances', sub: 'Live GST pricing & warranty stock', href: '/electronics/products' },
      { label: 'Technician Repair Job Desk', sub: 'Same-day doorstep repair dispatch', href: '/electronics/repairs' },
      { label: 'PM Surya Ghar Rooftop Solar', sub: '1kW–10kW subsidy calculator & survey', href: '/electronics/solar' },
    ],
    ctaLabel: 'Order / Book Repair',
    ctaHref: '/electronics/repairs',
  },
  construction: {
    id: 'construction',
    basePath: '/construction',
    brandName: 'Kashi BuildCraft Studio',
    shortTag: 'Vastu & Turnkey BOQ',
    tagline: '2D/3D Elevations • Material Rates • Site Supervision',
    accentHex: '#C2410C',
    accentSecondaryHex: '#2563EB',
    headerBgHex: '#0C172B',
    headerSurfaceHex: '#F8FBFF',
    heroGradient: 'linear-gradient(135deg, #0C172B 0%, #172554 54%, #1A1410 100%)',
    canvasBgHex: '#F6F9FC',
    borderTintHex: '#FCD6BB',
    badgeTextHex: '#9A3412',
    ctaBgHex: '#C2410C',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Build Home', href: '/construction', exact: true },
      { label: 'BOQ Estimator', href: '/construction/estimator' },
      { label: 'Site Inspection', href: '/construction/visit' },
    ],
    subServices: [
      { label: '2D Vastu Plans & 3D Elevations', sub: 'Authority-compliant home designs', href: '/construction/packages' },
      { label: 'Cement, TMT Steel & Sand Rates', sub: 'Live Varanasi benchmark rates', href: '/construction/packages' },
      { label: 'Instant BOQ Cost Estimator', sub: 'Exact material & turnkey budget', href: '/construction/estimator' },
      { label: 'Engineer Site Supervision Audit', sub: '12-stage floor quality inspection', href: '/construction/visit' },
    ],
    ctaLabel: 'Book Site Inspection',
    ctaHref: '/construction/visit',
  },
  videography: {
    id: 'videography',
    basePath: '/videography',
    brandName: 'Kashi Cinema 4K & Drone',
    shortTag: 'Wedding Films & Reels',
    tagline: 'Sony 4K Cinema • FPV Drone • Canvera Albums',
    accentHex: '#BE123C',
    accentSecondaryHex: '#F43F5E',
    headerBgHex: '#12080C',
    headerSurfaceHex: '#FFF9FB',
    heroGradient: 'linear-gradient(135deg, #09090B 0%, #4C0519 54%, #11090E 100%)',
    canvasBgHex: '#FDF8FA',
    borderTintHex: '#FBC7D2',
    badgeTextHex: '#9F1239',
    ctaBgHex: '#BE123C',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Cinema Home', href: '/videography', exact: true },
      { label: 'Portfolio Reels', href: '/videography/portfolio' },
      { label: 'Reserve Date', href: '/videography/book' },
    ],
    subServices: [
      { label: '4K Candid Wedding Films', sub: 'Multi-cam Sony cinema & trailers', href: '/videography/packages' },
      { label: 'FPV & 4K Aerial Drone Shoots', sub: 'Pre-wedding & baraat sky shots', href: '/videography/packages' },
      { label: 'Premium Canvera Print Albums', sub: 'Curated glossy wedding photobooks', href: '/videography/portfolio' },
    ],
    ctaLabel: 'Reserve Shoot Date',
    ctaHref: '/videography/book',
  },
  'car-booking': {
    id: 'car-booking',
    basePath: '/car-booking',
    brandName: 'Kashi Royal Fleet',
    shortTag: 'Dulha Cars & Convoys',
    tagline: 'Floral Dulha Sedans • Baraat SUVs • Highway Dispatch',
    accentHex: '#991B1B',
    accentSecondaryHex: '#D97706',
    headerBgHex: '#1F080C',
    headerSurfaceHex: '#FFF9F8',
    heroGradient: 'linear-gradient(135deg, #1F080C 0%, #58111D 54%, #110B09 100%)',
    canvasBgHex: '#FDF8F7',
    borderTintHex: '#F7C9C9',
    badgeTextHex: '#991B1B',
    ctaBgHex: '#991B1B',
    ctaTextHex: '#FFFFFF',
    menuItems: [
      { label: 'Fleet Home', href: '/car-booking', exact: true },
      { label: 'Convoy Planner', href: '/car-booking/convoy' },
      { label: 'Book Fleet', href: '/car-booking/book' },
    ],
    subServices: [
      { label: 'Luxury Dulha Sedans (Decorated)', sub: 'Fresh floral ribbon wedding trim', href: '/car-booking/fleet' },
      { label: 'Baraat Scorpio & Innova Convoys', sub: 'Uniformed chauffeurs & AC fleet', href: '/car-booking/convoy' },
      { label: 'Tempo Travellers & Pickup Carriers', sub: 'Family & event logistics transport', href: '/car-booking/book' },
    ],
    ctaLabel: 'Dispatch Baraat Fleet',
    ctaHref: '/car-booking/book',
  },
};

export const CLOUDFLARE_VERTICAL_IMAGES = {
  BEAUTY: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
  EVENTS: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/50754a7d-2367-4048-c54a-45ea04b49200/l',
  PLOTTING: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/9bb4fad1-4c16-4dd7-e2e7-f95e0e02f000/l',
  RENT: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/ff91d0ed-fd38-47d5-2415-daad012c1900/l',
  SOFTWARE: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l',
  ELECTRONICS: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e4b047c7-69d8-426a-ecd0-68cd8f660900/l',
  VIDEOGRAPHY: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/add108d0-702c-4591-4174-27634ca28800/l',
  CAR_BOOKING: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e880456c-eadd-42e4-6b87-90eefcb6a000/l',
  CONSTRUCTION: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/edb97fb8-aa07-4c99-3597-16f783f1ec00/l',
} as const;

export function getVerticalTheme(pathname?: string | null): VerticalBrandTheme {
  if (!pathname) return VERTICAL_THEMES.kashi;
  const keys: VerticalThemeId[] = [
    'golden-beauty',
    'events',
    'plotting',
    'rent',
    'software',
    'electronics',
    'construction',
    'videography',
    'car-booking',
  ];
  for (const key of keys) {
    if (pathname === `/${key}` || pathname.startsWith(`/${key}/`)) {
      return VERTICAL_THEMES[key];
    }
  }
  return VERTICAL_THEMES.kashi;
}
