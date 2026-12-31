import { YEAR } from "@/data/calendar";

export const DAY_NAMES_TH = [
  "วันอาทิตย์",
  "วันจันทร์",
  "วันอังคาร",
  "วันพุธ",
  "วันพฤหัสบดี",
  "วันศุกร์",
  "วันเสาร์",
];
export const DAY_SHORT_TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

const pad = (n: number) => String(n).padStart(2, "0");

export const monthPrefix = (month: number) => `${YEAR}-${pad(month + 1)}-`;
export const toDateStr = (month: number, day: number) => monthPrefix(month) + pad(day);
export const firstWeekday = (month: number) => new Date(YEAR, month, 1).getDay();
export const daysInMonth = (month: number) => new Date(YEAR, month + 1, 0).getDate();

export function parseDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { month: m - 1, day: d, weekday: new Date(y, m - 1, d).getDay() };
}
