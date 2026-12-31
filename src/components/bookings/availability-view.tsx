import { SEASON_LABELS, type Booking, type BookingData } from "@/data/bookings";
import { MONTHS_META, type Season } from "@/data/calendar";
import { HOLIDAYS_2027 } from "@/data/holidays";
import { formatBaht, getQuotaLevel } from "@/lib/bookings";
import { daysInMonth, firstWeekday, monthPrefix, toDateStr } from "@/lib/dates";
import { SEASON_BADGES } from "@/components/studio/toolbar";

const LEGEND = [
  {
    label: "ว่างทั้งหมด",
    pill: "bg-ivory border border-sand text-taupe",
    dot: "bg-white border border-sand",
  },
  { label: "มีคิว (ยังรับได้)", pill: "bg-sageSoft text-sage", dot: "bg-sage" },
  { label: "ใกล้เต็ม", pill: "bg-amberSoft text-amberTone", dot: "bg-amberTone" },
  {
    label: "คิวถ่ายเต็ม",
    pill: "bg-terraSoft text-terracotta font-medium",
    dot: "bg-terracotta",
  },
];

const SEASON_DOTS: Record<Season, string> = {
  peak: "bg-blush",
  mid: "bg-champagne",
  low: "bg-sage",
};

const LEVEL_COLORS = {
  full: "bg-terracotta text-white font-semibold",
  almost: "bg-amberTone text-white font-semibold",
  free: "bg-sage text-white font-semibold",
};

const HEADINGS = [
  { label: "เดือน (พ.ศ. 2570)", align: "" },
  { label: "ฤดูกาล", align: "" },
  { label: "คิวถ่ายพรี/สตู", align: "text-center" },
  { label: "คิววันแต่งจริง", align: "text-center" },
  { label: "มูลค่าแพ็กเกจรวม", align: "text-right" },
  { label: "รับมัดจำแล้ว", align: "text-right" },
  { label: "ยอดค้างชำระ", align: "text-right" },
];

function summarize(bookings: Booking[], month: number) {
  const prefix = monthPrefix(month);
  const shoots = bookings.filter((b) => b.shootDate.startsWith(prefix));
  const value = shoots.reduce((sum, b) => sum + b.packagePrice, 0);
  const paid = shoots.reduce((sum, b) => sum + b.depositPaid, 0);
  return {
    shoots: shoots.length,
    weddings: bookings.filter((b) => b.weddingDate.startsWith(prefix)).length,
    value,
    paid,
    balance: Math.max(0, value - paid),
  };
}

interface AvailabilityViewProps {
  data: BookingData;
  onOpenDate: (date: string) => void;
  onExportCsv: () => void;
}

export function AvailabilityView({ data, onOpenDate, onExportCsv }: AvailabilityViewProps) {
  const { bookings, dailyShootQuota: quota } = data;
  const months = MONTHS_META.map((_, month) => summarize(bookings, month));
  const total = (key: keyof (typeof months)[number]) =>
    months.reduce((sum, month) => sum + month[key], 0);

  return (
    <section className="lg:mt-5 space-y-5">
      <div className="bg-white rounded-2xl border border-sand p-5 shadow-sm flex flex-col @md:flex-row @md:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl @sm:text-3xl font-bold text-espresso">
            2027 Shoot Availability &amp; Sales Overview{" "}
            <span className="font-sans text-base font-normal text-taupe">(พ.ศ. 2570)</span>
          </h2>
          <p className="text-xs @sm:text-sm text-taupe mt-1">
            เช็กวันว่างรับคิวถ่ายลูกค้าทั้ง 12 เดือนในหน้าเดียว (โควตาปัจจุบัน:{" "}
            <strong className="text-espresso">{`${quota} คิว/วัน`}</strong>) —
            คลิกที่วันที่เพื่อเปิดดูหรือรับจองทันที
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {LEGEND.map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${item.pill}`}
            >
              <span className={`w-2.5 h-2.5 rounded-sm ${item.dot}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-3 @xl:grid-cols-4 gap-4">
        {MONTHS_META.map((meta, month) => (
          <MonthCard
            key={meta.en}
            month={month}
            shoots={months[month].shoots}
            bookings={bookings}
            quota={quota}
            onOpenDate={onOpenDate}
          />
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
        <div className="p-5 border-b border-cream flex flex-col @sm:flex-row @sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base @sm:text-lg font-semibold text-espresso">
              สรุปยอดจองแพ็กเกจ &amp; จำนวนคิวถ่ายรายเดือน ปี 2027
            </h3>
            <p className="text-xs text-taupe">
              คำนวณจากวันที่นัดถ่าย (Shoot Date) ของลูกค้าทุกคู่ในระบบ
            </p>
          </div>
          <button
            type="button"
            onClick={onExportCsv}
            className="no-print self-start @sm:self-center px-3.5 py-2 rounded-xl bg-sageSoft text-sage hover:bg-sage hover:text-white text-xs font-medium transition-colors"
          >
            ดาวน์โหลดรายงาน (.CSV)
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream/65 border-b border-sand text-xs text-taupe">
                {HEADINGS.map(({ label, align }) => (
                  <th key={label} className={`py-3 px-4 font-semibold ${align}`}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-cream text-xs @sm:text-sm">
              {MONTHS_META.map((meta, month) => {
                const row = months[month];
                return (
                  <tr
                    key={meta.en}
                    onClick={() => onOpenDate(toDateStr(month, 1))}
                    className="hover:bg-ivory/70 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-medium text-espresso">{`${meta.th} 2570`}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${SEASON_BADGES[meta.season]}`}
                      >
                        {SEASON_LABELS[month]}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center font-semibold text-blush">
                      {row.shoots}
                    </td>
                    <td className="py-2.5 px-4 text-center font-semibold text-goldDark">
                      {row.weddings}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-espresso">
                      {formatBaht(row.value)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium text-sage">
                      {formatBaht(row.paid)}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-medium ${row.balance > 0 ? "text-amberTone" : "text-taupe/60"}`}
                    >
                      {formatBaht(row.balance)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-cream/60 font-bold text-espresso border-t-2 border-sand">
                <td className="py-3 px-4" colSpan={2}>
                  รวมทั้งหมดตลอดปี 2027 (พ.ศ. 2570)
                </td>
                <td className="py-3 px-4 text-center text-blush">{total("shoots")}</td>
                <td className="py-3 px-4 text-center text-goldDark">{total("weddings")}</td>
                <td className="py-3 px-4 text-right">{formatBaht(total("value"))}</td>
                <td className="py-3 px-4 text-right text-sage">{formatBaht(total("paid"))}</td>
                <td className="py-3 px-4 text-right text-amberTone">
                  {formatBaht(total("balance"))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

interface MonthCardProps {
  month: number;
  shoots: number;
  bookings: Booking[];
  quota: number;
  onOpenDate: (date: string) => void;
}

function MonthCard({ month, shoots, bookings, quota, onOpenDate }: MonthCardProps) {
  const meta = MONTHS_META[month];
  const days = Array.from({ length: daysInMonth(month) }, (_, i) => {
    const date = toDateStr(month, i + 1);
    return {
      day: i + 1,
      date,
      holiday: HOLIDAYS_2027[date],
      count: bookings.filter((b) => b.shootDate === date).length,
    };
  });
  const fullDays = days.filter((d) => d.count >= quota).length;

  return (
    <div className="print-break-inside bg-white rounded-2xl border border-sand p-4 shadow-sm hover:border-champagne transition-all flex flex-col">
      <div
        onClick={() => onOpenDate(toDateStr(month, 1))}
        className="flex items-center justify-between pb-2.5 mb-2 border-b border-cream cursor-pointer group"
      >
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${SEASON_DOTS[meta.season]}`} />
          <h3 className="text-sm font-semibold text-espresso group-hover:text-goldDark">
            {meta.th}
          </h3>
          <span className="font-editorial italic text-sm text-taupe">{meta.en}</span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-ivory border border-sand text-taupe">
          {`${shoots} คิวถ่าย`}
        </span>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-medium text-taupe mb-1">
        <span className="text-terracotta">อา</span>
        <span>จ</span>
        <span>อ</span>
        <span>พ</span>
        <span>พฤ</span>
        <span>ศ</span>
        <span className="text-goldDark">ส</span>
      </div>

      <div className="grid grid-cols-7 gap-1 flex-1">
        {Array.from({ length: firstWeekday(month) }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map(({ day, date, holiday, count }) => {
          let color = "bg-ivory/70 text-espresso hover:bg-cream";
          if (count > 0) color = LEVEL_COLORS[getQuotaLevel(count, quota)];
          else if (holiday) color = "bg-terraSoft text-terracotta font-medium";
          return (
            <button
              key={date}
              type="button"
              onClick={() => onOpenDate(date)}
              title={`${day} ${meta.th} 2570: ถ่ายแล้ว ${count}/${quota} คิว${holiday ? ` (${holiday})` : ""}`}
              className={`h-7 rounded-lg text-[11px] flex items-center justify-center transition-all hover:scale-105 ${color}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 pt-2 border-t border-cream flex items-center justify-between text-[11px] text-taupe">
        <span>{SEASON_LABELS[month]}</span>
        {fullDays > 0 ? (
          <span className="text-terracotta font-medium">{`เต็ม ${fullDays} วัน`}</span>
        ) : (
          <span className="text-sage">ยังว่างทุกวัน</span>
        )}
      </div>
    </div>
  );
}
