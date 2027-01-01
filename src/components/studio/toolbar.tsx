import type { ReactNode } from "react";
import { MONTHS_META, type Season } from "@/data/calendar";
import { Icon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";

const NAV_BUTTON =
  "w-9 h-9 max-lg:w-11 max-lg:h-11 rounded-xl border border-sand hover:bg-cream flex items-center justify-center text-espresso transition-colors";

interface MonthProps {
  month: number;
  onMonthChange: (month: number) => void;
}

export function MonthButtons({ month, onMonthChange }: MonthProps) {
  return (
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
  );
}

const MONTH_OPTIONS = MONTHS_META.map((m, i) => ({
  value: String(i),
  label: `${m.th} 2570 (${m.en})`,
}));

export function MonthSelect({ month, onMonthChange }: MonthProps) {
  return (
    <Select
      value={String(month)}
      onValueChange={(value) => onMonthChange(Number(value))}
      options={MONTH_OPTIONS}
      aria-label="เลือกเดือน"
      className="w-[207px] max-sm:w-[148px] @sm:w-[234px] h-[38px] max-sm:h-11 @sm:h-[41px] px-3 text-xs @sm:text-sm"
    />
  );
}

export const SEASON_BADGES: Record<Season, string> = {
  peak: "bg-blushSoft text-blush border-blush/25",
  mid: "bg-cream text-goldDark border-champagne/35",
  low: "bg-sageSoft text-sage border-sage/25",
};

export function SeasonBadge({ season, label }: { season: Season; label: string }) {
  return (
    <span
      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${SEASON_BADGES[season]}`}
    >
      {label}
    </span>
  );
}

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Classes for the surrounding box and for the input's width. */
  className: string;
  inputClass: string;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
  inputClass,
}: SearchFieldProps) {
  return (
    <div className={`relative flex-1 ${className}`.trimEnd()}>
      <Icon
        name="search"
        className="w-4 h-4 text-taupe absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder.replace(/\.+$/, "")}
        className={`w-full pl-9 pr-3 py-2 max-sm:h-11 rounded-xl border border-sand bg-ivory/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 text-xs @sm:text-sm ${inputClass}`}
      />
    </div>
  );
}

/** On phones, chips stay on one line that scrolls sideways to the screen edge. */
export const CHIP_ROW =
  "max-md:flex-nowrap max-md:overflow-x-auto max-md:-mx-4 max-md:px-4 no-scrollbar max-md:[&>button]:shrink-0 max-lg:[&>button]:px-3.5 max-lg:[&>button]:py-2";

interface FilterChipsProps<K extends string> {
  allLabel: string;
  options: { key: K; label: string; dot: string; activeClass: string }[];
  active: ReadonlySet<K>;
  onChange: (active: ReadonlySet<K>) => void;
  /** Called instead of `onChange` when the last active option is clicked. */
  onEmpty: () => void;
}

export function FilterChips<K extends string>({
  allLabel,
  options,
  active,
  onChange,
  onEmpty,
}: FilterChipsProps<K>) {
  function toggle(key: K) {
    const next = new Set(active);
    if (!next.delete(key)) next.add(key);
    if (next.size === 0) onEmpty();
    else onChange(next);
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${CHIP_ROW}`}>
      <button
        type="button"
        onClick={() => onChange(new Set(options.map((option) => option.key)))}
        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
          active.size === options.length
            ? "bg-espresso text-white border-espresso"
            : "bg-white text-taupe border-sand hover:border-champagne"
        }`}
      >
        {allLabel}
      </button>
      {options.map(({ key, label, dot, activeClass }) => {
        const on = active.has(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(key)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
              on ? activeClass : "bg-white text-taupe/60 border-sand/60 line-through"
            }`}
          >
            <span className={`${on ? "" : "opacity-40 "}w-2 h-2 rounded-full ${dot}`} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface LegendProps {
  items: { label: string; dot: string; labelClass?: string }[];
  dotClass: string;
  gap: string;
}

export function Legend({ items, dotClass, gap }: LegendProps) {
  return (
    <div className="flex flex-wrap max-sm:gap-x-3 max-sm:gap-y-1.5 items-center gap-3 text-[11px] text-taupe">
      {items.map(({ label, dot, labelClass = "" }) => (
        <span key={label} className={`inline-flex items-center ${gap} ${labelClass}`.trimEnd()}>
          <span className={`w-2.5 h-2.5 ${dotClass} ${dot}`} />
          {label}
        </span>
      ))}
    </div>
  );
}

export function ToolbarCard({ children }: { children: ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm space-y-3.5">
      {children}
    </div>
  );
}
