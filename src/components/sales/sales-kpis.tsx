import { MONTHS_META } from "@/data/calendar";
import { formatBaht } from "@/lib/bookings";
import { toPercent } from "@/lib/sales";

const CARD = "rounded-2xl border p-4 shadow-sm";
const HEAD = "flex items-center justify-between gap-2 text-xs";
const VALUE = "text-xl @sm:text-2xl font-bold mt-1";

interface SalesKpisProps {
  month: number;
  cutoffDay: number;
  dealCount: number;
  totals: { sales: number; collected: number; commission: number };
  target: number;
  bonus: number;
}

export function SalesKpis({ month, cutoffDay, dealCount, totals, target, bonus }: SalesKpisProps) {
  const { sales, collected, commission } = totals;
  const percent = toPercent(sales, target);
  const reached = target > 0 && sales >= target;
  const payout = commission + bonus;

  return (
    <div className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-4 gap-3.5">
      <div className={`${CARD} bg-white border-sand`}>
        <div className={`${HEAD} text-taupe`}>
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

      <div className={`${CARD} bg-white border-sand`}>
        <div className={`${HEAD} text-taupe`}>
          <span>ยอดรับเงินจริง (มัดจำ/ปิดยอด)</span>
          <span className="font-medium text-sage">{`${toPercent(collected, sales)}%`}</span>
        </div>
        <p className={`${VALUE} text-sage`}>{formatBaht(collected)}</p>
        <p className="text-[11px] text-taupe mt-2">
          ค้างรับชำระ:{" "}
          <strong className="text-amberTone">{formatBaht(Math.max(0, sales - collected))}</strong>
        </p>
      </div>

      <div className={`${CARD} bg-white border-sand`}>
        <div className={`${HEAD} text-taupe`}>
          <span>งบค่าคอมมิชชัน + โบนัสเดือนนี้</span>
          {bonus > 0 && (
            <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-sageSoft text-sage font-semibold">
              {`โบนัส ${formatBaht(bonus)}`}
            </span>
          )}
        </div>
        <p className={`${VALUE} text-goldDark`}>{formatBaht(payout)}</p>
        <p className="text-[11px] text-taupe mt-2">
          {`คิดเป็น ${sales > 0 ? ((payout / sales) * 100).toFixed(1) : "0.0"}% ของยอดขายเดือนนี้`}
        </p>
      </div>

      <div className={`${CARD} bg-espresso border-espresso text-white`}>
        <div className={`${HEAD} text-sand`}>
          <span>รอบตัดยอดเดือนนี้</span>
        </div>
        <p className={`${VALUE} text-champagne`}>{`${cutoffDay} ${MONTHS_META[month].th} 2570`}</p>
        <p className="text-[11px] text-sand mt-2">จ่ายค่าคอมฯ วันสิ้นเดือน</p>
      </div>
    </div>
  );
}
