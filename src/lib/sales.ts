import { PACKAGE_THEMES, type BookingPackage } from "@/data/bookings";
import { MONTHS_META } from "@/data/calendar";
import type { Deal, SalesData, Salesperson } from "@/data/sales";
import { monthPrefix, parseDate } from "./dates";
import { downloadCsv, type CsvColumn } from "./files";

const MONTHS = MONTHS_META.map((_, month) => month);

const sum = (deals: Deal[], amount: (deal: Deal) => number) =>
  deals.reduce((total, deal) => total + amount(deal), 0);

export function getTotals(deals: Deal[]) {
  return {
    sales: sum(deals, (deal) => deal.dealValue),
    collected: sum(deals, (deal) => deal.paidAmount),
  };
}

export const toPercent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

export const dealsInMonth = (deals: Deal[], month: number) =>
  deals.filter((deal) => deal.date.startsWith(monthPrefix(month)));

/** One person's month, or whole year when no month is given. */
export function getPersonResult(person: Salesperson, allDeals: Deal[], month?: number) {
  const own = allDeals.filter((deal) => deal.spId === person.id);
  const deals = month === undefined ? own : dealsInMonth(own, month);
  const months = month === undefined ? MONTHS : [month];
  const { monthlyTarget } = person;
  const monthsHit = months.filter(
    (index) => monthlyTarget > 0 && getTotals(dealsInMonth(own, index)).sales >= monthlyTarget,
  ).length;
  const totals = getTotals(deals);
  const target = monthlyTarget * months.length;
  return {
    ...totals,
    person,
    deals,
    target,
    percent: toPercent(totals.sales, target),
    monthsHit,
  };
}
export type PersonResult = ReturnType<typeof getPersonResult>;

/** The team's twelve months and their total. `deals` may include those of deleted people. */
export function getYear(team: Salesperson[], deals: Deal[]) {
  const target = team.reduce((total, person) => total + person.monthlyTarget, 0);
  const months = MONTHS.map((month) => {
    const monthDeals = dealsInMonth(deals, month);
    return { ...getTotals(monthDeals), month, target, dealCount: monthDeals.length };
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
    },
  };
}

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

/** The booking package a deal is about; older deals only have its name. */
export const findDealPackage = (packages: BookingPackage[], deal: Pick<Deal, "packageType" | "pkg">) =>
  packages.find((item) => item.id === deal.packageType) ??
  packages.find((item) => item.name === deal.pkg);

export function nextDealCode(deals: Deal[]) {
  const numbers = deals.map((deal) => Number(deal.code.match(/\d+$/)?.[0] ?? 0));
  return `SL27-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}

/** Every deal of the year, for the accountant. */
export function downloadDealsCsv({ deals, salespeople }: SalesData) {
  const columns: CsvColumn<Deal>[] = [
    ["รหัสดีล", (deal) => deal.code],
    ["วันที่ปิดขาย", (deal) => deal.date],
    ["เดือน", (deal) => `${MONTHS_META[parseDate(deal.date).month].th} 2570`],
    ["เซลล์", (deal) => getSalesLabel(salespeople, deal.spId).name],
    ["คู่บ่าวสาว", (deal) => deal.couple],
    ["เบอร์โทร", (deal) => deal.phone ?? ""],
    ["LINE ID", (deal) => deal.lineId ?? ""],
    ["แพ็กเกจ", (deal) => deal.pkg],
    ["ช่องทาง", (deal) => deal.channel],
    ["ยอดขายสุทธิ", (deal) => deal.dealValue],
    ["ยอดรับเงินจริง", (deal) => deal.paidAmount],
    ["หมายเหตุ", (deal) => deal.note],
  ];
  downloadCsv(
    "W-Studio-Sales-2027.csv",
    columns,
    deals.toSorted((a, b) => a.date.localeCompare(b.date)),
  );
}
