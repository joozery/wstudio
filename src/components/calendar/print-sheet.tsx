import {
  CATEGORIES,
  MONTHLY_CHECKLIST_TEMPLATES,
  MONTHS_META,
  QUARTERLY_ROADMAP,
  THAI_HOLIDAYS_2027,
  type CalendarEvent,
} from "@/data/calendar";
import { getMonthChecks, type CalendarData } from "@/lib/calendar-store";
import { monthPrefix } from "@/lib/dates";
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
  ...MONTH_PRINT_OPTIONS,
  { value: "year", label: "ทั้งปี 2570 · ทุกรายการ" },
  { value: "roadmap", label: "แผนรายไตรมาส & วันหยุดทั้งปี" },
];

const EVENT_COLUMNS: Column<CalendarEvent>[] = [
  { head: "วันที่", width: "10%", cell: (ev) => printDate(ev.date) },
  { head: "เวลา", width: "11%", cell: (ev) => ev.time },
  { head: "รายการ", width: "29%", cell: (ev) => <b className="font-semibold">{ev.title}</b> },
  {
    head: "หมวดหมู่",
    width: "12%",
    cell: ({ category }) => (
      <Pill className={CATEGORIES[category].pill}>{CATEGORIES[category].short}</Pill>
    ),
  },
  { head: "สถานะ", width: "9%", cell: (ev) => ev.status },
  { head: "หมายเหตุ", cell: (ev) => ev.note },
];

const HOLIDAY_COLUMNS: Column<(typeof THAI_HOLIDAYS_2027)[number] & { id: string }>[] = [
  { head: "วันที่", width: "12%", cell: (day) => printDate(day.date) },
  { head: "วันหยุด / เทศกาล", width: "28%", cell: (day) => day.title },
  { head: "คำแนะนำสำหรับผู้จัดการ", cell: (day) => day.tip },
];

const eventsOf = (data: CalendarData, month: number) =>
  data.events.filter((ev) => ev.date.startsWith(monthPrefix(month))).sort(byDate);

const countDone = (checks: boolean[]) => `${checks.filter(Boolean).length}/${checks.length}`;

export function CalendarSheet({ data, option }: { data: CalendarData; option: string }) {
  if (option === "year") return <YearSheet data={data} />;
  if (option === "roadmap") return <RoadmapSheet />;
  return <MonthSheet data={data} month={Number(option)} />;
}

function MonthSheet({ data, month }: { data: CalendarData; month: number }) {
  const events = eventsOf(data, month);
  const checks = getMonthChecks(data.checklists, month);
  const meta = MONTHS_META[month];
  return (
    <Sheet
      title={`ปฏิทินงาน ${monthTitle(month)}`}
      subtitle={`${meta.seasonLabel} · ${meta.focus}`}
      stats={[
        { label: "รายการทั้งหมด", value: events.length },
        { label: "เช็กลิสต์", value: countDone(checks) },
      ]}
    >
      <PrintMonth
        month={month}
        renderDay={(date) =>
          events
            .filter((ev) => ev.date === date)
            .map((ev) => (
              <DayItem key={ev.id} className={CATEGORIES[ev.category].pill}>
                {ev.title}
              </DayItem>
            ))
        }
      />
      <Section title="รายละเอียดทุกรายการ">
        <Table columns={EVENT_COLUMNS} rows={events} empty="ไม่มีรายการในเดือนนี้" />
      </Section>
      <Section title="เช็กลิสต์ผู้จัดการประจำเดือน">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
          {MONTHLY_CHECKLIST_TEMPLATES.map((item, index) => (
            <li key={item} className="flex gap-2">
              <span className="w-3.5 h-3.5 shrink-0 border border-taupe rounded-sm text-[10px] leading-3 text-center font-bold">
                {checks[index] && "✓"}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Section>
    </Sheet>
  );
}

function YearSheet({ data }: { data: CalendarData }) {
  return (
    <Sheet
      title="ปฏิทินงานทั้งปี พ.ศ. 2570 (2027)"
      subtitle="ทุกรายการ เรียงตามเดือนและวันที่"
      stats={[{ label: "รายการทั้งหมด", value: data.events.length }]}
    >
      {MONTHS_META.map((meta, month) => {
        const events = eventsOf(data, month);
        const done = countDone(getMonthChecks(data.checklists, month));
        return (
          <Section
            key={meta.en}
            title={`${monthTitle(month)} · ${events.length} รายการ`}
            note={`${meta.focus} · เช็กลิสต์ ${done}`}
          >
            <Table columns={EVENT_COLUMNS} rows={events} empty="ไม่มีรายการในเดือนนี้" />
          </Section>
        );
      })}
    </Sheet>
  );
}

function RoadmapSheet() {
  return (
    <Sheet
      title="แผนยุทธศาสตร์รายไตรมาส & วันหยุด พ.ศ. 2570 (2027)"
      subtitle="แผนงานผู้จัดการสตูดิโอ และคำแนะนำสำหรับวันหยุดราชการและเทศกาล"
      stats={[{ label: "วันหยุด / เทศกาล", value: THAI_HOLIDAYS_2027.length }]}
    >
      <div className="grid grid-cols-2 gap-3">
        {QUARTERLY_ROADMAP.map((quarter) => (
          <div key={quarter.q} className="border border-sand rounded-lg p-3">
            <h2 className="text-sm font-semibold">{`${quarter.q} · ${quarter.title}`}</h2>
            <p className="text-[10px] text-taupe">{`${quarter.months} · ${quarter.badge}`}</p>
            <ul className="mt-1.5 pl-4 list-disc space-y-0.5">
              {quarter.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Section title="วันหยุดราชการและเทศกาลสำคัญ">
        <Table
          columns={HOLIDAY_COLUMNS}
          rows={THAI_HOLIDAYS_2027.map((day) => ({ ...day, id: day.date }))}
          empty=""
        />
      </Section>
    </Sheet>
  );
}
