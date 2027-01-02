import { MONTHS_META, YEAR } from "@/data/calendar";
import { HOLIDAYS_2027 } from "@/data/holidays";
import type { Job, JobType, Leave, Staff, TeamData } from "@/data/team";
import { DAY_NAMES_TH, parseDate } from "@/lib/dates";
import { departmentLookup, getFreeStaff, jobTypeLookup } from "@/lib/team";

interface DispatchBoardProps {
  data: TeamData;
  date: string;
  onAddJob: (staffIds: string[]) => void;
  onAddLeave: () => void;
  onEditJob: (job: Job) => void;
  onEditLeave: (leave: Leave) => void;
}

export function DispatchBoard({
  data,
  date,
  onAddJob,
  onAddLeave,
  onEditJob,
  onEditLeave,
}: DispatchBoardProps) {
  const { month, day, weekday } = parseDate(date);
  const meta = MONTHS_META[month];
  const holiday = HOLIDAYS_2027[date];
  const jobs = data.jobs.filter((job) => job.date === date);
  const leaves = data.leaves.filter((leave) => leave.date === date);
  const freeStaff = getFreeStaff(data, date);
  const departmentOf = departmentLookup(data);
  const jobTypeOf = jobTypeLookup(data);
  const staffById = new Map(data.staff.map((person) => [person.id, person]));

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-cream">
        <div>
          <p className="text-[11px] uppercase tracking-wider font-semibold text-goldDark">
            บอร์ดจ่ายงานประจำวัน
          </p>
          <h3 className="text-lg font-semibold text-espresso mt-0.5">{`${day} ${meta.th} 2570`}</h3>
          <p className="text-xs text-taupe">
            {`${DAY_NAMES_TH[weekday]} · ${meta.en} ${day}, ${YEAR}`}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAddJob([])}
            className="px-2.5 py-1.5 rounded-xl bg-espresso text-white text-xs font-medium hover:bg-espresso/90 transition-colors"
          >
            + จองคิว
          </button>
          <button
            type="button"
            onClick={onAddLeave}
            className="px-2.5 py-1.5 rounded-xl bg-cream text-espresso text-xs font-medium hover:bg-sand/70 transition-colors"
          >
            + ลา
          </button>
        </div>
      </div>

      {holiday && (
        <div className="mt-3 px-3 py-2 rounded-xl bg-terraSoft border border-terracotta/20 text-xs text-terracotta font-medium">
          {`วันสำคัญ/วันหยุด: ${holiday}`}
        </div>
      )}

      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-taupe">คิวงานวันนี้</h4>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-cream text-goldDark">
            {`${jobs.length} งาน`}
          </span>
        </div>
        <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
          {jobs.length === 0 && (
            <div className="text-center py-6 px-3 rounded-xl border border-dashed border-sand bg-ivory/60">
              <p className="text-xs text-taupe">
                ยังไม่มีคิวงานในวันนี้ (ทีมงานพร้อมรับคิวเต็มกำลัง)
              </p>
            </div>
          )}
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              type={jobTypeOf(job.jobType)}
              team={job.staffIds
                .flatMap((id) => staffById.get(id) ?? [])
                .map((person) => ({ person, color: departmentOf(person.dept).soft }))}
              onEdit={() => onEditJob(job)}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-cream space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-semibold text-sage">ทีมงานที่ว่างรับคิววันนี้</h4>
            <span className="text-[11px] font-semibold text-sage">
              {`${freeStaff.length}/${data.staff.length} คน`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {freeStaff.length === 0 && (
              <span className="text-xs text-blush font-medium">ทีมงานติดคิวหรือลาครบทุกคนแล้ว</span>
            )}
            {freeStaff.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => onAddJob([person.id])}
                title={`คลิกเพื่อจ่ายงานให้ ${person.nickname}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-sageSoft border border-sand hover:border-sage text-xs text-espresso transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${departmentOf(person.dept).color}`} />
                <span>{person.nickname}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-semibold text-taupe">ทีมงานที่ลางาน / วันหยุด</h4>
            <span className="text-[11px] font-medium text-taupe">{`${leaves.length} คน`}</span>
          </div>
          <div className="space-y-1.5">
            {leaves.length === 0 && (
              <p className="text-xs text-taupe/70">ไม่มีทีมงานลางานในวันนี้</p>
            )}
            {leaves.map((leave) => (
              <button
                key={leave.id}
                type="button"
                onClick={() => onEditLeave(leave)}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-xl bg-ivory border border-sand hover:border-espresso text-xs"
              >
                <span>
                  <span className="font-semibold text-espresso">
                    {staffById.get(leave.staffId)?.nickname ?? "ไม่พบชื่อ"}
                  </span>
                  <span className="text-taupe">{` · ${leave.leaveType}`}</span>
                </span>
                <span className="text-[11px] text-taupe truncate max-w-[120px]">{leave.note}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface JobCardProps {
  job: Job;
  type: JobType;
  team: { person: Staff; color: string }[];
  onEdit: () => void;
}

function JobCard({ job, type: { label, pill }, team, onEdit }: JobCardProps) {
  return (
    <button
      type="button"
      onClick={onEdit}
      className="block w-full text-left p-3 rounded-xl border border-sand hover:border-champagne bg-ivory/40 hover:bg-white transition-all"
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${pill}`}>
          {label}
        </span>
        <span className="text-[10px] text-taupe">{job.time || "ทั้งวัน"}</span>
      </span>
      <span className="block text-sm font-semibold text-espresso mt-1.5">{job.title}</span>
      {job.location && (
        <span className="block text-[11px] text-taupe mt-0.5">{`สถานที่: ${job.location}`}</span>
      )}
      <span className="flex flex-wrap gap-1 mt-2">
        {team.map(({ person, color }) => (
          <span
            key={person.id}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${color}`}
          >
            {person.nickname}
          </span>
        ))}
      </span>
    </button>
  );
}
