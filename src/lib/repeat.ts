import { YEAR, type Repeat } from "@/data/calendar";
import { daysInMonth, parseDate, toDateStr } from "./dates";

const STEP_DAYS: Record<Exclude<Repeat, "monthly">, number> = {
  daily: 1,
  weekly: 7,
  biweekly: 14,
};

export const LAST_DAY = toDateStr(11, 31);

/**
 * Every date of a repeating event, from `start` up to and including `until`.
 * Monthly events on a day that a month lacks fall on that month's last day.
 */
export function repeatDates(start: string, repeat: Repeat, until: string): string[] {
  const { month, day } = parseDate(start);
  const dates: string[] = [];
  if (repeat === "monthly") {
    for (let m = month; m < 12; m++) dates.push(toDateStr(m, Math.min(day, daysInMonth(m))));
  } else {
    const current = new Date(YEAR, month, day);
    while (current.getFullYear() === YEAR) {
      dates.push(toDateStr(current.getMonth(), current.getDate()));
      current.setDate(current.getDate() + STEP_DAYS[repeat]);
    }
  }
  return dates.filter((date) => date <= until);
}
