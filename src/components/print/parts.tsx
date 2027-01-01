import type { ReactNode } from "react";
import { MONTHS_META } from "@/data/calendar";
import { formatShortDate } from "@/lib/bookings";
import { LogoMark } from "@/components/shell/brand";
import { DAY_SHORT_TH, daysInMonth, firstWeekday, parseDate, toDateStr } from "@/lib/dates";

export const MONTH_PRINT_OPTIONS = MONTHS_META.map((meta, month) => ({
  value: String(month),
  label: `เดือน${meta.th} 2570`,
}));

export const monthTitle = (month: number) =>
  `${MONTHS_META[month].th} 2570 (${MONTHS_META[month].en} 2027)`;

export const printDate = (date: string) =>
  `${DAY_SHORT_TH[parseDate(date).weekday]} ${formatShortDate(date)}`;

export const byDate = <T extends { date: string; time?: string }>(a: T, b: T) =>
  a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? "");

interface SheetProps {
  title: string;
  subtitle: string;
  stats: { label: string; value: string | number }[];
  children: ReactNode;
}

export function Sheet({ title, subtitle, stats, children }: SheetProps) {
  const now = new Date().toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="text-[11px] leading-snug text-espresso space-y-4">
      <header className="flex items-end justify-between gap-6 border-b-2 border-champagne pb-2.5">
        <div>
          <p className="flex items-center gap-2 font-editorial text-lg font-bold tracking-wide text-brand leading-none">
            <LogoMark className="w-7" />
            W STUDIO WEDDING
          </p>
          <h1 className="text-xl font-semibold mt-1">{title}</h1>
          <p className="text-taupe">{subtitle}</p>
        </div>
        <div className="text-right shrink-0">
          <dl className="flex justify-end gap-5">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10px] text-taupe">{stat.label}</dt>
                <dd className="text-base font-semibold">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[9px] text-taupe mt-1">{`พิมพ์เมื่อ ${now}`}</p>
        </div>
      </header>
      {children}
    </div>
  );
}

export function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="print-heading flex items-baseline gap-3 mb-1.5">
        <h2 className="text-sm font-semibold shrink-0">{title}</h2>
        {note && <p className="text-[10px] text-taupe">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export function Pill({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={`inline-block rounded border px-1.5 py-px text-[10px] font-medium ${className}`}
    >
      {children}
    </span>
  );
}

export interface Column<T> {
  head: string;
  /** Share of the table's width, such as "12%". */
  width?: string;
  cell: (row: T, index: number) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  empty: string;
}

export function Table<T extends { id: string }>({ columns, rows, empty }: TableProps<T>) {
  if (rows.length === 0) return <p className="text-taupe">{empty}</p>;
  return (
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr className="bg-cream text-left">
          {columns.map((column) => (
            <th
              key={column.head}
              style={{ width: column.width }}
              className="border border-sand px-2 py-1.5 font-semibold"
            >
              {column.head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.id}>
            {columns.map((column) => (
              <td
                key={column.head}
                className="border border-sand px-2 py-1.5 align-top whitespace-pre-line [overflow-wrap:anywhere]"
              >
                {column.cell(row, index) || <span className="text-taupe">-</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface MonthGridProps {
  month: number;
  holidays?: Record<string, string>;
  renderDay: (date: string) => ReactNode;
}

/** Calendar of a month in which every day grows to fit all of its items. */
export function PrintMonth({ month, holidays = {}, renderDay }: MonthGridProps) {
  const offset = firstWeekday(month);
  const dayCount = daysInMonth(month);
  const weeks = Math.ceil((offset + dayCount) / 7);
  return (
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr className="bg-cream">
          {DAY_SHORT_TH.map((name, weekday) => (
            <th
              key={name}
              className={`${weekday === 0 ? "text-terracotta " : ""}border border-sand py-1 font-semibold`}
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: weeks }, (_, week) => (
          <tr key={week}>
            {DAY_SHORT_TH.map((name, weekday) => {
              const day = week * 7 + weekday - offset + 1;
              if (day < 1 || day > dayCount) {
                return <td key={name} className="border border-sand bg-ivory" />;
              }
              const date = toDateStr(month, day);
              const red = weekday === 0 || holidays[date];
              return (
                <td key={name} className="border border-sand p-1 align-top h-[74px]">
                  <div className="flex items-baseline gap-1.5">
                    <span className={`${red ? "text-terracotta " : ""}text-xs font-semibold`}>
                      {day}
                    </span>
                    {holidays[date] && (
                      <span className="text-[9px] text-terracotta">{holidays[date]}</span>
                    )}
                  </div>
                  <div className="space-y-0.5">{renderDay(date)}</div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** One item inside a day of `PrintMonth`. */
export function DayItem({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div
      className={`rounded border px-1 py-px text-[9.5px] leading-tight [overflow-wrap:anywhere] ${className}`}
    >
      {children}
    </div>
  );
}
