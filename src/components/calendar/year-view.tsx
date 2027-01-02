import {
  MONTHS_META,
  type CalendarEvent,
  type CategoryKey,
  type Season,
} from "@/data/calendar";
import { getPlan, monthPlanId, type Plans } from "@/data/plans";
import { categoryLookup, isBuiltInCategory, type Category } from "@/lib/categories";
import { daysInMonth, firstWeekday, toDateStr } from "@/lib/dates";

const SEASON_BADGE: Record<Season, string> = {
  peak: "bg-blushSoft",
  mid: "bg-cream",
  low: "bg-sageSoft",
};

interface WorkDot {
  category: string;
  dot: string;
}

/** Kinds of work, each marked with a dot; customers' work comes first, added categories last. */
const BUILT_IN_DOTS: (WorkDot & { category: CategoryKey })[] = [
  { category: "wedding", dot: "bg-[#C08A1E]" },
  { category: "prewedding", dot: "bg-[#D6336C]" },
  { category: "fitting", dot: "bg-[#8E44AD]" },
  { category: "marketing", dot: "bg-[#2F7FD1]" },
  { category: "management", dot: "bg-[#2E9E6B]" },
];

const getWorkDots = (categories: Category[]): WorkDot[] => [
  ...BUILT_IN_DOTS,
  ...categories
    .filter(({ id }) => !isBuiltInCategory(id))
    .map(({ id, dot }) => ({ category: id, dot })),
];

const HOLIDAY_FRAME = "ring-2 ring-inset ring-[#D9534A]";

/** An event or a team job. */
type YearItem = Pick<CalendarEvent, "date" | "title" | "category">;

interface YearViewProps {
  items: YearItem[];
  categories: Category[];
  plans: Plans;
  onOpenDate: (date: string) => void;
}

export function YearView({ items, categories, plans, onOpenDate }: YearViewProps) {
  const workDots = getWorkDots(categories);
  const categoryOf = categoryLookup(categories);
  const itemsByDate = Map.groupBy(items, (item) => item.date);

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
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-espresso md:max-w-[440px]">
          {workDots.map(({ category, dot }) => (
            <li key={category} className="inline-flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
              {categoryOf(category).short}
            </li>
          ))}
          <li className="inline-flex items-center gap-1.5">
            <span className={`w-4 h-4 rounded ${HOLIDAY_FRAME}`} />
            {categoryOf("holiday").short}
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {MONTHS_META.map((meta, month) => (
          <MiniMonth
            key={meta.en}
            month={month}
            itemsByDate={itemsByDate}
            workDots={workDots}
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
  itemsByDate: Map<string, YearItem[]>;
  workDots: WorkDot[];
  onOpenDate: (date: string) => void;
}

function MiniMonth({ month, focus, itemsByDate, workDots, onOpenDate }: MiniMonthProps) {
  const meta = MONTHS_META[month];
  const offset = firstWeekday(month);
  const days = Array.from({ length: daysInMonth(month) }, (_, i) => {
    const date = toDateStr(month, i + 1);
    return { day: i + 1, date, items: itemsByDate.get(date) ?? [] };
  });
  const total = days.reduce((sum, d) => sum + d.items.length, 0);

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm hover:border-champagne transition-all flex flex-col">
      <div
        onClick={() => onOpenDate(toDateStr(month, 1))}
        className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-cream cursor-pointer group"
      >
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold text-espresso group-hover:text-goldDark transition-colors">
              {meta.th}
            </h3>
            <span className="font-editorial italic text-sm text-taupe">{meta.en}</span>
          </div>
        </div>
        <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-ivory border border-sand text-espresso font-medium">
          {`${total} รายการ`}
        </span>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-medium text-taupe mb-1">
        <span className="text-terracotta">อา</span>
        <span>จ</span>
        <span>อ</span>
        <span>พ</span>
        <span>พฤ</span>
        <span>ศ</span>
        <span>ส</span>
      </div>

      <div className="grid grid-cols-7 gap-1 flex-1 content-start">
        {Array.from({ length: offset }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map(({ day, date, items }) => {
          const has = (key: string) => items.some((item) => item.category === key);
          const dots = workDots.filter(({ category }) => has(category));
          const isHoliday = has("holiday");
          const isSunday = (offset + day - 1) % 7 === 0;

          return (
            <button
              key={date}
              type="button"
              aria-label={`${day} ${meta.th}`}
              title={items.map((item) => item.title).join("\n") || undefined}
              onClick={() => onOpenDate(date)}
              className={`h-10 rounded-lg text-[13px] leading-none flex flex-col items-center justify-center gap-1 transition-colors hover:bg-cream ${
                isHoliday || isSunday ? "text-[#B3261E]" : "text-espresso"
              } ${isHoliday ? HOLIDAY_FRAME : ""} ${items.length > 0 ? "font-semibold" : ""}`}
            >
              {day}
              {dots.length > 0 && (
                <span className="flex flex-wrap justify-center gap-0.5">
                  {dots.map(({ category, dot }) => (
                    <span key={category} className={`w-2 h-2 rounded-full ${dot}`} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-cream text-xs text-taupe">
        <span
          className={`inline-block mb-1 px-2 py-0.5 rounded-full text-[11px] text-espresso ${SEASON_BADGE[meta.season]}`}
        >
          {meta.seasonLabel}
        </span>
        <p className="line-clamp-2">{focus}</p>
      </div>
    </div>
  );
}
