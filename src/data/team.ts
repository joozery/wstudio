/** Colors for the departments and job types added by the team. */
export const LABEL_COLORS = {
  teal: { dot: 'bg-teal-600', soft: 'bg-teal-50 text-teal-700 border-teal-600/25', bar: 'bg-teal-600 text-white' },
  indigo: { dot: 'bg-indigo-500', soft: 'bg-indigo-50 text-indigo-700 border-indigo-500/25', bar: 'bg-indigo-500 text-white' },
  orange: { dot: 'bg-orange-500', soft: 'bg-orange-50 text-orange-700 border-orange-500/25', bar: 'bg-orange-600 text-white' },
  pink: { dot: 'bg-pink-500', soft: 'bg-pink-50 text-pink-700 border-pink-500/25', bar: 'bg-pink-500 text-white' },
  lime: { dot: 'bg-lime-600', soft: 'bg-lime-50 text-lime-700 border-lime-600/25', bar: 'bg-lime-700 text-white' },
  stone: { dot: 'bg-stone-500', soft: 'bg-stone-100 text-stone-700 border-stone-500/25', bar: 'bg-stone-500 text-white' },
} as const;
export type LabelColor = keyof typeof LABEL_COLORS;
export const LABEL_COLOR_KEYS = Object.keys(LABEL_COLORS) as LabelColor[];

/** A department or job type added by the team, next to the built-in ones. */
export interface CustomLabel {
  id: string;
  name: string;
  color: LabelColor;
}

export const JOB_STATUSES = [
  { value: 'คอนเฟิร์มแล้ว', label: 'คอนเฟิร์มแล้ว (มัดจำแล้ว)' },
  { value: 'จองล็อกคิว', label: 'จองล็อกคิวชั่วคราว' },
  { value: 'VIP / ด่วน', label: 'VIP / ดูแลพิเศษ' },
  { value: 'เสร็จสิ้น', label: 'ดำเนินการเสร็จสิ้น' },
] as const;

export const LEAVE_TYPES = [
  { value: 'หยุดประจำสัปดาห์', label: 'หยุดประจำสัปดาห์' },
  { value: 'ลาพักร้อน', label: 'ลาพักร้อน' },
  { value: 'ลากิจ / ลาป่วย', label: 'ลากิจ / ลาป่วย' },
  { value: 'ติดคิวภายนอก', label: 'ฟรีแลนซ์ติดคิวอื่น' },
] as const;

export const STAFF_TYPES = [
  { value: 'ประจำ', label: 'พนักงานประจำ' },
  { value: 'ฟรีแลนซ์', label: 'ฟรีแลนซ์ (Outsource)' },
] as const;

export interface Staff {
  id: string;
  nickname: string;
  role: string;
  /** Id of a built-in or added department. */
  dept: string;
  type: (typeof STAFF_TYPES)[number]['value'];
  phone: string;
}

export interface Job {
  id: string;
  date: string;
  time: string;
  title: string;
  /** Id of a built-in or added job type. */
  jobType: string;
  status: (typeof JOB_STATUSES)[number]['value'];
  location: string;
  staffIds: string[];
  note: string;
}

export interface Leave {
  id: string;
  staffId: string;
  date: string;
  leaveType: (typeof LEAVE_TYPES)[number]['value'];
  note: string;
}

export interface TeamData {
  staff: Staff[];
  jobs: Job[];
  leaves: Leave[];
  /** Only the added ones; see `getDepartments` and `getJobTypes` for all of them. */
  departments: CustomLabel[];
  jobTypes: CustomLabel[];
}

export interface Department {
  id: string;
  label: string;
  short: string;
  color: string;
  soft: string;
}

export const BUILT_IN_DEPARTMENTS: Department[] = [
  { id: 'photo', label: 'ทีมถ่ายภาพ (Photo)', short: 'ถ่ายภาพ', color: 'bg-blush', soft: 'bg-blushSoft text-blush border-blush/25' },
  { id: 'video', label: 'ทีมวิดีโอ (Cinema)', short: 'วิดีโอ', color: 'bg-slateBlue', soft: 'bg-slateSoft text-slateBlue border-slateBlue/25' },
  { id: 'mua', label: 'ช่างแต่งหน้า-ทำผม (MUA)', short: 'แต่งหน้า', color: 'bg-mauve', soft: 'bg-mauveSoft text-mauve border-mauve/25' },
  { id: 'stylist', label: 'สไตลิสต์ & ดูแลชุด', short: 'สไตลิสต์/ชุด', color: 'bg-amberTone', soft: 'bg-amberSoft text-amberTone border-amberTone/30' },
  { id: 'coord', label: 'ฝ่ายขาย & ประสานงาน', short: 'AE/ประสานงาน', color: 'bg-sage', soft: 'bg-sageSoft text-sage border-sage/25' },
];

export interface JobType {
  id: string;
  label: string;
  /** Longer name, for the choices in the form. */
  option: string;
  bar: string;
  pill: string;
  dot: string;
}

export const BUILT_IN_JOB_TYPES: JobType[] = [
  { id: 'wedding', label: 'วันงานแต่งจริง', option: 'วันงานแต่งงานจริง (Wedding Day)', bar: 'bg-champagne text-white', pill: 'bg-cream text-goldDark border-champagne/40', dot: 'bg-champagne' },
  { id: 'prewedding', label: 'ถ่ายพรีเวดดิ้ง', option: 'ถ่ายพรีเวดดิ้ง (Pre-Wedding)', bar: 'bg-blush text-white', pill: 'bg-blushSoft text-blush border-blush/25', dot: 'bg-blush' },
  { id: 'fitting', label: 'ฟิตติ้ง / ลองชุด', option: 'ฟิตติ้ง / ลองชุด (Gown Fitting)', bar: 'bg-mauve text-white', pill: 'bg-mauveSoft text-mauve border-mauve/25', dot: 'bg-mauve' },
  { id: 'studio', label: 'สตูดิโอ / ประชุม', option: 'ถ่ายสตูดิโอ / Lookbook / ประชุมทีม', bar: 'bg-sage text-white', pill: 'bg-sageSoft text-sage border-sage/25', dot: 'bg-sage' },
];

export const SEASON_LABELS = [
  'Peak Wedding Season',
  'Peak · Valentine & CNY',
  'Mid · Wedding Fair',
  'Mid · Songkran',
  'Mid · Long Weekends',
  'Low · Maintenance',
  'Low · เข้าพรรษา',
  'Low · New Collection',
  'Prep for Peak Q4',
  'Opening Peak · ออกพรรษา',
  'High Peak Season',
  'Super Peak & Year-End',
];
