import { useState } from "react";
import { PACKAGE_THEMES, SEASON_LABELS } from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import type { CommissionBasis, Deal, SalesData } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { daysInMonth, parseDate, toDateStr } from "@/lib/dates";
import {
  dealsInMonth,
  formatBahtShort,
  getCutoffDay,
  getPersonMonth,
  getSalesLabel,
  getTotals,
} from "@/lib/sales";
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
import { SalesKpis } from "./sales-kpis";
import { DayDeals, Leaderboard } from "./side-panel";

const LEGEND = [
  { label: "ตัดรอบคอมฯ", dot: "bg-champagne" },
  { label: "จ่ายค่าคอมฯ (สิ้นเดือน)", dot: "bg-sage" },
  { label: "วันหยุด / เทศกาล", dot: "bg-terracotta" },
];

const BASES: { value: CommissionBasis; label: string }[] = [
  { value: "collected", label: "คิดจากยอดรับจริง" },
  { value: "contract", label: "คิดจากยอดขายเต็ม" },
];

interface SalesCalendarProps {
  data: SalesData;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onBasisChange: (basis: CommissionBasis) => void;
  onAddDeal: () => void;
  onEditDeal: (deal: Deal) => void;
  onOpenPerson: (id: string) => void;
}

export function SalesCalendar({
  data: { salespeople, deals, commBasis, cutoffDay },
  selectedDate,
  onSelectDate,
  onBasisChange,
  onAddDeal,
  onEditDeal,
  onOpenPerson,
}: SalesCalendarProps) {
  const showToast = useToast();
  const [search, setSearch] = useState("");
  // The hidden ones, so that someone added later shows up by themselves.
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

  const { month } = parseDate(selectedDate);
  const meta = MONTHS_META[month];
  const query = search.trim().toLowerCase();
  const cutoffDate = toDateStr(month, getCutoffDay(cutoffDay, month));
  const payday = toDateStr(month, daysInMonth(month));

  const team = salespeople.filter((person) => !hidden.has(person.id));
  const monthDeals = dealsInMonth(deals, month).filter((deal) => !hidden.has(deal.spId));
  const results = team.map((person) => getPersonMonth(person, monthDeals, commBasis));

  // Searching narrows the calendar only; the month's totals stay complete.
  const dealsByDate = Map.groupBy(
    monthDeals.filter((deal) =>
      `${deal.code} ${deal.couple} ${deal.pkg} ${deal.channel} ${deal.note} ${getSalesLabel(salespeople, deal.spId).name}`
        .toLowerCase()
        .includes(query),
    ),
    (deal) => deal.date,
  );
  const itemsByDate = new Map(
    [...dealsByDate].map(([date, list]) => [
      date,
      list.map((deal) => {
        const { name, dot, badge } = getSalesLabel(salespeople, deal.spId);
        return {
          key: deal.id,
          title: `${name}: ${deal.couple} (${formatBaht(deal.dealValue)})`,
          dot,
          pillClass: `justify-between leading-tight ${badge}`,
          content: (
            <>
              <span className="truncate font-medium">{`${name} · ${deal.couple}`}</span>
              <span className="shrink-0 font-bold">{formatBahtShort(deal.dealValue)}</span>
            </>
          ),
          onOpen: () => onEditDeal(deal),
        };
      }),
    ]),
  );

  function changeMonth(next: number) {
    if (next !== month) onSelectDate(toDateStr(next, 1));
  }

  function renderBadge(date: string) {
    const list = dealsByDate.get(date);
    return (
      <div className="hidden @md:flex flex-wrap justify-end items-center gap-1">
        {date === cutoffDate && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-champagne text-white">
            ตัดรอบคอมฯ
          </span>
        )}
        {date === payday && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-sage text-white">
            จ่ายคอมฯ
          </span>
        )}
        {list && (
          <span className="text-[10px] font-bold text-sage">
            {formatBahtShort(getTotals(list, commBasis).sales)}
          </span>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <ToolbarCard>
        <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3">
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
                {`ตัดรอบค่าคอมฯ วันที่ ${cutoffDay} ของทุกเดือน`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="ฐานคำนวณค่าคอมฯ"
              className="max-sm:w-full inline-flex bg-ivory p-1 rounded-xl border border-sand text-xs"
            >
              {BASES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === commBasis}
                  onClick={() => value !== commBasis && onBasisChange(value)}
                  className={`max-sm:flex-1 whitespace-nowrap max-lg:py-2 px-2.5 py-1 rounded-lg font-medium transition-all ${
                    value === commBasis ? "bg-white text-sage" : "text-taupe hover:text-espresso"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="ค้นหาบ่าวสาว / แพ็กเกจ / รหัสดีล..."
              className="@sm:flex-initial"
              inputClass="@sm:w-56"
            />
            <MonthSelect month={month} onMonthChange={changeMonth} />
          </div>
        </div>

        <div className="flex flex-col @md:flex-row @md:items-center justify-between gap-2.5 pt-3 border-t border-cream">
          <FilterChips
            allLabel={`เซลล์ทุกคน (${salespeople.length})`}
            options={salespeople.map(({ id, name, baseRate, theme }) => ({
              key: id,
              label: `${name} (${baseRate}%)`,
              dot: PACKAGE_THEMES[theme].dot,
              activeClass: PACKAGE_THEMES[theme].badge,
            }))}
            active={new Set(team.map((person) => person.id))}
            onChange={(shown) =>
              setHidden(new Set(salespeople.map(({ id }) => id).filter((id) => !shown.has(id))))
            }
            onEmpty={() => showToast("ต้องเลือกแสดงเซลล์อย่างน้อย 1 คน")}
          />
          <Legend items={LEGEND} dotClass="rounded-sm" gap="gap-1.5" />
        </div>
      </ToolbarCard>

      <SalesKpis
        month={month}
        cutoffDay={getCutoffDay(cutoffDay, month)}
        dealCount={monthDeals.length}
        totals={getTotals(monthDeals, commBasis)}
        target={team.reduce((total, person) => total + person.monthlyTarget, 0)}
        bonus={results.reduce((total, result) => total + result.bonus, 0)}
      />

      <div className="grid grid-cols-1 @lg:grid-cols-12 gap-5 items-start">
        <MonthGrid
          month={month}
          selectedDate={selectedDate}
          onSelectDay={onSelectDate}
          itemsByDate={itemsByDate}
          unit="ดีล"
          renderBadge={renderBadge}
          className="@lg:col-span-8 @xl:col-span-9"
          dayHeight="min-h-[58px] @sm:min-h-[126px]"
          blankHeight="min-h-[58px] @sm:min-h-[126px]"
        />
        <aside className="@lg:col-span-4 @xl:col-span-3 space-y-4">
          <DayDeals
            date={selectedDate}
            deals={dealsByDate.get(selectedDate) ?? []}
            salespeople={salespeople}
            basis={commBasis}
            isCutoff={selectedDate === cutoffDate}
            isPayday={selectedDate === payday}
            onAdd={onAddDeal}
            onEdit={onEditDeal}
          />
          <Leaderboard results={results} onOpenPerson={onOpenPerson} />
        </aside>
      </div>
    </section>
  );
}
