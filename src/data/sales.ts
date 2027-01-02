import type { PackageTheme } from './bookings';

export const SALES_CHANNELS = [
  { value: 'LINE OA', label: 'LINE OA' },
  { value: 'Walk-in หน้าร้าน', label: 'Walk-in หน้าร้าน' },
  { value: 'Facebook / IG Ads', label: 'Facebook / IG Ads' },
  { value: 'Wedding Fair', label: 'Wedding Fair' },
  { value: 'ลูกค้าเก่าแนะนำ', label: 'ลูกค้าเก่าแนะนำ' },
] as const;

export const PAYOUT_STATUSES = [
  { value: 'รอตัดรอบ', label: 'รอตัดรอบ' },
  { value: 'อนุมัติจ่าย', label: 'อนุมัติจ่ายแล้ว' },
  { value: 'จ่ายแล้ว', label: 'โอนจ่ายแล้ว' },
] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number]['value'];

/** What commission is a share of: the money received, or the full contract value. */
export const COMMISSION_BASES = ['collected', 'contract'] as const;
export type CommissionBasis = (typeof COMMISSION_BASES)[number];

/** Highest commission rate that can be entered, in percent. */
export const MAX_RATE = 50;

// The field names match the backup files of the earlier sales calendar, so those can be imported.

export interface Salesperson {
  id: string;
  name: string;
  role: string;
  monthlyTarget: number;
  /** Usual commission rate in percent. */
  baseRate: number;
  /** Paid on top in a month whose sales reach the target. */
  targetBonus: number;
  theme: PackageTheme;
}

export interface Deal {
  id: string;
  code: string;
  date: string;
  /** Salesperson id; that person may have been deleted since. */
  spId: string;
  couple: string;
  /** These two are missing on deals of the earlier sales calendar. */
  phone?: string;
  lineId?: string;
  /** Name of the package, or whatever else was sold. */
  pkg: string;
  /** Id of the booking package; empty or missing when something else was sold. */
  packageType?: string;
  channel: (typeof SALES_CHANNELS)[number]['value'];
  dealValue: number;
  paidAmount: number;
  /** Commission rate of this deal in percent. */
  rate: number;
  payoutStatus: PayoutStatus;
  note: string;
}

export interface SalesSettings {
  commBasis: CommissionBasis;
  /** Day of the month on which commission is closed. */
  cutoffDay: number;
}

export interface SalesData extends SalesSettings {
  salespeople: Salesperson[];
  deals: Deal[];
}

export const DEFAULT_SALES_SETTINGS: SalesSettings = { commBasis: 'collected', cutoffDay: 25 };
