import { formatBaht } from "@/lib/bookings";
import { toPercent } from "@/lib/sales";

const CARD = "rounded-2xl border border-sand bg-white p-4 shadow-sm";
const HEAD = "flex items-center justify-between gap-2 text-xs text-taupe";
const VALUE = "text-xl @sm:text-2xl font-bold mt-1";

interface SalesKpisProps {
  dealCount: number;
  totals: { sales: number; collected: number };
  target: number;
}

export function SalesKpis({ dealCount, totals: { sales, collected }, target }: SalesKpisProps) {
  const percent = toPercent(sales, target);
  const reached = target > 0 && sales >= target;
  const unpaid = Math.max(0, sales - collected);

  return (
    <div className="grid grid-cols-1 @sm:grid-cols-3 gap-3.5">
      <div className={CARD}>
        <div className={HEAD}>
          <span>ยอดขายสุทธิเดือนนี้</span>
          <span className="px-2 py-0.5 rounded-full bg-cream text-goldDark font-medium">
            {`${dealCount} ดีล`}
          </span>
        </div>
        <p className={`${VALUE} text-espresso`}>{formatBaht(sales)}</p>
        <div className="mt-2 w-full h-1.5 bg-cream rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${reached ? "bg-sage" : "bg-champagne"}`}
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
        <p className="text-[11px] text-taupe mt-1">
          ถึงเป้าทีม{" "}
          <strong className={reached ? "text-sage" : "text-goldDark"}>{`${percent}%`}</strong>
          {` (เป้า ${formatBaht(target)})`}
        </p>
      </div>

      <div className={CARD}>
        <div className={HEAD}>ยอดรับเงินจริง (มัดจำ/ปิดยอด)</div>
        <p className={`${VALUE} text-sage`}>{formatBaht(collected)}</p>
        <p className="text-[11px] text-taupe mt-2">{`${toPercent(collected, sales)}% ของยอดขาย`}</p>
      </div>

      <div className={CARD}>
        <div className={HEAD}>ค้างรับชำระ</div>
        <p className={`${VALUE} text-amberTone`}>{formatBaht(unpaid)}</p>
        <p className="text-[11px] text-taupe mt-2">{`${toPercent(unpaid, sales)}% ของยอดขาย`}</p>
      </div>
    </div>
  );
}
