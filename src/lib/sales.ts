import { PACKAGE_THEMES } from "@/data/bookings";
import type { CommissionBasis, Deal, PayoutStatus, Salesperson } from "@/data/sales";
import { daysInMonth, monthPrefix } from "./dates";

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

/** One person's month. `deals` are everyone's deals of that month. */
export function getPersonMonth(person: Salesperson, deals: Deal[], basis: CommissionBasis) {
  const totals = getTotals(
    deals.filter((deal) => deal.spId === person.id),
    basis,
  );
  const hitTarget = person.monthlyTarget > 0 && totals.sales >= person.monthlyTarget;
  const bonus = hitTarget ? person.targetBonus : 0;
  return {
    person,
    sales: totals.sales,
    percent: toPercent(totals.sales, person.monthlyTarget),
    hitTarget,
    bonus,
    payout: totals.commission + bonus,
  };
}

export const dealsInMonth = (deals: Deal[], month: number) =>
  deals.filter((deal) => deal.date.startsWith(monthPrefix(month)));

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
