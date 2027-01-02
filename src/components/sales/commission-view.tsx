import { useState } from "react";
import { PACKAGE_THEMES } from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import { PAYOUT_STATUSES, type Deal, type SalesData } from "@/data/sales";
import { formatBaht, formatShortDate } from "@/lib/bookings";
import {
  dealsInMonth,
  getCommission,
  getPersonResult,
  getSalesLabel,
  getTotals,
  PAYOUT_BADGES,
  type PersonResult,
} from "@/lib/sales";
import { MonthButtons, MonthSelect, ToolbarCard } from "@/components/studio/toolbar";
import { Select } from "@/components/ui/select";
import { SellerChips, type SellerFilter } from "./seller-chips";

const SCOPES = [
  { yearly: false, label: "เฉพาะเดือนนี้" },
  { yearly: true, label: `สะสมทั้งปี ${YEAR}` },
];

const ALL = "all";
const PAYOUT_OPTIONS = [{ value: ALL, label: "ทุกสถานะจ่ายคอมฯ" }, ...PAYOUT_STATUSES];

interface DealActions {
  onEditDeal: (deal: Deal) => void;
  /** Moves the deal on to the next payout status. */
  onCycleStatus: (deal: Deal) => void;
}

interface CommissionViewProps extends SellerFilter, DealActions {
  data: SalesData;
  month: number;
  onMonthChange: (month: number) => void;
  /** Shows the whole year instead of `month`. */
  yearly: boolean;
  onYearlyChange: (yearly: boolean) => void;
  onOpenPerson: (id: string) => void;
  onOpenSlip: (id: string) => void;
  onPayAll: (result: PersonResult) => void;
  onExportCsv: () => void;
}

export function CommissionView({
  data: { salespeople, deals, commBasis },
  month,
  onMonthChange,
  yearly,
  onYearlyChange,
  hidden,
  onHiddenChange,
  onOpenPerson,
  onOpenSlip,
  onPayAll,
  onExportCsv,
  ...dealActions
}: CommissionViewProps) {
  const [payout, setPayout] = useState(ALL);
  const meta = MONTHS_META[month];
  const period = yearly ? undefined : month;

  const results = salespeople
    .filter((person) => !hidden.has(person.id))
    .map((person) => getPersonResult(person, deals, commBasis, period))
    .sort((a, b) => b.sales - a.sales);
  const ledger = (yearly ? deals : dealsInMonth(deals, month))
    .filter(
      (deal) => !hidden.has(deal.spId) && (payout === ALL || deal.payoutStatus === payout),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-5">
      <ToolbarCard>
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg @sm:text-xl font-semibold text-espresso">
              {yearly
                ? `ยอดขาย & ค่าคอมมิชชันสะสมทั้งปี ${YEAR} (พ.ศ. 2570)`
                : `ยอดขาย & ค่าคอมมิชชัน เดือน${meta.th} 2570`}
            </h2>
            <p className="text-xs text-taupe mt-0.5">
              {commBasis === "collected"
                ? "คอมฯ คิดจากยอดรับเงินจริง"
                : "คอมฯ คิดจากยอดขายเต็ม"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="ช่วงเวลา"
              className="max-sm:w-full inline-flex bg-ivory p-1 rounded-xl border border-sand text-xs"
            >
              {SCOPES.map((scope) => (
                <button
                  key={scope.label}
                  type="button"
                  aria-pressed={scope.yearly === yearly}
                  onClick={() => onYearlyChange(scope.yearly)}
                  className={`max-sm:flex-1 whitespace-nowrap max-lg:py-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                    scope.yearly === yearly
                      ? "bg-white text-sage"
                      : "text-taupe hover:text-espresso"
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>
            {!yearly && (
              <>
                <MonthButtons month={month} onMonthChange={onMonthChange} />
                <MonthSelect month={month} onMonthChange={onMonthChange} />
              </>
            )}
            <button
              type="button"
              onClick={onExportCsv}
              className="px-3.5 py-2 max-lg:py-2.5 rounded-xl bg-sageSoft text-sage hover:bg-sage hover:text-white text-xs font-medium transition-colors"
            >
              ส่งออก Excel (.CSV)
            </button>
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

      <div className="grid grid-cols-1 @md:grid-cols-2 gap-4">
        {results.map((result, index) => (
          <PersonCard
            key={result.person.id}
            result={result}
            rank={index + 1}
            yearly={yearly}
            onOpenPerson={() => onOpenPerson(result.person.id)}
            onOpenSlip={() => onOpenSlip(result.person.id)}
            onPayAll={() => onPayAll(result)}
          />
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
        <div className="p-4 @sm:p-5 border-b border-cream flex flex-col @sm:flex-row @sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-espresso">
              รายการปิดการขายและสถานะการจ่ายคอมฯ
            </h3>
            <p className="text-xs text-taupe">
              {`${ledger.length} รายการ · กดที่สถานะเพื่อเปลี่ยนเป็นขั้นถัดไป`}
            </p>
          </div>
          <Select
            value={payout}
            onValueChange={setPayout}
            options={PAYOUT_OPTIONS}
            aria-label="กรองตามสถานะจ่ายคอมฯ"
            className="w-full @sm:w-[200px] h-[38px] max-sm:h-11 px-3 text-xs"
          />
        </div>
        <Ledger
          deals={ledger}
          data={{ salespeople, commBasis }}
          {...dealActions}
        />
      </div>
    </section>
  );
}

interface PersonCardProps {
  result: PersonResult;
  rank: number;
  yearly: boolean;
  onOpenPerson: () => void;
  onOpenSlip: () => void;
  onPayAll: () => void;
}

function PersonCard({
  result,
  rank,
  yearly,
  onOpenPerson,
  onOpenSlip,
  onPayAll,
}: PersonCardProps) {
  const { person, deals, sales, target, percent, monthsHit, bonus } = result;
  const { dot, badge } = PACKAGE_THEMES[person.theme];
  const reached = target > 0 && sales >= target;
  const missing = Math.max(0, target - sales);
  const unpaid = deals.filter((deal) => deal.payoutStatus !== "จ่ายแล้ว").length;

  return (
    <article
      aria-label={person.name}
      className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm flex flex-col justify-between gap-4"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shrink-0 ${dot}`}
            >
              {rank}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base font-semibold text-espresso">{person.name}</h3>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${badge}`}>
                  {`เรท ${person.baseRate}%`}
                </span>
                {monthsHit > 0 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sageSoft text-sage">
                    {yearly ? `ทะลุเป้า ${monthsHit} เดือน` : "ทะลุเป้า!"}
                  </span>
                )}
              </div>
              <p className="text-xs text-taupe">
                {[person.role, `ปิดได้ ${deals.length} ดีล`].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-taupe">คอมฯ + โบนัส</div>
            <div className="text-xl font-bold text-sage">{formatBaht(result.payout)}</div>
          </div>
        </div>

        <div className="mt-4 p-3 rounded-xl bg-ivory border border-sand/80">
          <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
            <span className="text-taupe">{`เป้ายอดขาย ${formatBaht(target)}`}</span>
            <span className={`font-bold ${reached ? "text-sage" : "text-goldDark"}`}>
              {`${percent}%`}
            </span>
          </div>
          <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${reached ? "bg-sage" : dot}`}
              style={{ width: `${Math.min(100, percent)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-taupe mt-1.5">
            <span>
              ยอดขายจริง: <strong className="text-espresso">{formatBaht(sales)}</strong>
            </span>
            {target > 0 && (
              <span>{missing > 0 ? `ขาดอีก ${formatBaht(missing)}` : "ถึงเป้าแล้ว"}</span>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2.5 mt-3 text-center">
          <Amount label="ยอดรับเงินจริง" value={result.collected} className="text-espresso" />
          <Amount label="คอมฯ จากดีล" value={result.commission} className="text-goldDark" />
          <Amount
            label="โบนัสถึงเป้า"
            value={bonus}
            className={bonus > 0 ? "text-sage" : "text-taupe"}
          />
        </dl>
      </div>

      <div className="pt-3 border-t border-cream flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenPerson}
          className="max-lg:py-2 text-xs text-taupe hover:text-espresso underline"
        >
          ปรับเป้า / เรทคอมฯ
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {!yearly && unpaid > 0 && (
            <button
              type="button"
              onClick={onPayAll}
              className="px-3 py-1.5 max-lg:py-2.5 rounded-xl bg-sageSoft hover:bg-sage text-sage hover:text-white text-xs font-medium transition-colors"
            >
              {`จ่ายครบทุกดีล (${unpaid})`}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSlip}
            className="px-3.5 py-1.5 max-lg:py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs font-medium transition-colors"
          >
            ออกใบสรุปคอมฯ
          </button>
        </div>
      </div>
    </article>
  );
}

function Amount({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className="p-2.5 rounded-xl border border-sand/80">
      <dt className="text-[10px] text-taupe">{label}</dt>
      <dd className={`text-xs @sm:text-sm font-bold mt-0.5 ${className}`}>{formatBaht(value)}</dd>
    </div>
  );
}

interface LedgerProps extends DealActions {
  deals: Deal[];
  data: Pick<SalesData, "salespeople" | "commBasis">;
}

const CELL = "py-2.5 px-3.5";
const HEADINGS = [
  { label: "วันที่ปิดขาย", align: "" },
  { label: "เซลล์", align: "" },
  { label: "คู่บ่าวสาว / แพ็กเกจ", align: "" },
  { label: "ช่องทาง", align: "" },
  { label: "ยอดขายสุทธิ", align: "text-right" },
  { label: "รับเงินจริง", align: "text-right" },
  { label: "เรท", align: "text-center" },
  { label: "ค่าคอมฯ", align: "text-right" },
  { label: "สถานะจ่าย", align: "text-center" },
  { label: "จัดการ", align: "text-right" },
];

function Ledger({
  deals,
  data: { salespeople, commBasis },
  onEditDeal,
  onCycleStatus,
}: LedgerProps) {
  if (deals.length === 0) {
    return <p className="py-10 text-center text-sm text-taupe">ไม่มีรายการขายในช่วงนี้</p>;
  }
  const totals = getTotals(deals, commBasis);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse whitespace-nowrap">
        <thead>
          <tr className="bg-cream/65 border-b border-sand text-xs text-taupe">
            {HEADINGS.map(({ label, align }) => (
              <th key={label} className={`py-3 px-3.5 font-semibold ${align}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-cream text-xs @sm:text-sm">
          {deals.map((deal) => {
            const seller = getSalesLabel(salespeople, deal.spId);
            return (
              <tr key={deal.id} className="hover:bg-ivory/65 transition-colors">
                <td className={`${CELL} font-medium`}>{formatShortDate(deal.date)}</td>
                <td className={CELL}>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${seller.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${seller.dot}`} />
                    {seller.name}
                  </span>
                </td>
                <td className={CELL}>
                  <div className="font-semibold">{deal.couple}</div>
                  <div className="text-[11px] text-taupe">
                    {[deal.pkg, deal.code].filter(Boolean).join(" · ")}
                  </div>
                </td>
                <td className={`${CELL} text-xs text-taupe`}>{deal.channel}</td>
                <td className={`${CELL} text-right font-semibold`}>{formatBaht(deal.dealValue)}</td>
                <td className={`${CELL} text-right font-medium text-sage`}>
                  {formatBaht(deal.paidAmount)}
                </td>
                <td className={`${CELL} text-center font-medium text-goldDark`}>
                  {`${deal.rate}%`}
                </td>
                <td className={`${CELL} text-right font-bold text-sage`}>
                  {formatBaht(getCommission(deal, commBasis))}
                </td>
                <td className={`${CELL} text-center`}>
                  <button
                    type="button"
                    onClick={() => onCycleStatus(deal)}
                    title="กดเพื่อเปลี่ยนสถานะจ่าย"
                    aria-label={`เปลี่ยนสถานะจ่ายของ ${deal.couple} (${deal.payoutStatus})`}
                    className={`text-[11px] font-medium px-2.5 py-1 max-lg:py-2 rounded-full hover:brightness-95 transition-all ${PAYOUT_BADGES[deal.payoutStatus]}`}
                  >
                    {deal.payoutStatus}
                  </button>
                </td>
                <td className={`${CELL} text-right`}>
                  <button
                    type="button"
                    onClick={() => onEditDeal(deal)}
                    aria-label={`แก้ไขดีลของ ${deal.couple}`}
                    className="px-2.5 py-1 max-lg:py-2 rounded-lg bg-cream hover:bg-sand/75 text-xs font-medium"
                  >
                    แก้ไข
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-cream/60 font-bold border-t-2 border-sand text-xs @sm:text-sm">
            <td colSpan={4} className="py-3 px-3.5">{`รวม ${deals.length} ดีล`}</td>
            <td className="py-3 px-3.5 text-right">{formatBaht(totals.sales)}</td>
            <td className="py-3 px-3.5 text-right text-sage">{formatBaht(totals.collected)}</td>
            <td />
            <td className="py-3 px-3.5 text-right text-sage">{formatBaht(totals.commission)}</td>
            <td colSpan={2} className="py-3 px-3.5 text-[11px] font-normal text-taupe">
              ยังไม่รวมโบนัส
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
