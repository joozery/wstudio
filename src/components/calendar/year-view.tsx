import { MONTHS_META, type CalendarEvent, type Season } from "@/data/calendar";
import { getPlan, monthPlanId, type Plans } from "@/data/plans";
import { daysInMonth, firstWeekday, toDateStr } from "@/lib/dates";

const SEASON_DOT: Record<Season, string> = {
  peak: "bg-blush",
  mid: "bg-champagne",
  low: "bg-sage",
};

const LEGEND = [
  { label: "Peak Wedding Season", className: "bg-blushSoft text-blush", dot: "bg-blush" },
  { label: "Mid Season", className: "bg-cream text-goldDark", dot: "bg-champagne" },
  { label: "Maintenance & Prep", className: "bg-sageSoft text-sage", dot: "bg-sage" },
];

interface YearViewProps {
  events: CalendarEvent[];
  plans: Plans;
  onOpenDate: (date: string) => void;
}

export function YearView({ events, plans, onOpenDate }: YearViewProps) {
  const eventsByDate = Map.groupBy(events, (e) => e.date);

  return (
    <>
      <div className="bg-white rounded-2xl border border-sand p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-espresso">
            2027 Executive Annual Overview{" "}
            <span className="font-sans text-base font-normal text-taupe">(พ.ศ. 2570)</span>
          </h2>
          <p className="text-xs sm:text-sm text-taupe mt-1">
            ภาพรวมปฏิทิน 12 เดือนของ W Studio Wedding — คลิกที่ชื่อเดือนหรือวันที่ใดก็ได้เพื่อเข้าไปจัดการรายละเอียด
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {LEGEND.map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${item.className}`}
            >
              <span className={`w-2 h-2 rounded-full ${item.dot}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {MONTHS_META.map((meta, month) => (
          <MiniMonth
            key={meta.en}
            month={month}
            eventsByDate={eventsByDate}
            focus={getPlan(plans, monthPlanId(month)).title}
            onOpenDate={onOpenDate}
          />
        ))}
      </div>
    </>
  );
}

interface MiniMonthProps {
  month: number;
  focus: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  onOpenDate: (date: string) => void;
}

function MiniMonth({ month, focus, eventsByDate, onOpenDate }: MiniMonthProps) {
  const meta = MONTHS_META[month];
  const offset = firstWeekday(month);
  const days = Array.from({ length: daysInMonth(month) }, (_, i) => {
    const date = toDateStr(month, i + 1);
    return { day: i + 1, date, events: eventsByDate.get(date) ?? [] };
  });
  const total = days.reduce((sum, d) => sum + d.events.length, 0);

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm hover:border-champagne transition-all flex flex-col">
      <div
        onClick={() => onOpenDate(toDateStr(month, 1))}
        className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-cream cursor-pointer group"
      >
        <div>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${SEASON_DOT[meta.season]}`} />
            <h3 className="text-sm font-semibold text-espresso group-hover:text-goldDark transition-colors">
              {meta.th}
            </h3>
            <span className="font-editorial italic text-sm text-taupe">{meta.en}</span>
          </div>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-ivory border border-sand text-taupe">
          {`${total} งาน`}
        </span>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-medium text-taupe mb-1">
        <span className="text-terracotta">อา</span>
        <span>จ</span>
        <span>อ</span>
        <span>พ</span>
        <span>พฤ</span>
        <span>ศ</span>
        <span className="text-goldDark">ส</span>
      </div>

      <div className="grid grid-cols-7 gap-0.5 flex-1">
        {Array.from({ length: offset }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map(({ day, date, events }) => {
          const hasHoliday = events.some((e) => e.category === "holiday");
          const hasWedding = events.some(
            (e) => e.category === "wedding" || e.category === "prewedding",
          );
          const hasOther = events.some((e) => e.category !== "holiday");
          const weekday = (offset + day - 1) % 7;

          let style = "hover:bg-cream text-espresso";
          if (hasHoliday) style = "bg-terraSoft text-terracotta font-semibold";
          else if (hasWedding) style = "bg-blushSoft text-blush font-semibold";
          else if (weekday === 0) style = "text-terracotta/85 hover:bg-cream";
          else if (weekday === 6) style = "text-goldDark hover:bg-cream";

          return (
            <button
              key={date}
              type="button"
              aria-label={`${day} ${meta.th}`}
              onClick={() => onOpenDate(date)}
              className={`relative h-7 rounded-lg text-[11px] flex flex-col items-center justify-center transition-colors ${style}`}
            >
              <span>{day}</span>
              {hasOther && (
                <span
                  className={`w-1 h-1 rounded-full ${hasWedding ? "bg-blush" : "bg-sage"} mt-0.5`}
                />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 pt-2.5 border-t border-cream text-[11px] text-taupe line-clamp-2">
        {focus}
      </p>
    </div>
  );
}
