import type { CalendarEvent } from "@/data/calendar";
import type { CalendarJob } from "@/lib/calendar-jobs";
import type { Category } from "@/lib/categories";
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

interface MonthGridProps {
  month: number;
  categoryOf: (id: string) => Category;
  selectedDate: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  jobsByDate: Map<string, CalendarJob[]>;
  onSelectDay: (date: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export function MonthGrid({
  month,
  categoryOf,
  selectedDate,
  eventsByDate,
  jobsByDate,
  onSelectDay,
  onEditEvent,
}: MonthGridProps) {
  const offset = firstWeekday(month);
  const dayCount = daysInMonth(month);
  const cellCount = Math.ceil((offset + dayCount) / 7) * 7;

  return (
    <div className="xl:col-span-8 2xl:col-span-9 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 bg-cream/70 border-b border-sand text-center">
        {WEEKDAYS.map((d) => (
          <div key={d.en} className={`py-2.5 text-xs font-semibold ${d.color}`}>
            {d.th} <span className={`hidden sm:inline font-normal ${d.enColor}`}>{d.en}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-sand/60">
        {Array.from({ length: cellCount }, (_, i) => {
          const day = i - offset + 1;
          if (day < 1 || day > dayCount) {
            return <div key={i} className="min-h-[58px] sm:min-h-[112px] bg-ivory/45 p-1.5" />;
          }
          const date = toDateStr(month, day);
          return (
            <DayCell
              key={i}
              day={day}
              weekday={i % 7}
              categoryOf={categoryOf}
              selected={date === selectedDate}
              events={eventsByDate.get(date) ?? []}
              jobs={jobsByDate.get(date) ?? []}
              onSelect={() => onSelectDay(date)}
              onEditEvent={onEditEvent}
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
  categoryOf: (id: string) => Category;
  selected: boolean;
  events: CalendarEvent[];
  jobs: CalendarJob[];
  onSelect: () => void;
  onEditEvent: (event: CalendarEvent) => void;
}

function DayCell({
  day,
  weekday,
  categoryOf,
  selected,
  events,
  jobs,
  onSelect,
  onEditEvent,
}: DayCellProps) {
  const hasHoliday = events.some((e) => e.category === "holiday");
  // Jobs come first, so the customers' names stay visible on busy days.
  const items = [
    ...jobs.map((job) => ({ ...job, onOpen: onSelect })),
    ...events.map((ev) => ({
      id: ev.id,
      title: ev.title,
      pill: categoryOf(ev.category).pill,
      dot: categoryOf(ev.category).dot,
      onOpen: () => onEditEvent(ev),
    })),
  ];
  const hiddenCount = items.length - MAX_PILLS;

  let numberColor = "text-espresso";
  if (selected) numberColor = "bg-espresso text-white";
  else if (weekday === 0 || hasHoliday) numberColor = "text-terracotta";
  else if (weekday === 6) numberColor = "text-goldDark";

  return (
    <div
      onClick={onSelect}
      className={`day-cell relative min-h-[58px] sm:min-h-[118px] p-1.5 sm:p-2 cursor-pointer flex flex-col ${
        selected ? "bg-cream/65 ring-2 ring-inset ring-champagne z-10" : "bg-white"
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <button
          type="button"
          aria-pressed={selected}
          className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs sm:text-sm font-semibold ${numberColor}`}
        >
          {day}
        </button>
        {hasHoliday && (
          <span className="hidden md:inline-block text-[9px] px-1.5 py-0.5 rounded bg-terraSoft text-terracotta font-medium">
            วันหยุด
          </span>
        )}
      </div>
      <div className="space-y-1 flex-1 overflow-hidden">
        {items.slice(0, MAX_PILLS).map(({ id, title, pill, dot, onOpen }) => (
          <button
            key={id}
            type="button"
            title={title}
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className={`hidden sm:flex w-full text-left items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] leading-tight border truncate hover:brightness-95 ${pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
            <span className="truncate font-medium">{title}</span>
          </button>
        ))}
        {hiddenCount > 0 && (
          <div className="hidden sm:block text-[10px] font-medium text-taupe pl-1">
            {`+ อีก ${hiddenCount} รายการ`}
          </div>
        )}
        {items.length > 0 && (
          <div className="flex sm:hidden flex-wrap gap-1 mt-1.5">
            {items.slice(0, MAX_DOTS).map(({ id, dot }) => (
              <span key={id} className={`w-1.5 h-1.5 rounded-full ${dot}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
