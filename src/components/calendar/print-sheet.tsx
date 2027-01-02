import {
  MONTHLY_CHECKLIST_TEMPLATES,
  MONTHS_META,
  QUARTERLY_ROADMAP,
  type CalendarEvent,
} from "@/data/calendar";
import { getPlan, monthPlanId, quarterPlanId } from "@/data/plans";
import type { CalendarJob } from "@/lib/calendar-jobs";
import { categoryLookup, getCategories, type Category } from "@/lib/categories";
import { getHolidays, getMonthChecks, type CalendarData } from "@/lib/calendar-store";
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
  { value: "roadmap", label: "แผนบริหาร & วันหยุดทั้งปี" },
];

/** An event, or a team job, which has a name only. */
type PrintItem = Pick<CalendarEvent, "id" | "date" | "title" | "category"> &
  Partial<Pick<CalendarEvent, "time" | "status" | "note">>;

const eventColumns = (categoryOf: (id: string) => Category): Column<PrintItem>[] => [
  { head: "วันที่", width: "10%", cell: (ev) => printDate(ev.date) },
  { head: "เวลา", width: "11%", cell: (ev) => ev.time },
  { head: "รายการ", width: "29%", cell: (ev) => <b className="font-semibold">{ev.title}</b> },
  {
    head: "หมวดหมู่",
    width: "12%",
    cell: ({ category }) => (
      <Pill className={categoryOf(category).pill}>{categoryOf(category).short}</Pill>
    ),
  },
  { head: "สถานะ", width: "9%", cell: (ev) => ev.status },
  { head: "หมายเหตุ", cell: (ev) => ev.note ?? "คิวทีมงาน" },
];

const HOLIDAY_COLUMNS: Column<CalendarEvent>[] = [
  { head: "วันที่", width: "12%", cell: (day) => printDate(day.date) },
  { head: "วันหยุด / เทศกาล", width: "28%", cell: (day) => day.title },
  { head: "คำแนะนำสำหรับผู้จัดการ", cell: (day) => day.note },
];

const eventsOf = (data: CalendarData, month: number) =>
  data.events.filter((ev) => ev.date.startsWith(monthPrefix(month))).sort(byDate);

const itemsOf = (data: CalendarData, jobs: CalendarJob[], month: number): PrintItem[] =>
  [...jobs.filter((job) => job.date.startsWith(monthPrefix(month))), ...eventsOf(data, month)].sort(
    byDate,
  );

const countDone = (checks: boolean[]) => `${checks.filter(Boolean).length}/${checks.length}`;

interface CalendarSheetProps {
  data: CalendarData;
  /** Team jobs, shown by name only. */
  jobs: CalendarJob[];
  option: string;
}

export function CalendarSheet({ data, jobs, option }: CalendarSheetProps) {
  if (option === "year") return <YearSheet data={data} jobs={jobs} />;
  if (option === "roadmap") return <RoadmapSheet data={data} />;
  return <MonthSheet data={data} jobs={jobs} month={Number(option)} />;
}

interface MonthSheetProps {
  data: CalendarData;
  jobs: CalendarJob[];
  month: number;
}

function MonthSheet({ data, jobs, month }: MonthSheetProps) {
  const categoryOf = categoryLookup(getCategories(data.categories));
  const events = eventsOf(data, month);
  const items = itemsOf(data, jobs, month);
  const checks = getMonthChecks(data.checklists, month);
  const meta = MONTHS_META[month];
  const plan = getPlan(data.plans, monthPlanId(month));
  return (
    <Sheet
      title={`ปฏิทินงาน ${monthTitle(month)}`}
      subtitle={`${meta.seasonLabel} · ${plan.title}`}
      stats={[
        { label: "รายการทั้งหมด", value: items.length },
        { label: "เช็กลิสต์", value: countDone(checks) },
      ]}
    >
      <PrintMonth
        month={month}
        renderDay={(date) =>
          [
            ...jobs,
            ...events.map((ev) => ({ ...ev, pill: categoryOf(ev.category).pill })),
          ]
            .filter((item) => item.date === date)
            .map(({ id, title, pill }) => (
              <DayItem key={id} className={pill}>
                {title}
              </DayItem>
            ))
        }
      />
      <Section title="รายละเอียดทุกรายการ">
        <Table
          columns={eventColumns(categoryOf)}
          rows={items}
          empty="ไม่มีรายการในเดือนนี้"
        />
      </Section>
      <Section title="แผนบริหารประจำเดือน">
        <PlanItems items={plan.items} />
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

function YearSheet({ data, jobs }: Omit<CalendarSheetProps, "option">) {
  const columns = eventColumns(categoryLookup(getCategories(data.categories)));
  return (
    <Sheet
      title="ปฏิทินงานทั้งปี พ.ศ. 2570 (2027)"
      subtitle="ทุกรายการ เรียงตามเดือนและวันที่"
      stats={[{ label: "รายการทั้งหมด", value: data.events.length + jobs.length }]}
    >
      {MONTHS_META.map((meta, month) => {
        const items = itemsOf(data, jobs, month);
        const done = countDone(getMonthChecks(data.checklists, month));
        return (
          <Section
            key={meta.en}
            title={`${monthTitle(month)} · ${items.length} รายการ`}
            note={`${getPlan(data.plans, monthPlanId(month)).title} · เช็กลิสต์ ${done}`}
          >
            <Table columns={columns} rows={items} empty="ไม่มีรายการในเดือนนี้" />
          </Section>
        );
      })}
    </Sheet>
  );
}

function RoadmapSheet({ data }: { data: CalendarData }) {
  const holidays = getHolidays(data.events);
  return (
    <Sheet
      title="แผนบริหารรายไตรมาส รายเดือน & วันหยุด พ.ศ. 2570 (2027)"
      subtitle="แผนงานผู้จัดการสตูดิโอ และคำแนะนำสำหรับวันหยุดราชการและเทศกาล"
      stats={[{ label: "วันหยุด / เทศกาล", value: holidays.length }]}
    >
      <div className="grid grid-cols-2 gap-3">
        {QUARTERLY_ROADMAP.map((quarter, i) => {
          const plan = getPlan(data.plans, quarterPlanId(i));
          return (
            <PlanBox
              key={quarter.q}
              title={`${quarter.q} · ${plan.title}`}
              note={[quarter.months, plan.badge].filter(Boolean).join(" · ")}
              items={plan.items}
            />
          );
        })}
      </div>
      <Section title="แผนบริหารรายเดือน">
        <div className="grid grid-cols-2 gap-3">
          {MONTHS_META.map((meta, month) => {
            const plan = getPlan(data.plans, monthPlanId(month));
            return (
              <PlanBox key={meta.en} title={meta.th} note={plan.title} items={plan.items} />
            );
          })}
        </div>
      </Section>
      <Section title="วันหยุดราชการและเทศกาลสำคัญ">
        <Table columns={HOLIDAY_COLUMNS} rows={holidays} empty="ไม่มีวันหยุด" />
      </Section>
    </Sheet>
  );
}

function PlanBox({ title, note, items }: { title: string; note: string; items: string[] }) {
  return (
    <div className="border border-sand rounded-lg p-3 [overflow-wrap:anywhere]">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="text-[10px] text-taupe mb-1.5">{note}</p>
      <PlanItems items={items} />
    </div>
  );
}

function PlanItems({ items }: { items: string[] }) {
  return (
    <ul className="pl-4 list-disc space-y-0.5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
