import {
  JOB_TYPES,
  type DepartmentKey,
  type Job,
  type Leave,
  type TeamData,
} from "@/data/team";
import { monthPrefix, parseDate } from "@/lib/dates";
import { getFreeStaff, type Conflict } from "@/lib/team";
import { MonthGrid } from "@/components/studio/month-grid";
import { DispatchBoard } from "./dispatch-board";

/** Free people from which a day counts as nearly fully staffed. */
const FEW_FREE = 2;

interface MonthViewProps {
  data: TeamData;
  conflicts: Conflict[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  query: string;
  departments: ReadonlySet<DepartmentKey>;
  onAddJob: (staffIds: string[]) => void;
  onAddLeave: () => void;
  onEditJob: (job: Job) => void;
  onEditLeave: (leave: Leave) => void;
}

export function MonthView({
  data,
  conflicts,
  selectedDate,
  onSelectDate,
  query,
  departments,
  onAddJob,
  onAddLeave,
  onEditJob,
  onEditLeave,
}: MonthViewProps) {
  const { month } = parseDate(selectedDate);
  const staffById = new Map(data.staff.map((person) => [person.id, person]));
  const conflictDates = new Set(conflicts.map((conflict) => conflict.date));

  const visibleJobs = data.jobs.filter((job) => {
    if (!job.date.startsWith(monthPrefix(month))) return false;
    const team = job.staffIds.flatMap((id) => staffById.get(id) ?? []);
    if (job.staffIds.length > 0 && !team.some((person) => departments.has(person.dept))) {
      return false;
    }
    return `${job.title} ${job.location} ${team.map((person) => person.nickname).join(" ")}`
      .toLowerCase()
      .includes(query);
  });
  const itemsByDate = Map.groupBy(
    visibleJobs.map((job) => ({
      date: job.date,
      key: job.id,
      title: job.title,
      dot: JOB_TYPES[job.jobType].dot,
      pillClass: `justify-between ${JOB_TYPES[job.jobType].pill}`,
      content: (
        <>
          <span className="truncate font-medium">{job.title}</span>
          <span className="shrink-0 opacity-75 font-semibold">{`${job.staffIds.length}คน`}</span>
        </>
      ),
      onOpen: () => onEditJob(job),
    })),
    (item) => item.date,
  );

  function renderBadge(date: string) {
    const free = getFreeStaff(data, date).length;
    return (
      <div className="flex items-center gap-1">
        {conflictDates.has(date) && (
          <span
            title="พบคิวทีมงานชนในวันนี้"
            className="w-4 h-4 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center"
          >
            !
          </span>
        )}
        {itemsByDate.has(date) && (
          <span
            className={`hidden @md:inline-block text-[9px] px-1.5 py-0.5 rounded-full ${
              free <= FEW_FREE ? "bg-blushSoft text-blush font-semibold" : "bg-sageSoft text-sage"
            }`}
          >
            {`ว่าง ${free}`}
          </span>
        )}
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 @lg:grid-cols-12 gap-5 items-start">
      <MonthGrid
        month={month}
        selectedDate={selectedDate}
        onSelectDay={onSelectDate}
        itemsByDate={itemsByDate}
        unit="งาน"
        renderBadge={renderBadge}
        className="@lg:col-span-8"
        dayHeight="min-h-[78px] @sm:min-h-[122px]"
        blankHeight="min-h-[82px] @sm:min-h-[118px]"
      />
      <aside className="@lg:col-span-4">
        <DispatchBoard
          data={data}
          date={selectedDate}
          onAddJob={onAddJob}
          onAddLeave={onAddLeave}
          onEditJob={onEditJob}
          onEditLeave={onEditLeave}
        />
      </aside>
    </section>
  );
}
