export const BOOKING_STATUSES = [
  { value: 'ยืนยันคิวแล้ว', label: 'ยืนยันคิวแล้ว' },
  { value: 'รอมัดจำ', label: 'จองล็อกคิว (รอมัดจำ)' },
  { value: 'กำลังดำเนินการ', label: 'กำลังถ่าย/แต่งภาพ' },
  { value: 'ส่งงานครบแล้ว', label: 'ส่งงานครบแล้ว' },
] as const;

export const SHOOT_SLOTS = [
  { value: 'เต็มวัน (09:00-18:00)', label: 'เต็มวัน (09-18)' },
  { value: 'รอบเช้า (08:30-13:00)', label: 'รอบเช้า' },
  { value: 'รอบบ่าย (13:30-18:30)', label: 'รอบบ่าย' },
  { value: 'Outdoor เต็มวัน', label: 'Outdoor เต็มวัน' },
] as const;

export const PACKAGE_THEME_KEYS = ['gold', 'blush', 'mauve', 'amber', 'sage', 'slate'] as const;
export type PackageTheme = (typeof PACKAGE_THEME_KEYS)[number];

export const MILESTONE_KEYS = ['shoot', 'wedding', 'fitting', 'delivery'] as const;
export type MilestoneKey = (typeof MILESTONE_KEYS)[number];

export interface BookingPackage {
  id: string;
  name: string;
  short: string;
  defaultPrice: number;
  desc: string;
  theme: PackageTheme;
}

/** Dates are "YYYY-MM-DD", or empty when not set yet. */
export interface Booking {
  id: string;
  bookingCode: string;
  coupleName: string;
  phone: string;
  lineId: string;
  salesAE: string;
  /** Package id; the package itself may have been deleted since. */
  packageType: string;
  packagePrice: number;
  depositPaid: number;
  status: (typeof BOOKING_STATUSES)[number]['value'];
  fittingDate: string;
  shootDate: string;
  shootSlot: (typeof SHOOT_SLOTS)[number]['value'];
  studioSet: string;
  deliveryDate: string;
  weddingDate: string;
  venue: string;
  note: string;
}

export interface BookingData {
  /** Most shoots the studio takes in one day. */
  dailyShootQuota: number;
  packages: BookingPackage[];
  bookings: Booking[];
}

export const DEFAULT_QUOTA = 3;
export const MAX_QUOTA = 10;

export const PACKAGE_THEMES: Record<PackageTheme, { label: string; dot: string; badge: string }> = {
  gold: { label: 'แชมเปญโกลด์', dot: 'bg-champagne', badge: 'bg-cream text-goldDark border-champagne/40' },
  blush: { label: 'โรสบลัช', dot: 'bg-blush', badge: 'bg-blushSoft text-blush border-blush/25' },
  mauve: { label: 'ม่วงมูฟ', dot: 'bg-mauve', badge: 'bg-mauveSoft text-mauve border-mauve/25' },
  amber: { label: 'อำพันอุ่น', dot: 'bg-amberTone', badge: 'bg-amberSoft text-amberTone border-amberTone/30' },
  sage: { label: 'เขียวเซจ', dot: 'bg-sage', badge: 'bg-sageSoft text-sage border-sage/25' },
  slate: { label: 'ฟ้าสเลท', dot: 'bg-slateBlue', badge: 'bg-slateSoft text-slateBlue border-slateBlue/25' },
};

/** The dates of a booking that appear on the calendar. */
export const MILESTONES: Record<
  MilestoneKey,
  { label: string; short: string; dot: string; pill: string }
> = {
  shoot: {
    label: 'คิวถ่ายพรีเวดดิ้ง/สตู',
    short: 'วันถ่าย',
    dot: 'bg-blush',
    pill: 'bg-blushSoft text-blush border-blush/30',
  },
  wedding: {
    label: 'วันงานแต่งงานจริง',
    short: 'วันแต่งจริง',
    dot: 'bg-champagne',
    pill: 'bg-cream text-goldDark border-champagne/45',
  },
  fitting: {
    label: 'นัดฟิตติ้ง / ลองชุด',
    short: 'ฟิตติ้งชุด',
    dot: 'bg-mauve',
    pill: 'bg-mauveSoft text-mauve border-mauve/25',
  },
  delivery: {
    label: 'กำหนดส่งไฟล์ / อัลบั้ม',
    short: 'ส่งงาน',
    dot: 'bg-slateBlue',
    pill: 'bg-slateSoft text-slateBlue border-slateBlue/25',
  },
};

export const SEASON_LABELS = [
  'Peak Winter Season',
  'Peak · Valentine & CNY',
  'Mid · Wedding Fair',
  'Mid · Songkran',
  'Mid · Long Weekends',
  'Low · Studio Promo',
  'Low · เข้าพรรษา',
  'Low · Early Bird',
  'Prep for Peak Q4',
  'Opening Peak · ออกพรรษา',
  'High Peak Season',
  'Super Peak Season',
];
