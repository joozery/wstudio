import { MONTHS_META, YEAR } from "@/data/calendar";
import { SEASON_LABELS, type TeamData } from "@/data/team";
import { getDepartments, jobTypeLookup } from "@/lib/team";
import {
  FilterChips,
  Legend,
  MonthButtons,
  MonthSelect,
  SearchField,
  SeasonBadge,
  ToolbarCard,
} from "@/components/studio/toolbar";
import { useToast } from "@/components/ui/toast";

export type Period = "first" | "second" | "full";

const PERIODS: { value: Period; label: string }[] = [
  { value: "first", label: "วันที่ 1–15" },
  { value: "second", label: "วันที่ 16–สิ้นเดือน" },
  { value: "full", label: "เต็มเดือน" },
];

const LEGEND = [
  { label: "งานแต่งจริง", dot: "bg-champagne" },
  { label: "พรีเวดดิ้ง", dot: "bg-blush" },
  { label: "ฟิตติ้งชุด", dot: "bg-mauve" },
  { label: "สตูดิโอ/ประชุม", dot: "bg-sage" },
];

const LEGEND_END = [
  { label: "ลา/หยุด", dot: "bg-leave-pattern border border-sand" },
  { label: "คิวชน!", dot: "bg-terracotta", labelClass: "text-terracotta font-medium" },
];

interface TeamToolbarProps {
  month: number;
  onMonthChange: (month: number) => void;
  /** Null hides the choice, on views that always show the whole month. */
  period: Period | null;
  onPeriodChange: (period: Period) => void;
  search: string;
  onSearchChange: (value: string) => void;
  data: TeamData;
  departments: ReadonlySet<string>;
  onDepartmentsChange: (departments: ReadonlySet<string>) => void;
}

export function TeamToolbar({
  month,
  onMonthChange,
  period,
  onPeriodChange,
  search,
  onSearchChange,
  data,
  departments,
  onDepartmentsChange,
}: TeamToolbarProps) {
  const showToast = useToast();
  const { staff } = data;
  const meta = MONTHS_META[month];
  const jobTypeOf = jobTypeLookup(data);
  const addedTypes = data.jobTypes.map(({ id, name }) => ({ label: name, dot: jobTypeOf(id).dot }));

  return (
    <div className="max-w-[1520px] w-full mx-auto px-4 @sm:px-6 pt-5">
      <ToolbarCard>
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <MonthButtons month={month} onMonthChange={onMonthChange} />
            <div className="flex items-baseline gap-2 flex-wrap max-sm:flex-1">
              <h2 className="text-lg @sm:text-2xl font-semibold text-espresso">
                {`${meta.th} 2570`}
              </h2>
              <span className="font-editorial text-lg italic text-goldDark">
                {`${meta.en} ${YEAR}`}
              </span>
              <SeasonBadge season={meta.season} label={SEASON_LABELS[month]} />
            </div>
            {period && (
              <div className="max-sm:order-2 max-sm:w-full inline-flex bg-ivory p-1 rounded-xl border border-sand text-xs">
                {PERIODS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === period}
                    onClick={() => onPeriodChange(value)}
                    className={`max-sm:flex-1 max-sm:px-1 max-sm:text-[11px] whitespace-nowrap max-lg:py-2 px-2.5 py-1 rounded-lg font-medium transition-all ${
                      value === period
                        ? "bg-white text-espresso"
                        : "text-taupe hover:text-espresso"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchField
              value={search}
              onChange={onSearchChange}
              placeholder="ค้นหาชื่อบ่าวสาว / ชื่อทีมงาน..."
              className="@sm:flex-initial"
              inputClass="@sm:w-56 focus:border-champagne"
            />
            <MonthSelect month={month} onMonthChange={onMonthChange} />
          </div>
        </div>

        <div className="flex flex-col @md:flex-row @md:items-center justify-between gap-3 pt-3 border-t border-cream">
          <FilterChips
            allLabel={`ทุกแผนก (${staff.length})`}
            options={getDepartments(data).map(({ id, short, color, soft }) => ({
              key: id,
              label: `${short} (${staff.filter((s) => s.dept === id).length})`,
              dot: color,
              activeClass: soft,
            }))}
            active={departments}
            onChange={onDepartmentsChange}
            onEmpty={() => showToast("ต้องเลือกแสดงอย่างน้อย 1 แผนก")}
          />
          <Legend
            items={[...LEGEND, ...addedTypes, ...LEGEND_END]}
            dotClass="rounded-sm"
            gap="gap-1.5"
          />
        </div>
      </ToolbarCard>
    </div>
  );
}
