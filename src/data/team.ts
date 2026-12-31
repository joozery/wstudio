export const DEPARTMENT_KEYS = ['photo', 'video', 'mua', 'stylist', 'coord'] as const;
export type DepartmentKey = (typeof DEPARTMENT_KEYS)[number];

export const JOB_TYPE_OPTIONS = [
  { value: 'wedding', label: 'วันงานแต่งงานจริง (Wedding Day)' },
  { value: 'prewedding', label: 'ถ่ายพรีเวดดิ้ง (Pre-Wedding)' },
  { value: 'fitting', label: 'ฟิตติ้ง / ลองชุด (Gown Fitting)' },
  { value: 'studio', label: 'ถ่ายสตูดิโอ / Lookbook / ประชุมทีม' },
] as const;
export type JobType = (typeof JOB_TYPE_OPTIONS)[number]['value'];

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
  dept: DepartmentKey;
  type: (typeof STAFF_TYPES)[number]['value'];
  phone: string;
}

export interface Job {
  id: string;
  date: string;
  time: string;
  title: string;
  jobType: JobType;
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
}

export const DEPARTMENTS: Record<
  DepartmentKey,
  { label: string; short: string; color: string; soft: string }
> = {
  photo: { label: 'ทีมถ่ายภาพ (Photo)', short: 'ถ่ายภาพ', color: 'bg-blush', soft: 'bg-blushSoft text-blush border-blush/25' },
  video: { label: 'ทีมวิดีโอ (Cinema)', short: 'วิดีโอ', color: 'bg-slateBlue', soft: 'bg-slateSoft text-slateBlue border-slateBlue/25' },
  mua: { label: 'ช่างแต่งหน้า-ทำผม (MUA)', short: 'แต่งหน้า', color: 'bg-mauve', soft: 'bg-mauveSoft text-mauve border-mauve/25' },
  stylist: { label: 'สไตลิสต์ & ดูแลชุด', short: 'สไตลิสต์/ชุด', color: 'bg-amberTone', soft: 'bg-amberSoft text-amberTone border-amberTone/30' },
  coord: { label: 'ฝ่ายขาย & ประสานงาน', short: 'AE/ประสานงาน', color: 'bg-sage', soft: 'bg-sageSoft text-sage border-sage/25' },
};

export const JOB_TYPES: Record<
  JobType,
  { label: string; short: string; bar: string; pill: string; dot: string }
> = {
  wedding: { label: 'วันงานแต่งจริง', short: 'งานแต่ง', bar: 'bg-champagne text-white', pill: 'bg-cream text-goldDark border-champagne/40', dot: 'bg-champagne' },
  prewedding: { label: 'ถ่ายพรีเวดดิ้ง', short: 'พรีเวดดิ้ง', bar: 'bg-blush text-white', pill: 'bg-blushSoft text-blush border-blush/25', dot: 'bg-blush' },
  fitting: { label: 'ฟิตติ้ง / ลองชุด', short: 'ฟิตติ้ง', bar: 'bg-mauve text-white', pill: 'bg-mauveSoft text-mauve border-mauve/25', dot: 'bg-mauve' },
  studio: { label: 'สตูดิโอ / ประชุม', short: 'สตูดิโอ', bar: 'bg-sage text-white', pill: 'bg-sageSoft text-sage border-sage/25', dot: 'bg-sage' },
};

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
