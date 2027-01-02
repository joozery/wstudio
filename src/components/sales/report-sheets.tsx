import { MONTHS_META, YEAR } from "@/data/calendar";
import type { Deal, SalesData, Salesperson } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { getCommission, getPersonResult, getYear, toPercent, type PersonResult } from "@/lib/sales";
import {
  byDate,
  monthTitle,
  printDate,
  Section,
  Sheet,
  Table,
  type Column,
} from "@/components/print/parts";

const basisText = ({ commBasis, cutoffDay }: SalesData) =>
  `คอมฯ ${commBasis === "collected" ? "คิดจากยอดรับเงินจริง" : "คิดจากยอดขายเต็ม"} · ตัดรอบวันที่ ${cutoffDay}`;

interface SlipSheetProps {
  data: SalesData;
  person: Salesperson;
  /** Left out for the whole year. */
  month?: number;
}

/** Commission statement of one person, to be signed by both sides. */
export function SlipSheet({ data, person, month }: SlipSheetProps) {
  const result = getPersonResult(person, data.deals, data.commBasis, month);
  const columns: Column<Deal>[] = [
    { head: "#", width: "4%", cell: (_, index) => index + 1 },
    { head: "วันที่", width: "12%", cell: (deal) => printDate(deal.date) },
    {
      head: "ลูกค้า / แพ็กเกจ",
      cell: (deal) => (
        <>
          <b className="font-semibold">{deal.couple}</b>
          <div>{[deal.pkg, deal.code].filter(Boolean).join(" · ")}</div>
        </>
      ),
    },
    { head: "ยอดขาย", width: "11%", cell: (deal) => formatBaht(deal.dealValue) },
    { head: "รับจริง", width: "11%", cell: (deal) => formatBaht(deal.paidAmount) },
    { head: "เรท", width: "7%", cell: (deal) => `${deal.rate}%` },
    {
      head: "ค่าคอมฯ",
      width: "11%",
      cell: (deal) => formatBaht(getCommission(deal, data.commBasis)),
    },
    { head: "สถานะจ่าย", width: "11%", cell: (deal) => deal.payoutStatus },
  ];
  const sums = [
    { label: `ค่าคอมฯ จาก ${result.deals.length} ดีล`, value: result.commission },
    { label: "โบนัสถึงเป้า", value: result.bonus },
  ];

  return (
    <Sheet
      title={`ใบสรุปค่าคอมมิชชัน ${person.name}`}
      subtitle={[
        month === undefined ? `ประจำปี ${YEAR} (พ.ศ. 2570)` : `ประจำเดือน${monthTitle(month)}`,
        person.role,
        basisText(data),
      ]
        .filter(Boolean)
        .join(" · ")}
      stats={[
        { label: "เป้ายอดขาย", value: formatBaht(result.target) },
        { label: `ยอดขาย (${result.percent}%)`, value: formatBaht(result.sales) },
        { label: "รับเงินจริง", value: formatBaht(result.collected) },
        { label: "คอมฯ + โบนัส", value: formatBaht(result.payout) },
      ]}
    >
      <Table
        columns={columns}
        rows={result.deals.toSorted(byDate)}
        empty="ไม่มีรายการขายในช่วงนี้"
      />
      <div className="break-inside-avoid space-y-10">
        <dl className="ml-auto w-72 space-y-1">
          {sums.map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <dt className="text-taupe">{label}</dt>
              <dd>{formatBaht(value)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-sand pt-1.5 text-sm font-semibold">
            <dt>รวมทั้งสิ้น</dt>
            <dd>{formatBaht(result.payout)}</dd>
          </div>
        </dl>
        <div className="grid grid-cols-2 gap-16 px-16 pt-6 text-center text-taupe">
          <p className="border-t border-taupe pt-1.5">{`ผู้รับเงิน (${person.name})`}</p>
          <p className="border-t border-taupe pt-1.5">ผู้จัดการ W Studio Wedding (ผู้อนุมัติ)</p>
        </div>
      </div>
    </Sheet>
  );
}

type MonthRow = ReturnType<typeof getYear>["months"][number] & { id: string };
type PersonRow = PersonResult & { id: string };

const MONTH_COLUMNS: Column<MonthRow>[] = [
  { head: "เดือน", width: "16%", cell: (row) => `${MONTHS_META[row.month].th} 2570` },
  { head: "ดีล", width: "8%", cell: (row) => String(row.dealCount) },
  { head: "เป้ารวมทีม", cell: (row) => formatBaht(row.target) },
  {
    head: "ยอดขาย",
    width: "20%",
    cell: (row) => `${formatBaht(row.sales)} (${toPercent(row.sales, row.target)}%)`,
  },
  { head: "รับเงินจริง", cell: (row) => formatBaht(row.collected) },
  { head: "โบนัส", width: "12%", cell: (row) => formatBaht(row.bonus) },
  {
    head: "คอมฯ + โบนัส",
    cell: (row) => <b className="font-semibold">{formatBaht(row.payout)}</b>,
  },
];

const PERSON_COLUMNS: Column<PersonRow>[] = [
  {
    head: "เซลล์",
    width: "20%",
    cell: ({ person }) => (
      <>
        <b className="font-semibold">{person.name}</b>
        <div className="text-taupe">{person.role}</div>
      </>
    ),
  },
  { head: "ดีล", width: "8%", cell: (row) => String(row.deals.length) },
  { head: "เป้าทั้งปี", cell: (row) => formatBaht(row.target) },
  {
    head: "ยอดขายสะสม",
    width: "18%",
    cell: (row) => `${formatBaht(row.sales)} (${row.percent}%)`,
  },
  { head: "รับเงินจริง", cell: (row) => formatBaht(row.collected) },
  { head: "เดือนที่ถึงเป้า", width: "12%", cell: (row) => `${row.monthsHit} / 12` },
  {
    head: "คอมฯ + โบนัส",
    cell: (row) => <b className="font-semibold">{formatBaht(row.payout)}</b>,
  },
];

export function YearSheet({ data }: { data: SalesData }) {
  const { salespeople, deals, commBasis } = data;
  const { months, total } = getYear(salespeople, deals, commBasis);
  const people = salespeople
    .map((person) => ({ id: person.id, ...getPersonResult(person, deals, commBasis) }))
    .sort((a, b) => b.sales - a.sales);
  return (
    <Sheet
      title={`ภาพรวมยอดขายทั้งปี ${YEAR} (พ.ศ. 2570)`}
      subtitle={basisText(data)}
      stats={[
        { label: "ดีล", value: total.dealCount },
        {
          label: `ยอดขาย (${toPercent(total.sales, total.target)}% ของเป้า)`,
          value: formatBaht(total.sales),
        },
        { label: "รับเงินจริง", value: formatBaht(total.collected) },
        { label: "คอมฯ + โบนัส", value: formatBaht(total.payout) },
      ]}
    >
      <Section title="สรุปรายเดือน">
        <Table
          columns={MONTH_COLUMNS}
          rows={months.map((month) => ({ id: String(month.month), ...month }))}
          empty=""
        />
      </Section>
      <Section title="ผลงานสะสมรายเซลล์">
        <Table columns={PERSON_COLUMNS} rows={people} empty="ยังไม่มีรายชื่อเซลล์" />
      </Section>
    </Sheet>
  );
}
