import { HOLIDAYS_2027 } from "@/data/holidays";
import type { Deal, SalesData, Salesperson } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import {
  dealsInMonth,
  formatBahtShort,
  getPersonResult,
  getSalesLabel,
  getTotals,
} from "@/lib/sales";
import {
  byDate,
  DayItem,
  monthTitle,
  Pill,
  printDate,
  PrintMonth,
  Section,
  Sheet,
  Table,
  type Column,
} from "@/components/print/parts";

export function SalesSheet({ data, month }: { data: SalesData; month: number }) {
  const { salespeople } = data;
  const deals = dealsInMonth(data.deals, month).sort(byDate);
  const totals = getTotals(deals);
  const resultOf = (person: Salesperson) => getPersonResult(person, deals, month);

  const dealColumns: Column<Deal>[] = [
    { head: "วันที่ / รหัส", width: "11%", cell: (d) => `${printDate(d.date)}\n${d.code}` },
    {
      head: "เซลล์",
      width: "11%",
      cell: (d) => {
        const { name, badge } = getSalesLabel(salespeople, d.spId);
        return <Pill className={badge}>{name}</Pill>;
      },
    },
    {
      head: "ลูกค้า / แพ็กเกจ",
      width: "24%",
      cell: (d) => (
        <>
          <b className="font-semibold">{d.couple}</b>
          <div>{[d.pkg, d.channel].filter(Boolean).join(" · ")}</div>
        </>
      ),
    },
    { head: "ยอดขาย", width: "9%", cell: (d) => formatBaht(d.dealValue) },
    { head: "รับจริง", width: "9%", cell: (d) => formatBaht(d.paidAmount) },
    { head: "หมายเหตุ", cell: (d) => d.note },
  ];

  const teamColumns: Column<Salesperson>[] = [
    {
      head: "เซลล์",
      width: "24%",
      cell: (person) => (
        <>
          <b className="font-semibold">{person.name}</b>
          <div className="text-taupe">{person.role}</div>
        </>
      ),
    },
    { head: "เป้า/เดือน", width: "16%", cell: (person) => formatBaht(person.monthlyTarget) },
    {
      head: "ยอดขาย",
      width: "18%",
      cell: (person) => `${formatBaht(resultOf(person).sales)} (${resultOf(person).percent}%)`,
    },
    { head: "รับจริง", cell: (person) => formatBaht(resultOf(person).collected) },
  ];

  return (
    <Sheet
      title={`ยอดขาย ${monthTitle(month)}`}
      subtitle="ยอดขายรายวัน สรุปรายเซลล์ และรายการขาย"
      stats={[
        { label: "ดีล", value: deals.length },
        { label: "ยอดขาย", value: formatBaht(totals.sales) },
        { label: "รับเงินจริง", value: formatBaht(totals.collected) },
        { label: "ค้างรับชำระ", value: formatBaht(Math.max(0, totals.sales - totals.collected)) },
      ]}
    >
      <PrintMonth
        month={month}
        holidays={HOLIDAYS_2027}
        renderDay={(date) =>
          deals
            .filter((deal) => deal.date === date)
            .map((deal) => {
              const { name, badge } = getSalesLabel(salespeople, deal.spId);
              return (
                <DayItem key={deal.id} className={badge}>
                  {`${name} · ${deal.couple} ${formatBahtShort(deal.dealValue)}`}
                </DayItem>
              );
            })
        }
      />
      <Section title="สรุปรายเซลล์">
        <Table columns={teamColumns} rows={salespeople} empty="ยังไม่มีรายชื่อเซลล์" />
      </Section>
      <Section title="รายการขาย">
        <Table columns={dealColumns} rows={deals} empty="ไม่มีรายการขายในเดือนนี้" />
      </Section>
    </Sheet>
  );
}
