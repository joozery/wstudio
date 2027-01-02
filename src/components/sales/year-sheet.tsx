import { MONTHS_META, YEAR } from "@/data/calendar";
import type { SalesData } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { getPersonResult, getYear, toPercent, type PersonResult } from "@/lib/sales";
import { Section, Sheet, Table, type Column } from "@/components/print/parts";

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
];

export function YearSheet({ data }: { data: SalesData }) {
  const { salespeople, deals } = data;
  const { months, total } = getYear(salespeople, deals);
  const people = salespeople
    .map((person) => ({ id: person.id, ...getPersonResult(person, deals) }))
    .sort((a, b) => b.sales - a.sales);
  return (
    <Sheet
      title={`ภาพรวมยอดขายทั้งปี ${YEAR} (พ.ศ. 2570)`}
      subtitle="เทียบเป้ารายเดือนและรายเซลล์"
      stats={[
        { label: "ดีล", value: total.dealCount },
        {
          label: `ยอดขาย (${toPercent(total.sales, total.target)}% ของเป้า)`,
          value: formatBaht(total.sales),
        },
        { label: "รับเงินจริง", value: formatBaht(total.collected) },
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
