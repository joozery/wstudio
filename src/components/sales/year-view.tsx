import { PACKAGE_THEMES } from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import type { SalesData } from "@/data/sales";
import { formatBaht, MONTHS_SHORT_TH } from "@/lib/bookings";
import {
  formatBahtShort,
  getCutoffDay,
  getPersonResult,
  getYear,
  toPercent,
} from "@/lib/sales";
import { Legend, ToolbarCard } from "@/components/studio/toolbar";
import { SellerChips, type SellerFilter } from "./seller-chips";

const CARD = "bg-white rounded-2xl border border-sand shadow-sm overflow-hidden";
const CARD_HEAD = "p-4 @sm:p-5 border-b border-cream";
const HEAD_ROW = "bg-cream/65 border-b border-sand text-xs text-taupe";
const CELL = "py-2.5 px-4";

const LEGEND = [
  { label: "ยอดขายสุทธิ", dot: "bg-champagne" },
  { label: "ยอดรับเงินจริง", dot: "bg-sage" },
];

const MONTH_HEADINGS = [
  { label: "เดือน (พ.ศ. 2570)", align: "" },
  { label: "วันตัดรอบ", align: "" },
  { label: "จำนวนดีล", align: "text-center" },
  { label: "เป้ารวมทีม", align: "text-right" },
  { label: "ยอดขายสุทธิ", align: "text-right" },
  { label: "รับเงินจริง", align: "text-right" },
  { label: "% ถึงเป้า", align: "text-center" },
  { label: "ค่าคอมฯ + โบนัส", align: "text-right" },
];

const PERSON_HEADINGS = [
  { label: "อันดับ / เซลล์", align: "" },
  { label: "จำนวนดีล", align: "text-center" },
  { label: "เป้าทั้งปี", align: "text-right" },
  { label: "ยอดขายสะสม", align: "text-right" },
  { label: "รับเงินจริง", align: "text-right" },
  { label: "เดือนที่ถึงเป้า", align: "text-center" },
  { label: "คอมฯ + โบนัส", align: "text-right" },
];

interface YearViewProps extends SellerFilter {
  data: SalesData;
  onOpenMonth: (month: number) => void;
  onExportCsv: () => void;
}

export function YearView({
  data: { salespeople, deals, commBasis, cutoffDay },
  hidden,
  onHiddenChange,
  onOpenMonth,
  onExportCsv,
}: YearViewProps) {
  const team = salespeople.filter((person) => !hidden.has(person.id));
  const visible = deals.filter((deal) => !hidden.has(deal.spId));
  const { months, total } = getYear(team, visible, commBasis);
  const people = team
    .map((person) => getPersonResult(person, visible, commBasis))
    .sort((a, b) => b.sales - a.sales);
  const formerDeals = visible.filter(
    (deal) => !salespeople.some((person) => person.id === deal.spId),
  ).length;

  const highest = Math.max(1, ...months.flatMap((month) => [month.sales, month.collected]));
  const barHeight = (amount: number) => `${(amount / highest) * 100}%`;

  const stats = [
    {
      label: `ยอดขายทั้งปี (${total.dealCount} ดีล)`,
      value: formatBahtShort(total.sales),
      color: "text-champagne",
    },
    { label: "ยอดรับเงินจริง", value: formatBahtShort(total.collected), color: "text-white" },
    { label: "คอมฯ + โบนัส", value: formatBahtShort(total.payout), color: "text-white" },
    {
      label: "เทียบเป้าทั้งปี",
      value: `${toPercent(total.sales, total.target)}%`,
      color: "text-champagne",
    },
  ];

  return (
    <section className="space-y-5">
      <div className="bg-espresso text-white rounded-2xl p-5 @sm:p-6 shadow-sm flex flex-col @lg:flex-row @lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl @sm:text-2xl font-semibold">{`ภาพรวมยอดขายทั้งปี ${YEAR}`}</h2>
          <p className="text-xs @sm:text-sm text-sand mt-1">
            {`เทียบเป้ารายเดือนและรายเซลล์ พ.ศ. 2570 · ${
              commBasis === "collected" ? "คอมฯ คิดจากยอดรับเงินจริง" : "คอมฯ คิดจากยอดขายเต็ม"
            }`}
          </p>
        </div>
        <dl className="grid grid-cols-2 @sm:grid-cols-4 gap-2.5 @lg:shrink-0">
          {stats.map(({ label, value, color }) => (
            <div
              key={label}
              className="flex flex-col-reverse bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-center"
            >
              <dt className="text-[10px] text-sand">{label}</dt>
              <dd className={`text-base @sm:text-lg font-bold ${color}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ToolbarCard>
        <SellerChips salespeople={salespeople} hidden={hidden} onHiddenChange={onHiddenChange} />
      </ToolbarCard>

      <div className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm">
        <div className="flex flex-col @sm:flex-row @sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-espresso">ยอดขายรายเดือน</h3>
            <p className="text-xs text-taupe">กดที่เดือนเพื่อเปิดปฏิทินยอดขายของเดือนนั้น</p>
          </div>
          <Legend items={LEGEND} dotClass="rounded-sm" gap="gap-1.5" />
        </div>
        <div className="grid grid-cols-6 @sm:grid-cols-12 gap-x-1.5 gap-y-4">
          {months.map(({ month, sales, collected }) => {
            const summary = `${MONTHS_META[month].th} 2570: ยอดขาย ${formatBaht(sales)} รับจริง ${formatBaht(collected)}`;
            return (
              <button
                key={month}
                type="button"
                onClick={() => onOpenMonth(month)}
                title={summary}
                aria-label={summary}
                className="rounded-lg py-1.5 hover:bg-ivory transition-colors"
              >
                <span className="block text-[10px] font-semibold text-taupe">
                  {sales > 0 ? formatBahtShort(sales) : "-"}
                </span>
                <span className="mt-1 h-32 flex items-end justify-center gap-0.5 border-b border-sand">
                  <span
                    className="w-3 @sm:w-4 rounded-t bg-champagne"
                    style={{ height: barHeight(sales) }}
                  />
                  <span
                    className="w-3 @sm:w-4 rounded-t bg-sage"
                    style={{ height: barHeight(collected) }}
                  />
                </span>
                <span className="block text-[11px] font-medium text-espresso mt-1.5">
                  {MONTHS_SHORT_TH[month]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={CARD}>
        <div
          className={`${CARD_HEAD} flex flex-col @sm:flex-row @sm:items-center justify-between gap-2`}
        >
          <h3 className="text-base font-semibold text-espresso">สรุปรายเดือน</h3>
          <button
            type="button"
            onClick={onExportCsv}
            className="self-start @sm:self-center px-3.5 py-2 max-lg:py-2.5 rounded-xl bg-sageSoft text-sage hover:bg-sage hover:text-white text-xs font-medium transition-colors"
          >
            ดาวน์โหลดรายงาน (.CSV)
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <Headings items={MONTH_HEADINGS} />
            <tbody className="divide-y divide-cream text-xs @sm:text-sm">
              {months.map(({ month, ...result }) => {
                const percent = toPercent(result.sales, result.target);
                return (
                  <tr key={month} className="hover:bg-ivory/70 transition-colors">
                    <td className={CELL}>
                      <button
                        type="button"
                        onClick={() => onOpenMonth(month)}
                        className="max-lg:py-1.5 font-semibold hover:text-goldDark hover:underline"
                      >
                        {`${MONTHS_META[month].th} 2570`}
                      </button>
                    </td>
                    <td className={`${CELL} text-taupe`}>
                      {`${getCutoffDay(cutoffDay, month)} ${MONTHS_SHORT_TH[month]} 70`}
                    </td>
                    <td className={`${CELL} text-center`}>{result.dealCount}</td>
                    <td className={`${CELL} text-right text-taupe`}>{formatBaht(result.target)}</td>
                    <td className={`${CELL} text-right font-semibold`}>
                      {formatBaht(result.sales)}
                    </td>
                    <td className={`${CELL} text-right text-sage`}>
                      {formatBaht(result.collected)}
                    </td>
                    <td className={`${CELL} text-center`}>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          percent >= 100 ? "bg-sageSoft text-sage" : "bg-cream text-goldDark"
                        }`}
                      >
                        {`${percent}%`}
                      </span>
                    </td>
                    <td className={`${CELL} text-right font-bold text-goldDark`}>
                      {formatBaht(result.payout)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-cream/65 font-bold border-t-2 border-sand text-xs @sm:text-sm">
                <td colSpan={2} className="py-3 px-4">{`รวมทั้งปี ${YEAR}`}</td>
                <td className="py-3 px-4 text-center">{total.dealCount}</td>
                <td className="py-3 px-4 text-right">{formatBaht(total.target)}</td>
                <td className="py-3 px-4 text-right">{formatBaht(total.sales)}</td>
                <td className="py-3 px-4 text-right text-sage">{formatBaht(total.collected)}</td>
                <td className="py-3 px-4 text-center">
                  {`${toPercent(total.sales, total.target)}%`}
                </td>
                <td className="py-3 px-4 text-right text-goldDark">{formatBaht(total.payout)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className={CARD}>
        <div className={CARD_HEAD}>
          <h3 className="text-base font-semibold text-espresso">ผลงานสะสมรายเซลล์</h3>
          {formerDeals > 0 && (
            <p className="text-xs text-taupe">
              {`ไม่รวม ${formerDeals} ดีลของเซลล์ที่ลบแล้ว ซึ่งยังนับอยู่ในยอดรายเดือน`}
            </p>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <Headings items={PERSON_HEADINGS} />
            <tbody className="divide-y divide-cream text-xs @sm:text-sm">
              {people.map(({ person, ...result }, index) => (
                <tr key={person.id} className="hover:bg-ivory/70 transition-colors">
                  <td className={CELL}>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center ${PACKAGE_THEMES[person.theme].dot}`}
                      >
                        {index + 1}
                      </span>
                      <div>
                        <div className="font-semibold">{person.name}</div>
                        <div className="text-[11px] text-taupe">
                          {[person.role, `เรท ${person.baseRate}%`].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className={`${CELL} text-center`}>{result.deals.length}</td>
                  <td className={`${CELL} text-right text-taupe`}>{formatBaht(result.target)}</td>
                  <td className={`${CELL} text-right font-bold`}>
                    {`${formatBaht(result.sales)} (${result.percent}%)`}
                  </td>
                  <td className={`${CELL} text-right text-sage`}>{formatBaht(result.collected)}</td>
                  <td className={`${CELL} text-center`}>{`${result.monthsHit} / 12`}</td>
                  <td className={`${CELL} text-right font-bold text-goldDark`}>
                    {formatBaht(result.payout)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Headings({ items }: { items: { label: string; align: string }[] }) {
  return (
    <thead>
      <tr className={HEAD_ROW}>
        {items.map(({ label, align }) => (
          <th key={label} className={`py-3 px-4 font-semibold ${align}`}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
}
