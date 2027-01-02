import { HOLIDAYS_2027 } from "@/data/holidays";
import type { Job, JobType, Leave, Staff } from "@/data/team";
import { DAY_SHORT_TH, parseDate } from "@/lib/dates";
import { isConflict, matchesJob } from "@/lib/team";

/** Jobs in one month from which someone counts as heavily booked. */
const BUSY_MONTH = 8;

export interface CellActions {
  onAssign: (date: string, staffId: string) => void;
  onEditJob: (job: Job) => void;
  onEditLeave: (leave: Leave) => void;
}

interface DayHeadingProps {
  date: string;
  jobCount: number;
  onOpen: () => void;
}

export function DayHeading({ date, jobCount, onOpen }: DayHeadingProps) {
  const { day, weekday } = parseDate(date);
  const holiday = HOLIDAYS_2027[date];

  let background = "bg-cream/60";
  let color = "text-espresso";
  if (holiday) {
    background = "bg-terraSoft/80";
    color = "text-terracotta";
  } else if (weekday === 0 || weekday === 6) {
    background = "bg-ivory";
    color = weekday === 0 ? "text-terracotta" : "text-goldDark";
  }

  return (
    <th
      onClick={onOpen}
      title={holiday ?? `คลิกเพื่อดูบอร์ดจ่ายงานวันที่ ${day}`}
      className={`py-2 px-1 text-center border-r border-sand/60 min-w-[78px] cursor-pointer hover:bg-sand/40 transition-colors ${background}`}
    >
      <div
        className={`text-[10px] font-medium ${color === "text-espresso" ? "text-taupe" : color}`}
      >
        {DAY_SHORT_TH[weekday]}
      </div>
      <button
        type="button"
        className={`block mx-auto text-sm font-bold leading-tight ${color}`}
      >
        {day}
      </button>
      {holiday && (
        <div className="text-[9px] text-terracotta truncate max-w-[74px] mx-auto font-medium mt-0.5">
          {holiday}
        </div>
      )}
      {!holiday && jobCount > 0 && (
        <div className="text-[9px] text-goldDark font-medium mt-0.5">{`${jobCount} งาน`}</div>
      )}
      {!holiday && jobCount === 0 && <div className="text-[9px] text-taupe/40 mt-0.5">-</div>}
    </th>
  );
}

export function StaffCell({ person, jobCount }: { person: Staff; jobCount: number }) {
  return (
    <td className="sticky-col bg-white py-2 px-3.5 max-sm:px-2.5 max-sm:max-w-[132px] border-r border-sand align-middle">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs @sm:text-sm font-semibold text-espresso truncate">
              {person.nickname}
            </span>
            {person.type === "ฟรีแลนซ์" && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-cream text-goldDark border border-sand shrink-0">
                FL
              </span>
            )}
          </div>
          <div className="text-[11px] text-taupe truncate">{person.role}</div>
        </div>
        <span
          title="จำนวนงานเดือนนี้"
          className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
            jobCount >= BUSY_MONTH
              ? "bg-blushSoft text-blush"
              : "bg-ivory text-taupe border border-sand"
          }`}
        >
          {`${jobCount} คิว`}
        </span>
      </div>
    </td>
  );
}

interface DayCellProps extends CellActions {
  date: string;
  person: Staff;
  jobs: Job[];
  leaves: Leave[];
  query: string;
  jobTypeOf: (id: string) => JobType;
}

export function DayCell({
  date,
  person,
  jobs,
  leaves,
  query,
  jobTypeOf,
  onAssign,
  onEditJob,
  onEditLeave,
}: DayCellProps) {
  const { day, weekday } = parseDate(date);
  const conflict = isConflict({ jobs, leaves });

  let background = weekday === 0 || weekday === 6 ? "bg-ivory/45" : "bg-white";
  if (conflict) background = "bg-terraSoft ring-1 ring-inset ring-terracotta/50";
  else if (leaves.length > 0) background = "bg-leave-pattern";
  else if (HOLIDAYS_2027[date]) background = "bg-terraSoft/25";

  return (
    <td
      onClick={() => onAssign(date, person.id)}
      className={`p-1 border-r border-sand/50 align-top max-w-[92px] cursor-pointer hover:bg-cream/40 transition-colors ${background}`}
    >
      {conflict && (
        <div className="text-[9px] font-bold text-terracotta flex items-center justify-center gap-0.5 mb-0.5">
          ! คิวชน
        </div>
      )}
      {jobs.map((job) => (
        <button
          key={job.id}
          type="button"
          title={`${job.title} (${job.time})`}
          onClick={(e) => {
            e.stopPropagation();
            onEditJob(job);
          }}
          className={`${query && matchesJob(job, query) ? "ring-2 ring-espresso " : ""}block w-full text-left px-1.5 py-1 rounded-md text-[10px] leading-tight font-medium truncate hover:brightness-95 mb-0.5 ${jobTypeOf(job.jobType).bar}`}
        >
          {job.title}
        </button>
      ))}
      {leaves.map((leave) => (
        <button
          key={leave.id}
          type="button"
          title={`${leave.leaveType}: ${leave.note}`}
          onClick={(e) => {
            e.stopPropagation();
            onEditLeave(leave);
          }}
          className="block w-full text-left px-1.5 py-0.5 rounded-md text-[10px] leading-tight font-medium truncate bg-white/85 border border-sand text-taupe hover:border-espresso"
        >
          {leave.leaveType}
        </button>
      ))}
      {jobs.length === 0 && leaves.length === 0 && (
        <button
          type="button"
          aria-label={`จองคิวให้ ${person.nickname} วันที่ ${day}`}
          className="w-full h-full min-h-[38px] flex items-center justify-center opacity-0 hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          <span className="w-5 h-5 rounded-full bg-cream text-goldDark text-xs font-bold flex items-center justify-center">
            +
          </span>
        </button>
      )}
    </td>
  );
}
