import { useState, type ReactNode } from "react";
import type { Booking, BookingData, BookingPackage } from "@/data/bookings";
import { formatBaht, formatShortDate, getPackageLabel, getPayment } from "@/lib/bookings";
import { SearchField } from "@/components/studio/toolbar";
import { Select } from "@/components/ui/select";

const PAYMENT_OPTIONS = [
  { value: "all", label: "สถานะการชำระเงินทั้งหมด" },
  { value: "unpaid", label: "ยังไม่มัดจำ (รอมัดจำ)" },
  { value: "partial", label: "มัดจำแล้ว (มียอดค้างชำระ)" },
  { value: "paid", label: "ชำระครบ 100% แล้ว" },
];

interface PipelineViewProps {
  data: BookingData;
  onOpenDate: (date: string) => void;
  onEdit: (booking: Booking) => void;
  onPay: (booking: Booking) => void;
  onManagePackages: () => void;
  onExportCsv: () => void;
}

export function PipelineView({
  data: { bookings, packages },
  onOpenDate,
  onEdit,
  onPay,
  onManagePackages,
  onExportCsv,
}: PipelineViewProps) {
  const [search, setSearch] = useState("");
  const [packageFilter, setPackageFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const totalValue = bookings.reduce((sum, b) => sum + b.packagePrice, 0);
  const totalPaid = bookings.reduce((sum, b) => sum + b.depositPaid, 0);
  const totalBalance = Math.max(0, totalValue - totalPaid);

  const packageOptions = [
    { value: "all", label: "ทุกแพ็กเกจ" },
    ...packages.map((item) => ({ value: item.id, label: item.short || item.name })),
  ];
  // The chosen package may have been deleted meanwhile.
  const activePackage = packageOptions.some((option) => option.value === packageFilter)
    ? packageFilter
    : "all";

  const query = search.trim().toLowerCase();
  const list = bookings
    .filter(
      (b) =>
        (activePackage === "all" || b.packageType === activePackage) &&
        (paymentFilter === "all" || getPayment(b).key === paymentFilter) &&
        `${b.coupleName} ${b.bookingCode} ${b.phone} ${b.lineId} ${b.salesAE} ${getPackageLabel(packages, b.packageType).name}`
          .toLowerCase()
          .includes(query),
    )
    .sort((a, b) => (a.shootDate || "9999").localeCompare(b.shootDate || "9999"));

  return (
    <section className="lg:mt-5 space-y-5">
      <div className="grid grid-cols-2 @lg:grid-cols-4 gap-3.5">
        <Kpi label="คู่บ่าวสาวที่จองทั้งหมด (ปี 2027)" color="text-espresso">
          {bookings.length} <span className="text-xs font-normal text-taupe">คู่</span>
        </Kpi>
        <Kpi label="มูลค่าแพ็กเกจรวมทั้งหมด" color="text-goldDark">
          {formatBaht(totalValue)}
        </Kpi>
        <Kpi label="ยอดมัดจำ / รับชำระแล้ว" color="text-sage">
          {formatBaht(totalPaid)}
        </Kpi>
        <Kpi
          label="ยอดค้างชำระรอเรียกเก็บ"
          color={totalBalance > 0 ? "text-amberTone" : "text-sage"}
        >
          {formatBaht(totalBalance)}
        </Kpi>
      </div>

      <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm flex flex-col @md:flex-row @md:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="ค้นหาชื่อบ่าวสาว, รหัส, เบอร์โทร, เซลล์..."
            className="min-w-[200px] max-w-sm"
            inputClass=""
          />
          <Select
            value={activePackage}
            onValueChange={setPackageFilter}
            options={packageOptions}
            aria-label="กรองตามแพ็กเกจ"
            className="w-[138px] @sm:w-[153px] h-[38px] @sm:h-[41px] px-3 text-xs @sm:text-sm"
          />
          <Select
            value={paymentFilter}
            onValueChange={setPaymentFilter}
            options={PAYMENT_OPTIONS}
            aria-label="กรองตามการชำระเงิน"
            className="w-[176px] @sm:w-[199px] h-[38px] @sm:h-[41px] px-3 text-xs @sm:text-sm"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onManagePackages}
            className="px-3 py-2 rounded-xl border border-sand bg-ivory hover:bg-cream text-xs font-medium text-espresso transition-colors"
          >
            จัดการแพ็กเกจ/ราคา
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-3 py-2 rounded-xl border border-sand bg-white hover:bg-cream text-xs font-medium text-sage transition-colors"
          >
            ส่งออก Excel (.CSV)
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        {list.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-sand p-10 text-center">
            <p className="text-sm text-taupe">ไม่พบรายการจองแพ็กเกจที่ตรงกับตัวกรอง</p>
          </div>
        )}
        {list.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            packages={packages}
            onOpenDate={onOpenDate}
            onEdit={() => onEdit(booking)}
            onPay={() => onPay(booking)}
          />
        ))}
      </div>
    </section>
  );
}

function Kpi({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-sand p-4 shadow-sm">
      <p className="text-xs text-taupe">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{children}</p>
    </div>
  );
}

interface BookingCardProps {
  booking: Booking;
  packages: BookingPackage[];
  onOpenDate: (date: string) => void;
  onEdit: () => void;
  onPay: () => void;
}

function BookingCard({ booking, packages, onOpenDate, onEdit, onPay }: BookingCardProps) {
  const label = getPackageLabel(packages, booking.packageType);
  const payment = getPayment(booking);
  const steps = [
    {
      label: "1. ฟิตติ้งชุด",
      date: booking.fittingDate,
      color: "bg-mauveSoft text-mauve border-mauve/25",
    },
    {
      label: "2. วันถ่ายงาน",
      date: booking.shootDate,
      color: "bg-blushSoft text-blush border-blush/30",
    },
    {
      label: "3. กำหนดส่งงาน",
      date: booking.deliveryDate,
      color: "bg-slateSoft text-slateBlue border-slateBlue/25",
    },
    {
      label: "4. วันแต่งจริง",
      date: booking.weddingDate,
      color: "bg-cream text-goldDark border-champagne/40",
    },
  ];

  return (
    <div className="print-break-inside bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm hover:border-champagne transition-all">
      <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 @lg:w-4/12">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-taupe">{booking.bookingCode}</span>
            <span
              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${label.badge}`}
            >
              {label.name}
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-ivory border border-sand text-espresso">
              {booking.status}
            </span>
          </div>
          <h3 className="text-base @sm:text-lg font-semibold text-espresso">
            {booking.coupleName}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-taupe">
            {booking.phone && <span>{`โทร: ${booking.phone}`}</span>}
            {booking.lineId && <span>{`LINE: ${booking.lineId}`}</span>}
            {booking.salesAE && (
              <span>
                AE: <strong className="text-espresso font-medium">{booking.salesAE}</strong>
              </span>
            )}
          </div>
          {booking.note && (
            <p className="text-xs text-taupe/90 pt-0.5 line-clamp-2">{booking.note}</p>
          )}
        </div>

        <div className="grid grid-cols-2 @sm:grid-cols-4 gap-2 @lg:w-5/12">
          {steps.map((step) =>
            step.date ? (
              <button
                key={step.label}
                type="button"
                onClick={() => onOpenDate(step.date)}
                title="คลิกเพื่อดูวันที่นี้บนปฏิทิน"
                className={`px-2.5 py-2 rounded-xl border text-center hover:brightness-95 transition-all ${step.color}`}
              >
                <span className="block text-[10px] opacity-80">{step.label}</span>
                <span className="block text-xs font-semibold mt-0.5">
                  {formatShortDate(step.date)}
                </span>
              </button>
            ) : (
              <div
                key={step.label}
                className="px-2.5 py-2 rounded-xl bg-ivory/60 border border-dashed border-sand text-center"
              >
                <div className="text-[10px] text-taupe">{step.label}</div>
                <div className="text-xs text-taupe/60 mt-0.5">ยังไม่ระบุ</div>
              </div>
            ),
          )}
        </div>

        <div className="@lg:w-3/12 flex flex-col justify-between gap-2.5 @lg:border-l @lg:border-cream @lg:pl-4">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-taupe">
                ราคาสุทธิ: <strong className="text-espresso">{formatBaht(payment.price)}</strong>
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${payment.badge}`}
              >
                {payment.label}
              </span>
            </div>
            <div className="w-full h-1.5 bg-cream rounded-full overflow-hidden my-1.5">
              <div
                className={`h-full rounded-full ${payment.bar}`}
                style={{ width: `${payment.percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-taupe">
              <span>
                ชำระแล้ว: <strong className="text-sage">{formatBaht(payment.paid)}</strong>
              </span>
              <span>{`${payment.percent}%`}</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 no-print">
            {payment.balance > 0 && (
              <button
                type="button"
                onClick={onPay}
                className="px-3 py-1.5 rounded-xl bg-sageSoft hover:bg-sage text-sage hover:text-white text-xs font-medium transition-colors"
              >
                + บันทึกรับเงิน
              </button>
            )}
            <button
              type="button"
              onClick={onEdit}
              className="px-3 py-1.5 rounded-xl bg-cream hover:bg-sand/75 text-espresso text-xs font-medium transition-colors"
            >
              แก้ไขข้อมูล
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
