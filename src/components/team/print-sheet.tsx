import type { Job, Leave, Staff, TeamData } from "@/data/team";
import { HOLIDAYS_2027 } from "@/data/holidays";
import { DAY_SHORT_TH, daysInMonth, monthPrefix, parseDate, toDateStr } from "@/lib/dates";
import {
  cellKey,
  departmentLookup,
  getConflicts,
  getDepartments,
  groupByCell,
  isConflict,
  jobTypeLookup,
} from "@/lib/team";
import {
  byDate,
  MONTH_PRINT_OPTIONS,
  monthTitle,
  Pill,
  printDate,
  Section,
  Sheet,
  Table,
  type Column,
} from "@/components/print/parts";

export const PRINT_OPTIONS = [
  ...MONTH_PRINT_OPTIONS,
  { value: "roster", label: "รายชื่อทีม & คิวงานทั้งปี" },
];

export function TeamSheet({ data, option }: { data: TeamData; option: string }) {
  if (option === "roster") return <RosterSheet data={data} />;
  return <MonthSheet data={data} month={Number(option)} />;
}

const sortStaff = (data: TeamData) =>
  getDepartments(data).flatMap(({ id }) => data.staff.filter((person) => person.dept === id));

const nameOf = (staff: Staff[], id: string) => staff.find((person) => person.id === id)?.nickname;

/** Shows `jobs`; `data` is for looking up names. */
function JobTable({ jobs, data }: { jobs: Job[]; data: TeamData }) {
  const { staff } = data;
  const jobTypeOf = jobTypeLookup(data);
  const columns: Column<Job>[] = [
    { head: "#", width: "4%", cell: (_, index) => index + 1 },
    { head: "วันที่", width: "10%", cell: (job) => printDate(job.date) },
    { head: "เวลา", width: "10%", cell: (job) => job.time },
    {
      head: "งาน",
      width: "22%",
      cell: (job) => (
        <>
          <b className="font-semibold">{job.title}</b>
          <div>
            <Pill className={jobTypeOf(job.jobType).pill}>{jobTypeOf(job.jobType).label}</Pill>
          </div>
        </>
      ),
    },
    { head: "สถานที่", width: "16%", cell: (job) => job.location },
    {
      head: "ทีมงาน",
      width: "16%",
      cell: (job) =>
        job.staffIds
          .map((id) => nameOf(staff, id))
          .filter(Boolean)
          .join(", ") || <span className="text-terracotta">ยังไม่จัดทีม</span>,
    },
    { head: "สถานะ", width: "9%", cell: (job) => job.status },
    { head: "หมายเหตุ", cell: (job) => job.note },
  ];
  return <Table columns={columns} rows={jobs} empty="ไม่มีคิวงาน" />;
}

function LeaveTable({ leaves, staff }: { leaves: Leave[]; staff: Staff[] }) {
  const columns: Column<Leave>[] = [
    { head: "วันที่", width: "14%", cell: (leave) => printDate(leave.date) },
    { head: "ทีมงาน", width: "20%", cell: (leave) => nameOf(staff, leave.staffId) },
    { head: "ประเภท", width: "22%", cell: (leave) => leave.leaveType },
    { head: "หมายเหตุ", cell: (leave) => leave.note },
  ];
  return <Table columns={columns} rows={leaves} empty="ไม่มีวันลา" />;
}

function ConflictSection({ data }: { data: TeamData }) {
  const conflicts = getConflicts(data);
  if (conflicts.length === 0) return null;
  return (
    <Section title={`คิวชน ${conflicts.length} จุด`}>
      <ul className="list-disc pl-4 text-terracotta">
        {conflicts.map(({ date, staffId, jobs, leaves }) => (
          <li key={cellKey(date, staffId)}>
            {`${printDate(date)} · ${nameOf(data.staff, staffId) ?? "-"}: ${[
              ...jobs.map((job) => job.title),
              ...leaves.map((leave) => leave.leaveType),
            ].join(" / ")}`}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function MonthSheet({ data, month }: { data: TeamData; month: number }) {
  const inMonth = (item: { date: string }) => item.date.startsWith(monthPrefix(month));
  const jobs = data.jobs.filter(inMonth).sort(byDate);
  const leaves = data.leaves.filter(inMonth).sort(byDate);
  const monthData = { ...data, jobs, leaves };
  return (
    <Sheet
      title={`ตารางคิวทีมงาน ${monthTitle(month)}`}
      subtitle="ตัวเลขในตาราง = ลำดับงานในรายละเอียดด้านล่าง · ล = ลา/หยุด · กรอบแดง = คิวชน"
      stats={[
        { label: "คิวงาน", value: jobs.length },
        { label: "วันลา/หยุด", value: leaves.length },
        { label: "ทีมงาน", value: `${data.staff.length} คน` },
        { label: "คิวชน", value: getConflicts(monthData).length },
      ]}
    >
      <Matrix data={monthData} month={month} />
      <ConflictSection data={monthData} />
      <Section title="รายละเอียดคิวงาน">
        <JobTable jobs={jobs} data={data} />
      </Section>
      <Section title="วันลา / วันหยุดทีมงาน">
        <LeaveTable leaves={leaves} staff={data.staff} />
      </Section>
    </Sheet>
  );
}

/** Everyone's whole month on one page. `data` holds only that month, in the order of the list. */
function Matrix({ data, month }: { data: TeamData; month: number }) {
  const cells = groupByCell(data);
  const departmentOf = departmentLookup(data);
  const jobTypeOf = jobTypeLookup(data);
  const numbers = new Map(data.jobs.map((job, index) => [job.id, index + 1]));
  const dates = Array.from({ length: daysInMonth(month) }, (_, i) => toDateStr(month, i + 1));
  return (
    <table className="w-full table-fixed border-collapse text-center">
      <thead>
        <tr className="bg-cream">
          <th className="w-[150px] border border-sand px-2 text-left font-semibold">ทีมงาน</th>
          {dates.map((date) => {
            const { day, weekday } = parseDate(date);
            const red = weekday === 0 || HOLIDAYS_2027[date];
            return (
              <th
                key={date}
                className={`${red ? "text-terracotta " : ""}border border-sand py-1 font-semibold`}
              >
                <span className="block text-[8px] font-normal">{DAY_SHORT_TH[weekday]}</span>
                {day}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {sortStaff(data).map((person) => (
          <tr key={person.id}>
            <td className="border border-sand px-2 py-1 text-left">
              <b className="font-semibold">{person.nickname}</b>
              <span className="block text-[9px] text-taupe">{departmentOf(person.dept).short}</span>
            </td>
            {dates.map((date) => {
              const cell = cells.get(cellKey(date, person.id));
              const clash = cell && isConflict(cell);
              return (
                <td
                  key={date}
                  className={`${clash ? "outline outline-2 -outline-offset-2 outline-terracotta " : ""}border border-sand p-px`}
                >
                  {cell?.jobs.map((job) => (
                    <b
                      key={job.id}
                      className={`block rounded-sm text-[10px] ${jobTypeOf(job.jobType).bar}`}
                    >
                      {numbers.get(job.id)}
                    </b>
                  ))}
                  {cell?.leaves.map((leave) => (
                    <span key={leave.id} className="block rounded-sm bg-sand text-[10px]">
                      ล
                    </span>
                  ))}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RosterSheet({ data }: { data: TeamData }) {
  const jobs = data.jobs.toSorted(byDate);
  const leaves = data.leaves.toSorted(byDate);
  const departmentOf = departmentLookup(data);
  const columns: Column<Staff>[] = [
    {
      head: "ชื่อ",
      width: "14%",
      cell: (person) => <b className="font-semibold">{person.nickname}</b>,
    },
    { head: "ตำแหน่ง", width: "26%", cell: (person) => person.role },
    {
      head: "แผนก",
      width: "20%",
      cell: ({ dept }) => <Pill className={departmentOf(dept).soft}>{departmentOf(dept).label}</Pill>,
    },
    { head: "ประเภท", width: "10%", cell: (person) => person.type },
    { head: "เบอร์โทร", width: "12%", cell: (person) => person.phone },
    {
      head: "งานทั้งปี",
      width: "9%",
      cell: ({ id }) => `${jobs.filter((job) => job.staffIds.includes(id)).length} งาน`,
    },
    {
      head: "วันลาทั้งปี",
      cell: ({ id }) => `${leaves.filter((leave) => leave.staffId === id).length} วัน`,
    },
  ];
  return (
    <Sheet
      title="รายชื่อทีมงานและคิวงานทั้งปี พ.ศ. 2570 (2027)"
      subtitle="ทีมงานทุกคน คิวงานทุกงาน และวันลาทั้งหมด"
      stats={[
        { label: "ทีมงาน", value: `${data.staff.length} คน` },
        { label: "คิวงาน", value: jobs.length },
        { label: "วันลา/หยุด", value: leaves.length },
      ]}
    >
      <Section title="รายชื่อทีมงาน">
        <Table columns={columns} rows={sortStaff(data)} empty="ยังไม่มีรายชื่อทีมงาน" />
      </Section>
      <ConflictSection data={data} />
      <Section title="คิวงานทั้งปี">
        <JobTable jobs={jobs} data={data} />
      </Section>
      <Section title="วันลา / วันหยุดทั้งปี">
        <LeaveTable leaves={leaves} staff={data.staff} />
      </Section>
    </Sheet>
  );
}
