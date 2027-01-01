import {
  MILESTONE_KEYS,
  MILESTONES,
  PACKAGE_THEMES,
  type Booking,
  type BookingData,
  type BookingPackage,
} from "@/data/bookings";
import { MONTHS_META } from "@/data/calendar";
import { HOLIDAYS_2027 } from "@/data/holidays";
import {
  formatBaht,
  getMilestones,
  getPackageLabel,
  getPayment,
  getQuotaLevel,
  getShoots,
  type Milestone,
} from "@/lib/bookings";
import { DAY_SHORT_TH, daysInMonth, firstWeekday, monthPrefix, toDateStr } from "@/lib/dates";
import {
  byDate,
  DayItem,
  MONTH_PRINT_OPTIONS,
  monthTitle,
  Pill,
  printDate,
  PrintMonth,
  Section,
  Sheet,
  Table,
  type Column,
} from "@/components/print/parts";

export const PRINT_OPTIONS = [
  { value: "pipeline", label: "ทะเบียนลูกค้า & ชำระเงิน ทั้งหมด" },
  { value: "availability", label: "วันว่าง & คิวถ่าย ทั้งปี" },
  ...MONTH_PRINT_OPTIONS,
];

const QUOTA_COLORS = {
  free: "bg-sageSoft text-sage",
  almost: "bg-amberSoft text-amberTone",
  full: "bg-terraSoft text-terracotta",
};

export function BookingsSheet({ data, option }: { data: BookingData; option: string }) {
  if (option === "pipeline") return <RegistrySheet data={data} />;
  if (option === "availability") return <AvailabilitySheet data={data} />;
  return <MonthSheet data={data} month={Number(option)} />;
}

function Contact({ booking }: { booking: Booking }) {
  return (
    <>
      <b className="font-semibold">{booking.coupleName}</b>
      <div>{`โทร ${booking.phone || "-"}`}</div>
      <div>{`LINE ${booking.lineId || "-"}`}</div>
    </>
  );
}

function PackagePill({ booking, packages }: { booking: Booking; packages: BookingPackage[] }) {
  const { name, badge } = getPackageLabel(packages, booking.packageType);
  return <Pill className={badge}>{name}</Pill>;
}

function RegistrySheet({ data: { bookings, packages } }: { data: BookingData }) {
  const payments = bookings.map(getPayment);
  const total = (key: "price" | "paid" | "balance") =>
    formatBaht(payments.reduce((sum, payment) => sum + payment[key], 0));
  const date = (value: string) => (value ? printDate(value) : "ยังไม่ระบุ");

  const columns: Column<Booking>[] = [
    {
      head: "รหัส / สถานะ",
      width: "10%",
      cell: (b) => (
        <>
          <b className="font-semibold">{b.bookingCode}</b>
          <div>{b.status}</div>
        </>
      ),
    },
    {
      head: "คู่บ่าวสาว / ติดต่อ",
      width: "16%",
      cell: (b) => (
        <>
          <Contact booking={b} />
          <div className="text-taupe">{`AE ${b.salesAE || "-"}`}</div>
        </>
      ),
    },
    {
      head: "แพ็กเกจ / การชำระเงิน",
      width: "20%",
      cell: (b) => {
        const { price, paid, balance, label, badge } = getPayment(b);
        return (
          <>
            <PackagePill booking={b} packages={packages} />
            <div>{`ราคา ${formatBaht(price)}`}</div>
            <div>{`ชำระแล้ว ${formatBaht(paid)}`}</div>
            {balance > 0 ? (
              <b className="font-semibold text-terracotta">{`คงเหลือ ${formatBaht(balance)}`}</b>
            ) : (
              <Pill className={`border-transparent ${badge}`}>{label}</Pill>
            )}
          </>
        );
      },
    },
    {
      head: "กำหนดการ",
      width: "18%",
      cell: (b) => (
        <>
          <div>{`ฟิตติ้ง ${date(b.fittingDate)}`}</div>
          <div>{`ถ่าย ${date(b.shootDate)}`}</div>
          <div>{`ส่งงาน ${date(b.deliveryDate)}`}</div>
          <div>{`แต่งจริง ${date(b.weddingDate)}`}</div>
        </>
      ),
    },
    {
      head: "รอบ / สถานที่",
      width: "18%",
      cell: (b) => (
        <>
          <div>{b.shootSlot}</div>
          <div>{`ถ่ายที่ ${b.studioSet || "-"}`}</div>
          <div>{`จัดงานที่ ${b.venue || "-"}`}</div>
        </>
      ),
    },
    { head: "หมายเหตุ", cell: (b) => b.note },
  ];

  const packageColumns: Column<BookingPackage>[] = [
    {
      head: "แพ็กเกจ",
      width: "26%",
      cell: (item) => <Pill className={PACKAGE_THEMES[item.theme].badge}>{item.name}</Pill>,
    },
    { head: "ราคามาตรฐาน", width: "12%", cell: (item) => formatBaht(item.defaultPrice) },
    {
      head: "ลูกค้าจอง",
      width: "10%",
      cell: (item) => `${bookings.filter((b) => b.packageType === item.id).length} คู่`,
    },
    { head: "รายละเอียด", cell: (item) => item.desc },
  ];

  return (
    <Sheet
      title="ทะเบียนลูกค้าและการชำระเงิน"
      subtitle="ลูกค้าทุกคู่ พร้อมข้อมูลติดต่อ กำหนดการ และยอดคงเหลือ"
      stats={[
        { label: "ลูกค้า", value: `${bookings.length} คู่` },
        { label: "มูลค่ารวม", value: total("price") },
        { label: "ชำระแล้ว", value: total("paid") },
        { label: "คงเหลือ", value: total("balance") },
      ]}
    >
      <Table columns={columns} rows={bookings} empty="ยังไม่มีการจอง" />
      <Section title="แพ็กเกจมาตรฐาน">
        <Table columns={packageColumns} rows={packages} empty="ยังไม่มีแพ็กเกจ" />
      </Section>
    </Sheet>
  );
}

const MILESTONE_COLUMNS: Column<Milestone & { id: string }>[] = [
  { head: "วันที่", width: "10%", cell: (item) => printDate(item.date) },
  {
    head: "กำหนดการ",
    width: "9%",
    cell: ({ type }) => <Pill className={MILESTONES[type].pill}>{MILESTONES[type].short}</Pill>,
  },
  {
    head: "คู่บ่าวสาว / ติดต่อ",
    width: "17%",
    cell: ({ booking }) => <Contact booking={booking} />,
  },
  {
    head: "รอบ / สถานที่",
    width: "19%",
    cell: ({ type, booking }) => {
      if (type === "shoot") return [booking.shootSlot, booking.studioSet].filter(Boolean).join("\n");
      return type === "wedding" && booking.venue;
    },
  },
];

function MonthSheet({ data, month }: { data: BookingData; month: number }) {
  const { bookings, packages, dailyShootQuota: quota } = data;
  const milestones = getMilestones(bookings, new Set(MILESTONE_KEYS))
    .filter((item) => item.date.startsWith(monthPrefix(month)))
    .sort(byDate)
    .map((item) => ({ ...item, id: `${item.booking.id}-${item.type}` }));

  const columns: typeof MILESTONE_COLUMNS = [
    ...MILESTONE_COLUMNS,
    {
      head: "แพ็กเกจ / ยอด",
      width: "20%",
      cell: ({ booking }) => (
        <>
          <PackagePill booking={booking} packages={packages} />
          <div>{getPayment(booking).label}</div>
        </>
      ),
    },
    {
      head: "AE / สถานะ",
      width: "10%",
      cell: ({ booking }) => `${booking.salesAE || "-"}\n${booking.status}`,
    },
    { head: "หมายเหตุ", cell: ({ booking }) => booking.note },
  ];

  return (
    <Sheet
      title={`คิวลูกค้า ${monthTitle(month)}`}
      subtitle={`วันถ่าย ฟิตติ้ง ส่งงาน และวันแต่งจริง · รับถ่ายได้ ${quota} คิว/วัน`}
      stats={MILESTONE_KEYS.map((type) => ({
        label: MILESTONES[type].short,
        value: milestones.filter((item) => item.type === type).length,
      }))}
    >
      <PrintMonth
        month={month}
        holidays={HOLIDAYS_2027}
        renderDay={(date) =>
          milestones
            .filter((item) => item.date === date)
            .map(({ id, type, booking }) => (
              <DayItem key={id} className={MILESTONES[type].pill}>
                {`${MILESTONES[type].short}: ${booking.coupleName}`}
              </DayItem>
            ))
        }
      />
      <Section title="รายละเอียดทุกคิว">
        <Table columns={columns} rows={milestones} empty="ไม่มีคิวในเดือนนี้" />
      </Section>
    </Sheet>
  );
}

const SHOOT_COLUMNS: Column<Booking>[] = [
  { head: "วันถ่าย", width: "12%", cell: (b) => printDate(b.shootDate) },
  { head: "รอบ", width: "18%", cell: (b) => b.shootSlot },
  { head: "คู่บ่าวสาว / ติดต่อ", width: "24%", cell: (b) => <Contact booking={b} /> },
  { head: "สถานที่ถ่าย", width: "26%", cell: (b) => b.studioSet },
  { head: "AE / สถานะ", cell: (b) => `${b.salesAE || "-"}\n${b.status}` },
];

function AvailabilitySheet({ data }: { data: BookingData }) {
  const { bookings, dailyShootQuota: quota } = data;
  const shoots = bookings
    .filter((b) => b.shootDate)
    .sort((a, b) => a.shootDate.localeCompare(b.shootDate));
  return (
    <Sheet
      title="วันว่างและคิวถ่ายทั้งปี พ.ศ. 2570 (2027)"
      subtitle={`ตัวเลขใต้วันที่ = จองแล้ว/รับได้ (${quota} คิว/วัน) · วันที่ไม่มีตัวเลข = ว่างทั้งวัน · วันที่สีแดง = วันอาทิตย์/วันหยุด`}
      stats={[{ label: "คิวถ่ายทั้งปี", value: shoots.length }]}
    >
      <div className="grid grid-cols-4 gap-2.5">
        {MONTHS_META.map((meta, month) => (
          <MiniMonth key={meta.en} month={month} bookings={bookings} quota={quota} />
        ))}
      </div>
      <Section title="คิวถ่ายทั้งหมด">
        <Table columns={SHOOT_COLUMNS} rows={shoots} empty="ยังไม่มีคิวถ่าย" />
      </Section>
    </Sheet>
  );
}

interface MiniMonthProps {
  month: number;
  bookings: Booking[];
  quota: number;
}

function MiniMonth({ month, bookings, quota }: MiniMonthProps) {
  return (
    <div className="border border-sand rounded-lg p-2">
      <h2 className="font-semibold mb-1">{`${MONTHS_META[month].th} 2570`}</h2>
      <div className="grid grid-cols-7 gap-px text-center text-[9px] leading-[1.15]">
        {DAY_SHORT_TH.map((name) => (
          <span key={name} className="text-taupe">
            {name}
          </span>
        ))}
        {Array.from({ length: daysInMonth(month) }, (_, i) => {
          const date = toDateStr(month, i + 1);
          const count = getShoots(bookings, date).length;
          const red = (firstWeekday(month) + i) % 7 === 0 || HOLIDAYS_2027[date];
          return (
            <span
              key={date}
              style={i === 0 ? { gridColumnStart: firstWeekday(month) + 1 } : undefined}
              className={`${count > 0 ? `${QUOTA_COLORS[getQuotaLevel(count, quota)]} ` : ""}h-[21px] rounded-sm`}
            >
              <span className={red ? "text-terracotta" : undefined}>{i + 1}</span>
              {count > 0 && <b className="block text-[8px]">{`${count}/${quota}`}</b>}
            </span>
          );
        })}
      </div>
    </div>
  );
}
