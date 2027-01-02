import { useState } from "react";
import { SEASON_LABELS } from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import type { Deal, SalesData } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { parseDate, toDateStr } from "@/lib/dates";
import {
  dealsInMonth,
  formatBahtShort,
  getPersonResult,
  getSalesLabel,
  getTotals,
} from "@/lib/sales";
import { MonthGrid } from "@/components/studio/month-grid";
import {
  MonthButtons,
  MonthSelect,
  SearchField,
  SeasonBadge,
  ToolbarCard,
} from "@/components/studio/toolbar";
import { SalesKpis } from "./sales-kpis";
import { SellerChips, type SellerFilter } from "./seller-chips";
import { DayDeals, Leaderboard } from "./side-panel";

interface SalesCalendarProps extends SellerFilter {
  data: SalesData;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onAddDeal: () => void;
  onEditDeal: (deal: Deal) => void;
  onOpenPerson: (id: string) => void;
}

export function SalesCalendar({
  data: { salespeople, deals },
  selectedDate,
  onSelectDate,
  hidden,
  onHiddenChange,
  onAddDeal,
  onEditDeal,
  onOpenPerson,
}: SalesCalendarProps) {
  const [search, setSearch] = useState("");

  const { month } = parseDate(selectedDate);
  const meta = MONTHS_META[month];
  const query = search.trim().toLowerCase();

  const team = salespeople.filter((person) => !hidden.has(person.id));
  const monthDeals = dealsInMonth(deals, month).filter((deal) => !hidden.has(deal.spId));
  const results = team.map((person) => getPersonResult(person, monthDeals, month));

  // Searching narrows the calendar only; the month's totals stay complete.
  const dealsByDate = Map.groupBy(
    monthDeals.filter((deal) =>
      `${deal.code} ${deal.couple} ${deal.phone ?? ""} ${deal.lineId ?? ""} ${deal.pkg} ${deal.channel} ${deal.note} ${getSalesLabel(salespeople, deal.spId).name}`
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
      list && (
        <span className="hidden @md:inline text-[10px] font-bold text-sage">
          {formatBahtShort(getTotals(list).sales)}
        </span>
      )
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
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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

        <div className="pt-3 border-t border-cream">
          <SellerChips
            salespeople={salespeople}
            hidden={hidden}
            onHiddenChange={onHiddenChange}
          />
        </div>
      </ToolbarCard>

      <SalesKpis
        dealCount={monthDeals.length}
        totals={getTotals(monthDeals)}
        target={team.reduce((total, person) => total + person.monthlyTarget, 0)}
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
            onAdd={onAddDeal}
            onEdit={onEditDeal}
          />
          <Leaderboard results={results} onOpenPerson={onOpenPerson} />
        </aside>
      </div>
    </section>
  );
}
