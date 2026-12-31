import {
  MILESTONE_KEYS,
  PACKAGE_THEMES,
  type Booking,
  type BookingPackage,
  type MilestoneKey,
} from "@/data/bookings";
import { downloadFile } from "./files";

export const MILESTONE_DATES = {
  shoot: "shootDate",
  wedding: "weddingDate",
  fitting: "fittingDate",
  delivery: "deliveryDate",
} as const satisfies Record<MilestoneKey, keyof Booking>;

export interface Milestone {
  date: string;
  type: MilestoneKey;
  booking: Booking;
}

/** Splits bookings into the separate dates shown on the calendar. */
export const getMilestones = (bookings: Booking[], types: ReadonlySet<MilestoneKey>): Milestone[] =>
  bookings.flatMap((booking) =>
    MILESTONE_KEYS.filter((type) => types.has(type) && booking[MILESTONE_DATES[type]]).map(
      (type) => ({ date: booking[MILESTONE_DATES[type]], type, booking }),
    ),
  );

export const formatBaht = (amount: number) => `฿${amount.toLocaleString("th-TH")}`;

const MONTHS_SHORT_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

export function formatShortDate(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS_SHORT_TH[month - 1]} 70`;
}

export function getPayment({ packagePrice: price, depositPaid: paid }: Booking) {
  const balance = Math.max(0, price - paid);
  const percent = price > 0 ? Math.min(100, Math.round((paid / price) * 100)) : 100;
  const amounts = { price, paid, balance, percent };
  if (paid <= 0 && price > 0) {
    return {
      ...amounts,
      key: "unpaid",
      label: "รอมัดจำ",
      badge: "bg-terraSoft text-terracotta",
      bar: "bg-terracotta",
    };
  }
  if (balance > 0) {
    return {
      ...amounts,
      key: "partial",
      label: `ค้าง ${formatBaht(balance)}`,
      badge: "bg-amberSoft text-amberTone",
      bar: "bg-amberTone",
    };
  }
  return {
    ...amounts,
    key: "paid",
    label: "ชำระครบแล้ว",
    badge: "bg-sageSoft text-sage",
    bar: "bg-sage",
  };
}

/** Name and badge of a booking's package, also when the package was deleted. */
export function getPackageLabel(packages: BookingPackage[], id: string) {
  const found = packages.find((item) => item.id === id);
  return found
    ? { name: found.name, badge: PACKAGE_THEMES[found.theme].badge }
    : { name: "แพ็กเกจกำหนดเอง", badge: "bg-ivory text-taupe border-sand" };
}

export const getShoots = (bookings: Booking[], date: string) =>
  bookings.filter((booking) => booking.shootDate === date);

export type QuotaLevel = "free" | "almost" | "full";

export function getQuotaLevel(shoots: number, quota: number): QuotaLevel {
  if (shoots >= quota) return "full";
  return quota > 1 && shoots === quota - 1 ? "almost" : "free";
}

export function nextBookingCode(bookings: Booking[]) {
  const numbers = bookings.map((b) => Number(b.bookingCode.match(/\d+$/)?.[0] ?? 0));
  return `WS27-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}

const CSV_COLUMNS: [string, (booking: Booking, packages: BookingPackage[]) => string | number][] = [
  ["รหัสจอง", (b) => b.bookingCode],
  ["ชื่อคู่บ่าวสาว", (b) => b.coupleName],
  ["เบอร์โทร", (b) => b.phone],
  ["LINE ID", (b) => b.lineId],
  ["AE ผู้ดูแล", (b) => b.salesAE],
  ["แพ็กเกจ", (b, packages) => getPackageLabel(packages, b.packageType).name],
  ["สถานะ", (b) => b.status],
  ["ราคาสุทธิ", (b) => b.packagePrice],
  ["ชำระแล้ว", (b) => b.depositPaid],
  ["คงเหลือ", (b) => getPayment(b).balance],
  ["วันฟิตติ้ง", (b) => b.fittingDate],
  ["วันถ่ายงาน", (b) => b.shootDate],
  ["รอบเวลาถ่าย", (b) => b.shootSlot],
  ["ฉาก/สถานที่ถ่าย", (b) => b.studioSet],
  ["วันส่งงาน", (b) => b.deliveryDate],
  ["วันแต่งจริง", (b) => b.weddingDate],
  ["สถานที่จัดงานแต่ง", (b) => b.venue],
  ["หมายเหตุ", (b) => b.note],
];

function csvCell(value: string | number) {
  // Excel would run text that starts like a formula, so mark it as plain text.
  const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${String(text).replaceAll('"', '""')}"`;
}

export function downloadCsv(bookings: Booking[], packages: BookingPackage[]) {
  const rows = [
    CSV_COLUMNS.map(([header]) => header),
    ...bookings.map((booking) => CSV_COLUMNS.map(([, value]) => value(booking, packages))),
  ];
  // The mark at the start makes Excel read the file as UTF-8.
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\n")}`;
  downloadFile("W-Studio-Client-Bookings-2027.csv", csv, "text/csv;charset=utf-8;");
}
