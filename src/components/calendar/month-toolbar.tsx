import {
  CATEGORIES,
  CATEGORY_KEYS,
  MONTHS_META,
  YEAR,
  type CategoryKey,
  type Season,
} from "@/data/calendar";
import { Icon } from "./icons";

const SEASON_STYLES: Record<Season, { badge: string; dot: string }> = {
  peak: { badge: "bg-blushSoft text-blush border-blush/25", dot: "bg-blush" },
  mid: { badge: "bg-cream text-goldDark border-champagne/35", dot: "bg-champagne" },
  low: { badge: "bg-sageSoft text-sage border-sage/25", dot: "bg-sage" },
};

const NAV_BUTTON =
  "w-9 h-9 rounded-xl border border-sand hover:bg-cream flex items-center justify-center text-espresso transition-colors";

interface MonthToolbarProps {
  month: number;
  onMonthChange: (month: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  activeCategories: ReadonlySet<CategoryKey>;
  onToggleCategory: (key: CategoryKey) => void;
  onSelectAllCategories: () => void;
}

export function MonthToolbar({
  month,
  onMonthChange,
  search,
  onSearchChange,
  activeCategories,
  onToggleCategory,
  onSelectAllCategories,
}: MonthToolbarProps) {
  const meta = MONTHS_META[month];
  const season = SEASON_STYLES[meta.season];
  const allActive = activeCategories.size === CATEGORY_KEYS.length;

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onMonthChange((month + 11) % 12)}
              aria-label="เดือนก่อนหน้า"
              className={NAV_BUTTON}
            >
              <Icon name="left" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => onMonthChange((month + 1) % 12)}
              aria-label="เดือนถัดไป"
              className={NAV_BUTTON}
            >
              <Icon name="right" strokeWidth={2} />
            </button>
          </div>

          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-semibold text-espresso">{`${meta.th} 2570`}</h2>
              <span className="font-editorial text-lg sm:text-xl italic text-goldDark">{`${meta.en} ${YEAR}`}</span>
            </div>
            <p className="text-xs text-taupe mt-0.5">{`โฟกัสผู้จัดการ: ${meta.focus}`}</p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${season.badge}`}
          >
            <span className={`w-2 h-2 rounded-full ${season.dot}`} />
            {meta.seasonLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <div className="relative flex-1 sm:flex-initial">
            <Icon
              name="search"
              className="w-4 h-4 text-taupe absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหางาน / ชื่อลูกค้า..."
              aria-label="ค้นหางาน / ชื่อลูกค้า"
              className="w-full sm:w-52 pl-9 pr-3 py-2 rounded-xl border border-sand bg-ivory/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne text-xs sm:text-sm"
            />
          </div>

          <select
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            aria-label="เลือกเดือน"
            className="px-3 py-2 rounded-xl border border-sand bg-white text-xs sm:text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-champagne/40"
          >
            {MONTHS_META.map((m, i) => (
              <option key={m.en} value={i}>{`${m.th} 2570 (${m.en})`}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-cream no-print">
        <button
          type="button"
          onClick={onSelectAllCategories}
          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
            allActive
              ? "bg-espresso text-white border-espresso"
              : "bg-white text-taupe border-sand hover:border-champagne"
          }`}
        >
          ทั้งหมด
        </button>
        {CATEGORY_KEYS.map((key) => {
          const cat = CATEGORIES[key];
          const active = activeCategories.has(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleCategory(key)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                active ? cat.pill : "bg-white/60 text-taupe/60 border-sand/60 line-through"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${cat.dot} ${active ? "" : "opacity-40"}`} />
              <span>{cat.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
