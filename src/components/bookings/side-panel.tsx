import {
  MILESTONES,
  PACKAGE_THEMES,
  type Booking,
  type BookingPackage,
} from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import { HOLIDAYS_2027 } from "@/data/holidays";
import {
  formatBaht,
  MILESTONE_DATES,
  getPackageLabel,
  getPayment,
  getQuotaLevel,
  type Milestone,
  type QuotaLevel,
} from "@/lib/bookings";
import { DAY_NAMES_TH, parseDate } from "@/lib/dates";

const QUOTA_COLORS: Record<QuotaLevel, { text: string; bar: string }> = {
  full: { text: "text-terracotta", bar: "bg-terracotta" },
  almost: { text: "text-amberTone", bar: "bg-amberTone" },
  free: { text: "text-sage", bar: "bg-sage" },
};

function quotaStatus(level: QuotaLevel, shoots: number, quota: number) {
  if (level === "full") return `คิวถ่ายเต็มแล้ว (${shoots}/${quota})`;
  if (level === "almost") return `เหลืออีก 1 คิว (${shoots}/${quota})`;
  return `ว่าง ${quota - shoots}/${quota} คิว`;
}

interface DayPanelProps {
  date: string;
  milestones: Milestone[];
  shoots: number;
  quota: number;
  packages: BookingPackage[];
  onAdd: () => void;
  onEdit: (booking: Booking) => void;
  onPay: (booking: Booking) => void;
}

export function DayPanel({
  date,
  milestones,
  shoots,
  quota,
  packages,
  onAdd,
  onEdit,
  onPay,
}: DayPanelProps) {
  const { month, day, weekday } = parseDate(date);
  const meta = MONTHS_META[month];
  const holiday = HOLIDAYS_2027[date];
  const level = getQuotaLevel(shoots, quota);

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-cream">
        <div>
          <p className="text-[11px] uppercase tracking-wider font-semibold text-goldDark">
            ตารางคิวลูกค้าประจำวัน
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
          + รับจอง
        </button>
      </div>

      {holiday && (
        <div className="mt-3 px-3 py-2 rounded-xl bg-terraSoft border border-terracotta/20 text-xs text-terracotta font-medium">
          {`วันหยุด/เทศกาล: ${holiday}`}
        </div>
      )}

      <div className="mt-3.5 p-3 rounded-xl bg-ivory border border-sand/80">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-espresso">โควตาคิวถ่ายวันนี้</span>
          <span className={`font-semibold ${QUOTA_COLORS[level].text}`}>
            {quotaStatus(level, shoots, quota)}
          </span>
        </div>
        <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${QUOTA_COLORS[level].bar}`}
            style={{ width: `${Math.min(100, Math.round((shoots / quota) * 100))}%` }}
          />
        </div>
      </div>

      <div className="mt-3.5 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {milestones.length === 0 && (
          <div className="text-center py-6 px-3 rounded-xl border border-dashed border-sand bg-ivory/60">
            <p className="text-xs text-taupe">ยังไม่มีคิวลูกค้าในวันนี้</p>
            <button
              type="button"
              onClick={onAdd}
              className="mt-2 text-xs font-medium text-goldDark hover:underline"
            >
              + รับจองคิวถ่ายวันนี้
            </button>
          </div>
        )}
        {milestones.map((milestone) => (
          <MilestoneCard
            key={`${milestone.type}-${milestone.booking.id}`}
            milestone={milestone}
            packageName={getPackageLabel(packages, milestone.booking.packageType).name}
            onEdit={() => onEdit(milestone.booking)}
            onPay={() => onPay(milestone.booking)}
          />
        ))}
      </div>
    </div>
  );
}

function milestoneInfo({ type, booking }: Milestone) {
  switch (type) {
    case "shoot":
      return [booking.shootSlot, booking.studioSet].filter(Boolean).join(" · ");
    case "wedding":
      return booking.venue || "วันงานแต่งงานจริง";
    case "fitting":
      return "นัดลูกค้าลองชุด / ปรับไซซ์ที่สตูดิโอ";
    case "delivery":
      return "กำหนดส่งไฟล์ภาพรีทัช / อัลบั้ม";
  }
}

interface MilestoneCardProps {
  milestone: Milestone;
  packageName: string;
  onEdit: () => void;
  onPay: () => void;
}

function MilestoneCard({ milestone, packageName, onEdit, onPay }: MilestoneCardProps) {
  const { type, booking } = milestone;
  const { label, dot, pill } = MILESTONES[type];
  const payment = getPayment(booking);

  return (
    <div className="p-3 rounded-xl border border-sand bg-ivory/40 hover:bg-white hover:border-champagne transition-all space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${pill}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
          {label}
        </span>
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${payment.badge}`}>
          {payment.label}
        </span>
      </div>

      <div onClick={onEdit} className="cursor-pointer">
        <div className="flex items-baseline justify-between gap-1">
          <h5 className="text-sm font-semibold text-espresso hover:text-goldDark transition-colors">
            {booking.coupleName}
          </h5>
          <span className="text-[10px] text-taupe font-medium">{booking.bookingCode}</span>
        </div>
        <p className="text-[11px] text-goldDark font-medium mt-0.5">{packageName}</p>
        <p className="text-[11px] text-taupe mt-0.5">{milestoneInfo(milestone)}</p>
      </div>

      <div className="pt-2 border-t border-cream flex items-center justify-between gap-2">
        <span className="text-[10px] text-taupe">{`AE: ${booking.salesAE || "-"}`}</span>
        <div className="flex items-center gap-1.5">
          {payment.balance > 0 && (
            <button
              type="button"
              onClick={onPay}
              className="text-[10px] font-medium px-2 py-1 rounded-lg bg-sageSoft text-sage hover:bg-sage hover:text-white transition-colors"
            >
              + รับเงิน
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="text-[10px] font-medium px-2 py-1 rounded-lg bg-cream text-espresso hover:bg-sand/70 transition-colors"
          >
            แก้ไข
          </button>
        </div>
      </div>
    </div>
  );
}

interface UndatedBookingsProps {
  bookings: Booking[];
  onEdit: (booking: Booking) => void;
}

/** Bookings without any date, which no day of the calendar can show. */
export function UndatedBookings({ bookings, onEdit }: UndatedBookingsProps) {
  const undated = bookings.filter((booking) =>
    Object.values(MILESTONE_DATES).every((field) => !booking[field]),
  );
  if (undated.length === 0) return null;
  return (
    <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm">
      <h4 className="text-xs font-semibold text-goldDark mb-2">
        {`ลูกค้าที่ยังไม่ระบุวัน (${undated.length})`}
      </h4>
      <div className="space-y-1.5">
        {undated.map((booking) => (
          <button
            key={booking.id}
            type="button"
            onClick={() => onEdit(booking)}
            className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-ivory border border-sand hover:border-champagne text-xs"
          >
            <span className="font-medium text-espresso truncate">{booking.coupleName}</span>
            <span className="shrink-0 text-[10px] text-taupe">{booking.bookingCode}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface PackageRatesProps {
  packages: BookingPackage[];
  onOpenPackage: (id: string) => void;
}

export function PackageRates({ packages, onOpenPackage }: PackageRatesProps) {
  return (
    <div className="bg-gradient-to-b from-white to-ivory rounded-2xl border border-sand p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-goldDark">
          แพ็กเกจมาตรฐาน W Studio 2027
        </h4>
        <button
          type="button"
          onClick={() => onOpenPackage("new")}
          className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-cream hover:bg-sand/75 text-espresso transition-colors"
        >
          แก้ไข / เพิ่ม
        </button>
      </div>
      <div className="space-y-1">
        {packages.map((item) => (
          <div
            key={item.id}
            onClick={() => onOpenPackage(item.id)}
            title="คลิกเพื่อแก้ไขแพ็กเกจนี้"
            className="group p-2 -mx-1 rounded-xl hover:bg-cream/70 cursor-pointer transition-colors border-b border-cream/80 last:border-0"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                className="flex items-center gap-1.5 text-espresso font-medium truncate group-hover:text-goldDark"
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${PACKAGE_THEMES[item.theme].dot}`}
                />
                <span className="truncate">{item.name}</span>
              </button>
              <span className="font-semibold text-goldDark shrink-0">
                {formatBaht(item.defaultPrice)}
              </span>
            </div>
            {item.desc && (
              <p className="text-[10px] text-taupe truncate mt-0.5 pl-3.5">{item.desc}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
