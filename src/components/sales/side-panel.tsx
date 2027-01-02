import { PACKAGE_THEMES } from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import { HOLIDAYS_2027 } from "@/data/holidays";
import type { CommissionBasis, Deal, Salesperson } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { DAY_NAMES_TH, parseDate } from "@/lib/dates";
import {
  getCommission,
  getSalesLabel,
  getTotals,
  PAYOUT_BADGES,
  type getPersonMonth,
} from "@/lib/sales";

interface DayDealsProps {
  date: string;
  deals: Deal[];
  salespeople: Salesperson[];
  basis: CommissionBasis;
  isCutoff: boolean;
  isPayday: boolean;
  onAdd: () => void;
  onEdit: (deal: Deal) => void;
}

export function DayDeals({
  date,
  deals,
  salespeople,
  basis,
  isCutoff,
  isPayday,
  onAdd,
  onEdit,
}: DayDealsProps) {
  const { month, day, weekday } = parseDate(date);
  const meta = MONTHS_META[month];
  const totals = getTotals(deals, basis);
  const notes = [
    isCutoff && "วันตัดรอบคำนวณค่าคอมมิชชันประจำเดือน",
    isPayday && "วันโอนค่าคอมมิชชัน",
    HOLIDAYS_2027[date],
  ].filter(Boolean);

  let noteColor = "bg-terraSoft border-terracotta/20 text-terracotta";
  if (isCutoff) noteColor = "bg-amberSoft border-champagne/40 text-goldDark";
  else if (isPayday) noteColor = "bg-sageSoft border-sage/30 text-sage";

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-cream">
        <div>
          <p className="text-[11px] uppercase tracking-wider font-semibold text-goldDark">
            ยอดขายประจำวัน
          </p>
          <h3 className="text-base @sm:text-lg font-semibold text-espresso mt-0.5">
            {`${day} ${meta.th} 2570`}
          </h3>
          <p className="text-xs text-taupe">
            {`${DAY_NAMES_TH[weekday]} · ${meta.en} ${day}, ${YEAR}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs font-medium transition-colors"
        >
          + เพิ่มดีล
        </button>
      </div>

      {notes.length > 0 && (
        <div className={`mt-3 px-3 py-2 rounded-xl border text-xs font-medium ${noteColor}`}>
          {notes.join(" · ")}
        </div>
      )}

      <div className="mt-3.5 grid grid-cols-2 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-ivory border border-sand">
          <div className="text-[10px] text-taupe">{`ยอดขายวันนี้ (${deals.length} ดีล)`}</div>
          <div className="text-sm font-bold text-espresso mt-0.5">{formatBaht(totals.sales)}</div>
        </div>
        <div className="p-2.5 rounded-xl bg-sageSoft/70 border border-sage/20">
          <div className="text-[10px] text-sage">ค่าคอมฯ วันนี้</div>
          <div className="text-sm font-bold text-sage mt-0.5">{formatBaht(totals.commission)}</div>
        </div>
      </div>

      <div className="mt-3.5 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {deals.length === 0 && (
          <div className="text-center py-6 px-3 rounded-xl border border-dashed border-sand bg-ivory/60">
            <p className="text-xs text-taupe">ยังไม่มีรายการปิดการขายในวันนี้</p>
            <button
              type="button"
              onClick={onAdd}
              className="mt-2 text-xs font-medium text-goldDark hover:underline"
            >
              + บันทึกยอดขายวันนี้
            </button>
          </div>
        )}
        {deals.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            seller={getSalesLabel(salespeople, deal.spId)}
            commission={getCommission(deal, basis)}
            onEdit={() => onEdit(deal)}
          />
        ))}
      </div>
    </div>
  );
}

interface DealCardProps {
  deal: Deal;
  seller: ReturnType<typeof getSalesLabel>;
  commission: number;
  onEdit: () => void;
}

function DealCard({ deal, seller, commission, onEdit }: DealCardProps) {
  return (
    <button
      type="button"
      onClick={onEdit}
      className="block w-full text-left p-3 rounded-xl border border-sand bg-ivory/40 hover:bg-white hover:border-champagne transition-all"
    >
      <span className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${seller.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${seller.dot}`} />
          {seller.name}
        </span>
        <span
          className={`shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full ${PAYOUT_BADGES[deal.payoutStatus]}`}
        >
          {deal.payoutStatus}
        </span>
      </span>
      <span className="flex items-baseline justify-between gap-1 mt-1.5">
        <span className="text-sm font-semibold text-espresso truncate">{deal.couple}</span>
        <span className="text-xs font-bold text-espresso shrink-0">
          {formatBaht(deal.dealValue)}
        </span>
      </span>
      <span className="block text-[11px] text-taupe truncate mt-1">
        {[deal.pkg, deal.channel].filter(Boolean).join(" · ")}
      </span>
      <span className="mt-1.5 pt-1.5 border-t border-cream flex items-center justify-between gap-2 text-[11px]">
        <span className="text-taupe">
          รับจริง: <strong className="text-espresso">{formatBaht(deal.paidAmount)}</strong>
        </span>
        <span className="text-sage font-semibold">
          {`คอมฯ ${deal.rate}% = ${formatBaht(commission)}`}
        </span>
      </span>
    </button>
  );
}

interface LeaderboardProps {
  results: ReturnType<typeof getPersonMonth>[];
  onOpenPerson: (id: string) => void;
}

export function Leaderboard({ results, onOpenPerson }: LeaderboardProps) {
  return (
    <div className="bg-gradient-to-b from-white to-ivory rounded-2xl border border-sand p-4 shadow-sm">
      <h4 className="text-xs font-semibold text-goldDark">อันดับยอดขายเดือนนี้</h4>
      <p className="text-[11px] text-taupe">เทียบเป้ารายเดือนของแต่ละคน</p>
      <div className="space-y-2 mt-3">
        {results
          .toSorted((a, b) => b.sales - a.sales)
          .map(({ person, sales, percent, hitTarget, payout }, index) => (
            <button
              key={person.id}
              type="button"
              onClick={() => onOpenPerson(person.id)}
              title={`แก้ไขเป้าและเรทคอมฯ ของ ${person.name}`}
              className="block w-full text-left p-2.5 rounded-xl bg-white border border-sand/80 hover:border-champagne transition-all"
            >
              <span className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="w-4 h-4 rounded-full bg-cream text-goldDark text-[10px] font-bold flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span className="font-semibold text-espresso truncate">{person.name}</span>
                  {hitTarget && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-sageSoft text-sage font-semibold shrink-0">
                      ทะลุเป้า!
                    </span>
                  )}
                </span>
                <span className="font-bold text-espresso shrink-0">{formatBaht(sales)}</span>
              </span>
              <span className="block w-full h-1.5 bg-cream rounded-full overflow-hidden my-1.5">
                <span
                  className={`block h-full rounded-full ${hitTarget ? "bg-sage" : PACKAGE_THEMES[person.theme].dot}`}
                  style={{ width: `${Math.min(100, percent)}%` }}
                />
              </span>
              <span className="flex items-center justify-between gap-2 text-[10px] text-taupe">
                <span>{`เป้า ${formatBaht(person.monthlyTarget)} (${percent}%)`}</span>
                <span className="text-goldDark font-semibold">{`คอมฯ ${formatBaht(payout)}`}</span>
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}
