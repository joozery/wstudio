import {
  MILESTONES,
  MILESTONE_KEYS,
  SEASON_LABELS,
  type Booking,
  type BookingData,
  type MilestoneKey,
} from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import {
  getMilestones,
  getPackageLabel,
  getQuotaLevel,
  getShoots,
  type QuotaLevel,
} from "@/lib/bookings";
import { parseDate, toDateStr } from "@/lib/dates";
import { MonthGrid } from "@/components/studio/month-grid";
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
import { DayPanel, PackageRates, UndatedBookings } from "./side-panel";

const MILESTONE_OPTIONS = MILESTONE_KEYS.map((key) => ({
  key,
  label: MILESTONES[key].label,
  dot: MILESTONES[key].dot,
  activeClass: MILESTONES[key].pill,
}));

const LEGEND = [
  { label: "ว่างรับคิวถ่าย", dot: "bg-sage" },
  { label: "ใกล้เต็ม", dot: "bg-amberTone" },
  { label: "คิวถ่ายเต็ม", dot: "bg-terracotta", labelClass: "text-terracotta font-medium" },
];

const QUOTA_CHIPS: Record<QuotaLevel, { label: string; className: string }> = {
  full: { label: "เต็ม", className: "font-semibold bg-terraSoft text-terracotta" },
  almost: { label: "ถ่าย", className: "font-semibold bg-amberSoft text-amberTone" },
  free: { label: "ถ่าย", className: "font-medium bg-sageSoft text-sage" },
};

interface CalendarViewProps {
  data: BookingData;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  milestones: ReadonlySet<MilestoneKey>;
  onMilestonesChange: (milestones: ReadonlySet<MilestoneKey>) => void;
  onAdd: () => void;
  onEdit: (booking: Booking) => void;
  onPay: (booking: Booking) => void;
  onOpenPackage: (id: string) => void;
}

export function CalendarView({
  data: { bookings, packages, dailyShootQuota: quota },
  selectedDate,
  onSelectDate,
  search,
  onSearchChange,
  milestones,
  onMilestonesChange,
  onAdd,
  onEdit,
  onPay,
  onOpenPackage,
}: CalendarViewProps) {
  const showToast = useToast();
  const { month } = parseDate(selectedDate);
  const meta = MONTHS_META[month];
  const query = search.trim().toLowerCase();

  const found = bookings.filter((b) =>
    `${b.coupleName} ${b.bookingCode} ${b.phone} ${b.salesAE} ${b.studioSet} ${b.venue} ${getPackageLabel(packages, b.packageType).name}`
      .toLowerCase()
      .includes(query),
  );
  const milestonesByDate = Map.groupBy(getMilestones(found, milestones), (item) => item.date);
  const itemsByDate = new Map(
    [...milestonesByDate].map(([date, items]) => [
      date,
      items.map(({ type, booking }) => {
        const { label, short, dot, pill } = MILESTONES[type];
        return {
          key: `${type}-${booking.id}`,
          title: `${label}: ${booking.coupleName}`,
          dot,
          pillClass: `leading-tight ${pill}`,
          content: (
            <>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
              <span className="font-semibold shrink-0">{short}:</span>
              <span className="truncate">{booking.coupleName}</span>
            </>
          ),
          onOpen: () => onEdit(booking),
        };
      }),
    ]),
  );

  function changeMonth(next: number) {
    if (next !== month) onSelectDate(toDateStr(next, 1));
  }

  function renderBadge(date: string) {
    const shoots = getShoots(bookings, date).length;
    if (shoots === 0) return null;
    const chip = QUOTA_CHIPS[getQuotaLevel(shoots, quota)];
    return (
      <div className="hidden @md:block">
        <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${chip.className}`}>
          {`${chip.label} ${shoots}/${quota}`}
        </span>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <ToolbarCard>
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <MonthButtons month={month} onMonthChange={changeMonth} />
            <div className="max-sm:flex-1">
              <div className="flex items-baseline gap-2.5 max-sm:gap-x-1.5 max-sm:gap-y-1 flex-wrap">
                <h2 className="text-xl @sm:text-2xl font-semibold text-espresso">
                  {`${meta.th} 2570`}
                </h2>
                <span className="font-editorial text-lg max-sm:text-base @sm:text-xl italic text-goldDark">
                  {`${meta.en} ${YEAR}`}
                </span>
                <SeasonBadge season={meta.season} label={SEASON_LABELS[month]} />
              </div>
              <p className="max-sm:hidden text-xs text-taupe mt-0.5">
                โควตาถ่ายงานสูงสุด <strong className="text-espresso">{`${quota} คิว/วัน`}</strong> ·
                คลิกที่วันใดก็ได้เพื่อดูรายละเอียดคิวและรับจองเพิ่ม
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchField
              value={search}
              onChange={onSearchChange}
              placeholder="ค้นหาบ่าวสาว / รหัสจอง / เบอร์โทร..."
              className="@sm:flex-initial"
              inputClass="@sm:w-60"
            />
            <MonthSelect month={month} onMonthChange={changeMonth} />
          </div>
        </div>

        <div className="flex flex-col @md:flex-row @md:items-center justify-between gap-2.5 pt-3 border-t border-cream">
          <FilterChips
            allLabel="ทุกขั้นตอน"
            options={MILESTONE_OPTIONS}
            active={milestones}
            onChange={onMilestonesChange}
            onEmpty={() => showToast("ต้องเลือกแสดงอย่างน้อย 1 ประเภทกำหนดการ")}
          />
          <Legend items={LEGEND} dotClass="rounded-full" gap="gap-1" />
        </div>
      </ToolbarCard>

      <div className="grid grid-cols-1 @lg:grid-cols-12 gap-5 items-start">
        <MonthGrid
          month={month}
          selectedDate={selectedDate}
          onSelectDay={onSelectDate}
          itemsByDate={itemsByDate}
          unit="คิว"
          renderBadge={renderBadge}
          className="@lg:col-span-8 @xl:col-span-9"
          dayHeight="min-h-[58px] @sm:min-h-[126px]"
          blankHeight="min-h-[58px] @sm:min-h-[124px]"
        />
        <aside className="@lg:col-span-4 @xl:col-span-3 space-y-4">
          <DayPanel
            date={selectedDate}
            milestones={milestonesByDate.get(selectedDate) ?? []}
            shoots={getShoots(bookings, selectedDate).length}
            quota={quota}
            packages={packages}
            onAdd={onAdd}
            onEdit={onEdit}
            onPay={onPay}
          />
          <UndatedBookings bookings={found} onEdit={onEdit} />
          <PackageRates packages={packages} onOpenPackage={onOpenPackage} />
        </aside>
      </div>
    </section>
  );
}
