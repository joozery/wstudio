import type { ReactNode } from "react";
import { HOLIDAYS_2027 } from "@/data/holidays";
import { daysInMonth, firstWeekday, toDateStr } from "@/lib/dates";

const WEEKDAYS = [
  { th: "อา.", en: "SUN", color: "text-terracotta", enColor: "opacity-75" },
  { th: "จ.", en: "MON", color: "text-espresso", enColor: "text-taupe" },
  { th: "อ.", en: "TUE", color: "text-espresso", enColor: "text-taupe" },
  { th: "พ.", en: "WED", color: "text-espresso", enColor: "text-taupe" },
  { th: "พฤ.", en: "THU", color: "text-espresso", enColor: "text-taupe" },
  { th: "ศ.", en: "FRI", color: "text-espresso", enColor: "text-taupe" },
  { th: "ส.", en: "SAT", color: "text-goldDark", enColor: "opacity-75" },
];

const MAX_PILLS = 3;
const MAX_DOTS = 5;

export interface GridItem {
  key: string;
  title: string;
  dot: string;
  pillClass: string;
  content: ReactNode;
  onOpen: () => void;
}

interface MonthGridProps {
  month: number;
  selectedDate: string;
  onSelectDay: (date: string) => void;
  itemsByDate: Map<string, GridItem[]>;
  /** What the items are counted in, for "+ อีก 2 คิว". */
  unit: string;
  renderBadge: (date: string) => ReactNode;
  className: string;
  dayHeight: string;
  blankHeight: string;
}

export function MonthGrid({
  month,
  selectedDate,
  onSelectDay,
  itemsByDate,
  unit,
  renderBadge,
  className,
  dayHeight,
  blankHeight,
}: MonthGridProps) {
  const offset = firstWeekday(month);
  const dayCount = daysInMonth(month);
  const cellCount = Math.ceil((offset + dayCount) / 7) * 7;

  return (
    <div
      className={`bg-white rounded-2xl border border-sand shadow-sm overflow-hidden ${className}`.trimEnd()}
    >
      <div className="grid grid-cols-7 bg-cream/75 border-b border-sand text-center">
        {WEEKDAYS.map((d) => (
          <div key={d.en} className={`py-2.5 text-xs font-semibold ${d.color}`}>
            {d.th} <span className={`hidden @sm:inline font-normal ${d.enColor}`}>{d.en}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-sand/65">
        {Array.from({ length: cellCount }, (_, i) => {
          const day = i - offset + 1;
          if (day < 1 || day > dayCount) {
            return <div key={i} className={`bg-ivory/45 ${blankHeight}`} />;
          }
          const date = toDateStr(month, day);
          return (
            <DayCell
              key={i}
              day={day}
              weekday={i % 7}
              holiday={HOLIDAYS_2027[date]}
              selected={date === selectedDate}
              onSelect={() => onSelectDay(date)}
              items={itemsByDate.get(date) ?? []}
              unit={unit}
              badge={renderBadge(date)}
              className={dayHeight}
            />
          );
        })}
      </div>
    </div>
  );
}

interface DayCellProps {
  day: number;
  weekday: number;
  holiday: string | undefined;
  selected: boolean;
  onSelect: () => void;
  items: GridItem[];
  unit: string;
  badge: ReactNode;
  className: string;
}

function DayCell({
  day,
  weekday,
  holiday,
  selected,
  onSelect,
  items,
  unit,
  badge,
  className,
}: DayCellProps) {
  const hiddenCount = items.length - MAX_PILLS;

  let numberColor = "text-espresso";
  if (selected) numberColor = "bg-espresso text-white";
  else if (weekday === 0 || holiday) numberColor = "text-terracotta";
  else if (weekday === 6) numberColor = "text-goldDark";

  return (
    <div
      onClick={onSelect}
      className={`p-1.5 @sm:p-2 cursor-pointer flex flex-col transition-colors ${className} ${
        selected
          ? "bg-cream/65 ring-2 ring-inset ring-champagne z-10"
          : "bg-white hover:bg-ivory/60"
      }`}
    >
      <div className="flex items-center justify-between gap-1 mb-1">
        <button
          type="button"
          aria-pressed={selected}
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs @sm:text-sm font-semibold ${numberColor}`}
        >
          {day}
        </button>
        {badge}
      </div>
      {holiday && (
        <div className="hidden @sm:block text-[9px] font-medium text-terracotta truncate mb-0.5">
          {holiday}
        </div>
      )}
      <div className="space-y-1 flex-1 overflow-hidden">
        {items.slice(0, MAX_PILLS).map((item) => (
          <button
            key={item.key}
            type="button"
            title={item.title}
            onClick={(e) => {
              e.stopPropagation();
              item.onOpen();
            }}
            className={`hidden @sm:flex w-full text-left items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] border truncate hover:brightness-95 ${item.pillClass}`}
          >
            {item.content}
          </button>
        ))}
        {hiddenCount > 0 && (
          <div className="hidden @sm:block text-[10px] text-taupe pl-1">
            {`+ อีก ${hiddenCount} ${unit}`}
          </div>
        )}
        {items.length > 0 && (
          <div className="flex @sm:hidden flex-wrap gap-1 mt-1">
            {items.slice(0, MAX_DOTS).map((item) => (
              <span key={item.key} className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
