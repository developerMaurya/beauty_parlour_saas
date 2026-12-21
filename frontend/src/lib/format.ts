export const KASHI_HQ = {
  brandName: 'Kashi Service',
  founderName: 'Er. RB Maurya',
  founderRole: 'Founder & Managing Director',
  foundedYear: '2011',
  legacyLabel: 'Est. Since 2011 • 15+ Years of Trust',
  shortAddress: 'Nai Bazzar, Sarnath, Varanasi',
  fullAddress: 'Nai Bazzar, Sarnath, Varanasi, Uttar Pradesh — 221007',
  phoneDisplay: '+91 76519 72973',
  phoneRaw: '7651972973',
  telHref: 'tel:+917651972973',
  whatsappHref: 'https://wa.me/917651972973?text=Namaste%20Kashi%20Service%2C%20I%20would%20like%20assistance.',
  email: 'errbmaurya@gmail.com',
  socials: {
    facebook: 'https://www.facebook.com/kashiservice',
    instagram: 'https://www.instagram.com/kashiservice',
    youtube: 'https://www.youtube.com/@kashiserviceblogs',
    youtubeLabel: 'Kashi Service Blogs',
    linkedin: 'https://www.linkedin.com/company/kashiservice',
  },
} as const;

export const ALL_SERVICE_VERTICALS = [
  { value: 'parlour', label: 'Golden Beauty Parlour & Academy', href: '/golden-beauty' },
  { value: 'events', label: 'Jay Gurudev Events & Stage Decor', href: '/events' },
  { value: 'plotting', label: 'KashiPlot Real Estate (Plotting & Lands)', href: '/plotting' },
  { value: 'rent', label: 'House, Office Rent & Bijli Meter', href: '/rent' },
  { value: 'software', label: 'RB Software & Computer Institute', href: '/software' },
  { value: 'electronics', label: 'Electronics, Electrical & Solar Shop', href: '/electronics' },
  { value: 'construction', label: 'Building Construction Consultancy', href: '/construction' },
  { value: 'videography', label: 'Photography, Videography & Drone', href: '/videography' },
  { value: 'car-booking', label: 'Car Booking & Baraat Fleet', href: '/car-booking' },
] as const;

/**
 * Safely parses plain numbers, numeric strings, or serialized Prisma Decimal objects.
 */
export function parseSafeNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = Number(value.replace(/[₹,\s]/g, ''));
    return Number.isFinite(cleaned) ? cleaned : 0;
  }
  if (value && typeof value === 'object') {
    const anyVal = value as Record<string, any>;
    if (typeof anyVal.toNumber === 'function') {
      const n = Number(anyVal.toNumber());
      return Number.isFinite(n) ? n : 0;
    }
    if (Array.isArray(anyVal.d) && typeof anyVal.e === 'number') {
      const sign = anyVal.s === -1 ? -1 : 1;
      const digits = anyVal.d.map((part: number, idx: number) =>
        idx === 0 ? String(part) : String(part).padStart(7, '0'),
      ).join('');
      const intDigits = anyVal.e + 1;
      const str =
        intDigits <= 0
          ? `0.${'0'.repeat(Math.abs(intDigits))}${digits}`
          : digits.length <= intDigits
            ? `${digits}${'0'.repeat(intDigits - digits.length)}`
            : `${digits.slice(0, intDigits)}.${digits.slice(intDigits)}`;
      const n = Number(str) * sign;
      return Number.isFinite(n) ? n : 0;
    }
  }
  return 0;
}

/**
 * Returns formatted INR price if strictly > 0; returns null when admin did not set a price.
 */
export function formatOptionalPrice(primary: unknown, fallback?: unknown): string | null {
  const p = parseSafeNumber(primary);
  if (p > 0) return `₹${Math.round(p).toLocaleString('en-IN')}`;
  const f = parseSafeNumber(fallback);
  if (f > 0) return `₹${Math.round(f).toLocaleString('en-IN')}`;
  return null;
}

/**
 * Resolves regular MRP / Price vs Offer / Discounted Price uniformly so entered prices are always visible.
 */
export function resolveServicePricing(
  priceInput: unknown,
  discountPriceInput?: unknown,
  originalPriceInput?: unknown,
) {
  const basePrice = Math.max(0, parseSafeNumber(priceInput));
  const discPrice = Math.max(0, parseSafeNumber(discountPriceInput));
  const origMrp = Math.max(0, parseSafeNumber(originalPriceInput));

  const mrpCandidate = origMrp > 0 ? Math.max(origMrp, basePrice) : basePrice;
  const hasRealDiscount = discPrice > 0 && mrpCandidate > 0 && discPrice < mrpCandidate;

  const finalPrice = hasRealDiscount
    ? discPrice
    : basePrice > 0
      ? basePrice
      : discPrice;
  const regularPrice = hasRealDiscount
    ? mrpCandidate
    : origMrp > finalPrice
      ? origMrp
      : 0;
  const extraPrice = discPrice > basePrice && basePrice > 0 ? discPrice : 0;
  const savingsAmount = regularPrice > finalPrice && finalPrice > 0 ? Math.round(regularPrice - finalPrice) : 0;
  const savingsPercent = savingsAmount > 0 && regularPrice > 0 ? Math.round((savingsAmount / regularPrice) * 100) : 0;

  return {
    finalPrice,
    regularPrice,
    extraPrice,
    savingsAmount,
    savingsPercent,
    hasDiscount: savingsAmount > 0,
    finalLabel: finalPrice > 0 ? `₹${Math.round(finalPrice).toLocaleString('en-IN')}` : null,
    regularLabel: regularPrice > 0 ? `₹${Math.round(regularPrice).toLocaleString('en-IN')}` : null,
    extraLabel: extraPrice > 0 ? `₹${Math.round(extraPrice).toLocaleString('en-IN')}` : null,
  };
}
