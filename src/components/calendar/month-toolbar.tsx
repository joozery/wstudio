import {
  CATEGORIES,
  CATEGORY_KEYS,
  MONTHS_META,
  YEAR,
  type CategoryKey,
  type Season,
} from "@/data/calendar";
import { CHIP_ROW } from "@/components/studio/toolbar";
import { Icon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";

const MONTH_OPTIONS = MONTHS_META.map((m, i) => ({
  value: String(i),
  label: `${m.th} 2570 (${m.en})`,
}));

const SEASON_STYLES: Record<Season, { badge: string; dot: string }> = {
  peak: { badge: "bg-blushSoft text-blush border-blush/25", dot: "bg-blush" },
  mid: { badge: "bg-cream text-goldDark border-champagne/35", dot: "bg-champagne" },
  low: { badge: "bg-sageSoft text-sage border-sage/25", dot: "bg-sage" },
};

const NAV_BUTTON =
  "w-9 h-9 max-lg:w-11 max-lg:h-11 rounded-xl border border-sand hover:bg-cream flex items-center justify-center text-espresso transition-colors";

interface MonthToolbarProps {
  month: number;
  /** Main goal of the month's plan. */
  focus: string;
  onMonthChange: (month: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  activeCategories: ReadonlySet<CategoryKey>;
  onToggleCategory: (key: CategoryKey) => void;
  onSelectAllCategories: () => void;
}

export function MonthToolbar({
  month,
  focus,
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
      <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 max-sm:order-1">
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

          <div className="max-sm:flex-1">
            <div className="flex items-baseline gap-x-2.5 max-sm:gap-x-1.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-semibold text-espresso">{`${meta.th} 2570`}</h2>
              <span className="font-editorial text-base sm:text-xl italic text-goldDark">{`${meta.en} ${YEAR}`}</span>
            </div>
            <p className="max-sm:hidden text-xs text-taupe mt-0.5">{`โฟกัสผู้จัดการ: ${focus}`}</p>
          </div>

          <span
            className={`inline-flex max-sm:hidden items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${season.badge}`}
          >
            <span className={`w-2 h-2 rounded-full ${season.dot}`} />
            {meta.seasonLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
              className="w-full sm:w-52 pl-9 pr-3 py-2 max-sm:h-11 rounded-xl border border-sand bg-ivory/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne text-xs sm:text-sm"
            />
          </div>

          <Select
            value={String(month)}
            onValueChange={(value) => onMonthChange(Number(value))}
            options={MONTH_OPTIONS}
            aria-label="เลือกเดือน"
            className="w-[148px] sm:w-[234px] h-11 sm:h-[41px] px-3 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className={`flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-cream ${CHIP_ROW}`}>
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
              <span className={`${active ? "" : "opacity-40 "}w-2 h-2 rounded-full ${cat.dot}`} />
              <span>{cat.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
