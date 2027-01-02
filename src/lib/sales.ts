import { PACKAGE_THEMES } from "@/data/bookings";
import { MONTHS_META } from "@/data/calendar";
import {
  PAYOUT_STATUSES,
  type CommissionBasis,
  type Deal,
  type PayoutStatus,
  type SalesData,
  type Salesperson,
} from "@/data/sales";
import { daysInMonth, monthPrefix, parseDate } from "./dates";
import { downloadCsv, type CsvColumn } from "./files";

export const PAYOUT_BADGES: Record<PayoutStatus, string> = {
  รอตัดรอบ: "bg-amberSoft text-amberTone",
  อนุมัติจ่าย: "bg-slateSoft text-slateBlue",
  จ่ายแล้ว: "bg-sageSoft text-sage",
};

export const commissionBase = (
  deal: Pick<Deal, "paidAmount" | "dealValue">,
  basis: CommissionBasis,
) => (basis === "collected" ? deal.paidAmount : deal.dealValue);

/** In whole baht. */
export const getCommission = (
  deal: Pick<Deal, "paidAmount" | "dealValue" | "rate">,
  basis: CommissionBasis,
) => Math.round(commissionBase(deal, basis) * (deal.rate / 100));

const MONTHS = MONTHS_META.map((_, month) => month);

const sum = (deals: Deal[], amount: (deal: Deal) => number) =>
  deals.reduce((total, deal) => total + amount(deal), 0);

export function getTotals(deals: Deal[], basis: CommissionBasis) {
  return {
    sales: sum(deals, (deal) => deal.dealValue),
    collected: sum(deals, (deal) => deal.paidAmount),
    commission: sum(deals, (deal) => getCommission(deal, basis)),
  };
}

export const toPercent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

export const dealsInMonth = (deals: Deal[], month: number) =>
  deals.filter((deal) => deal.date.startsWith(monthPrefix(month)));

/** One person's month, or whole year when no month is given. Bonuses are earned per month. */
export function getPersonResult(
  person: Salesperson,
  allDeals: Deal[],
  basis: CommissionBasis,
  month?: number,
) {
  const own = allDeals.filter((deal) => deal.spId === person.id);
  const deals = month === undefined ? own : dealsInMonth(own, month);
  const months = month === undefined ? MONTHS : [month];
  const { monthlyTarget, targetBonus } = person;
  const monthsHit = months.filter(
    (index) =>
      monthlyTarget > 0 && getTotals(dealsInMonth(own, index), basis).sales >= monthlyTarget,
  ).length;
  const totals = getTotals(deals, basis);
  const target = monthlyTarget * months.length;
  const bonus = monthsHit * targetBonus;
  return {
    ...totals,
    person,
    deals,
    target,
    percent: toPercent(totals.sales, target),
    monthsHit,
    bonus,
    payout: totals.commission + bonus,
  };
}
export type PersonResult = ReturnType<typeof getPersonResult>;

/** The team's twelve months and their total. `deals` may include those of deleted people. */
export function getYear(team: Salesperson[], deals: Deal[], basis: CommissionBasis) {
  const target = team.reduce((total, person) => total + person.monthlyTarget, 0);
  const months = MONTHS.map((month) => {
    const monthDeals = dealsInMonth(deals, month);
    const totals = getTotals(monthDeals, basis);
    const bonus = team.reduce(
      (total, person) => total + getPersonResult(person, monthDeals, basis, month).bonus,
      0,
    );
    return {
      ...totals,
      month,
      target,
      bonus,
      dealCount: monthDeals.length,
      payout: totals.commission + bonus,
    };
  });
  const sumOf = (key: Exclude<keyof (typeof months)[number], "month">) =>
    months.reduce((total, month) => total + month[key], 0);
  return {
    months,
    total: {
      dealCount: sumOf("dealCount"),
      target: sumOf("target"),
      sales: sumOf("sales"),
      collected: sumOf("collected"),
      payout: sumOf("payout"),
    },
  };
}

/** Shorter months close on their last day. */
export const getCutoffDay = (cutoffDay: number, month: number) =>
  Math.min(cutoffDay, daysInMonth(month));

/** Name and colors of a deal's salesperson, also when that person was deleted. */
export function getSalesLabel(salespeople: Salesperson[], id: string) {
  const person = salespeople.find((other) => other.id === id);
  const { dot, badge } = PACKAGE_THEMES[person?.theme ?? "slate"];
  return { name: person?.name ?? "เซลล์เดิม (ลบแล้ว)", dot, badge };
}

/** Such as ฿89k, for the small spaces on the calendar. */
export function formatBahtShort(amount: number) {
  if (amount >= 1_000_000) return `฿${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1000) return `฿${Math.round(amount / 1000)}k`;
  return `฿${amount}`;
}

export function nextDealCode(deals: Deal[]) {
  const numbers = deals.map((deal) => Number(deal.code.match(/\d+$/)?.[0] ?? 0));
  return `SL27-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}

/** The status after this one; the last is followed by the first. */
export function nextPayoutStatus(status: PayoutStatus) {
  const index = PAYOUT_STATUSES.findIndex((option) => option.value === status);
  return PAYOUT_STATUSES[(index + 1) % PAYOUT_STATUSES.length].value;
}

/** Every deal of the year with its commission, for the accountant. */
export function downloadDealsCsv({ deals, salespeople, commBasis }: SalesData) {
  const columns: CsvColumn<Deal>[] = [
    ["รหัสดีล", (deal) => deal.code],
    ["วันที่ปิดขาย", (deal) => deal.date],
    ["เดือน", (deal) => `${MONTHS_META[parseDate(deal.date).month].th} 2570`],
    ["เซลล์", (deal) => getSalesLabel(salespeople, deal.spId).name],
    ["คู่บ่าวสาว", (deal) => deal.couple],
    ["แพ็กเกจ", (deal) => deal.pkg],
    ["ช่องทาง", (deal) => deal.channel],
    ["ยอดขายสุทธิ", (deal) => deal.dealValue],
    ["ยอดรับเงินจริง", (deal) => deal.paidAmount],
    ["ฐานคำนวณคอมฯ", () => (commBasis === "collected" ? "ยอดรับเงินจริง" : "ยอดขายเต็ม")],
    ["เรทคอมฯ (%)", (deal) => deal.rate],
    ["ค่าคอมมิชชัน", (deal) => getCommission(deal, commBasis)],
    ["สถานะจ่ายคอมฯ", (deal) => deal.payoutStatus],
    ["หมายเหตุ", (deal) => deal.note],
  ];
  downloadCsv(
    "W-Studio-Sales-Commission-2027.csv",
    columns,
    deals.toSorted((a, b) => a.date.localeCompare(b.date)),
  );
}
