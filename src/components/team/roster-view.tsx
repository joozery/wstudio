import { MONTHS_META } from "@/data/calendar";
import type { CustomLabel, Staff, TeamData } from "@/data/team";
import { monthPrefix, parseDate } from "@/lib/dates";
import { getDepartments, type Conflict } from "@/lib/team";
import { Icon } from "@/components/ui/icons";
import { LABEL_ACTION } from "@/components/studio/name-dialog";

/** The workload bars are full at this many jobs a month, or at the busiest person's count. */
const FULL_WORKLOAD = 6;

interface RosterViewProps {
  data: TeamData;
  conflicts: Conflict[];
  month: number;
  query: string;
  departments: ReadonlySet<string>;
  onOpenDate: (date: string) => void;
  onAddStaff: () => void;
  onEditStaff: (staff: Staff) => void;
  onAddDepartment: () => void;
  onEditDepartment: (department: CustomLabel) => void;
}

export function RosterView({
  data,
  conflicts,
  month,
  query,
  departments,
  onOpenDate,
  onAddStaff,
  onEditStaff,
  onAddDepartment,
  onEditDepartment,
}: RosterViewProps) {
  const { staff, jobs, leaves } = data;
  const prefix = monthPrefix(month);
  const workloads = new Map(
    staff.map((person) => {
      const theirs = jobs.filter((job) => job.staffIds.includes(person.id));
      return [
        person.id,
        {
          month: theirs.filter((job) => job.date.startsWith(prefix)).length,
          year: theirs.length,
          leaves: leaves.filter((l) => l.staffId === person.id && l.date.startsWith(prefix)).length,
        },
      ];
    }),
  );
  const fullBar = Math.max(FULL_WORKLOAD, ...[...workloads.values()].map((w) => w.month));

  return (
    <section className="space-y-5">
      <ConflictCenter conflicts={conflicts} staff={staff} onOpenDate={onOpenDate} />

      <div className="bg-white rounded-2xl border border-sand p-5 shadow-sm flex flex-col @sm:flex-row @sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg @sm:text-xl font-semibold text-espresso">
            รายชื่อทีมงานทั้งหมด &amp; สรุปภาระงาน (Workload Balance)
          </h2>
          <p className="text-xs @sm:text-sm text-taupe mt-0.5">
            ตรวจสอบจำนวนคิวงานรายเดือนและรายปีของพนักงานประจำและฟรีแลนซ์แต่ละคน
            เพื่อกระจายงานอย่างสมดุล
          </p>
        </div>
        <div className="shrink-0 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddDepartment}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-sand bg-white hover:bg-cream text-espresso text-xs @sm:text-sm font-medium transition-all"
          >
            <Icon name="plus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
            <span>เพิ่มแผนก</span>
          </button>
          <button
            type="button"
            onClick={onAddStaff}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs @sm:text-sm font-medium shadow-sm transition-all"
            >
            <Icon name="userPlus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
            <span>เพิ่มทีมงาน / ฟรีแลนซ์</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 @md:grid-cols-2 @xl:grid-cols-3 gap-4">
        {getDepartments(data).filter(({ id }) => departments.has(id)).map(({ id, label, color }) => {
          const custom = data.departments.find((department) => department.id === id);
          const members = staff.filter(
            (person) =>
              person.dept === id &&
              `${person.nickname} ${person.role} ${person.type}`.toLowerCase().includes(query),
          );
          return (
            <div
              key={id}
              className="bg-white rounded-2xl border border-sand p-4 @sm:p-5 shadow-sm flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-cream">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-3 h-3 shrink-0 rounded-full ${color}`} />
                  <h3 className="text-sm font-semibold text-espresso [overflow-wrap:anywhere]">
                    {label}
                  </h3>
                  {custom && (
                    <button
                      type="button"
                      aria-label={`แก้ไขแผนก ${label}`}
                      onClick={() => onEditDepartment(custom)}
                      className={`shrink-0 ${LABEL_ACTION}`}
                    >
                      แก้ไข
                    </button>
                  )}
                </div>
                <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-ivory border border-sand text-taupe">
                  {`${members.length} คน`}
                </span>
              </div>
              <div className="space-y-3 flex-1">
                {members.length === 0 && (
                  <p className="text-xs text-taupe py-4 text-center">
                    ยังไม่มีรายชื่อทีมงานในแผนกนี้
                  </p>
                )}
                {members.map((person) => {
                  const workload = workloads.get(person.id) ?? { month: 0, year: 0, leaves: 0 };
                  return (
                    <div
                      key={person.id}
                      className="p-3 rounded-xl border border-sand/80 bg-ivory/40 hover:bg-ivory transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-espresso">
                              {person.nickname}
                            </span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded ${
                                person.type === "ฟรีแลนซ์"
                                  ? "bg-cream text-goldDark"
                                  : "bg-white border border-sand text-taupe"
                              }`}
                            >
                              {person.type}
                            </span>
                          </div>
                          <p className="text-xs text-taupe">{person.role}</p>
                          {person.phone && (
                            <p className="text-[11px] text-taupe/80 mt-0.5">{`โทร: ${person.phone}`}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-label={`แก้ไข ${person.nickname}`}
                          onClick={() => onEditStaff(person)}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-cream border border-sand text-espresso font-medium"
                        >
                          แก้ไข
                        </button>
                      </div>
                      <div className="mt-2.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-taupe">
                            {`โหลดงานเดือน${MONTHS_META[month].th}: `}
                            <strong className="text-espresso">{`${workload.month} คิว`}</strong>
                            {` · ลา ${workload.leaves} วัน`}
                          </span>
                          <span className="text-goldDark font-medium">
                            {`ทั้งปี ${workload.year} คิว`}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-cream rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${color}`}
                            style={{ width: `${Math.round((workload.month / fullBar) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface ConflictCenterProps {
  conflicts: Conflict[];
  staff: Staff[];
  onOpenDate: (date: string) => void;
}

function ConflictCenter({ conflicts, staff, onOpenDate }: ConflictCenterProps) {
  if (conflicts.length === 0) {
    return (
      <div className="rounded-2xl border border-sage/30 bg-sageSoft/60 p-5 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sage text-white flex items-center justify-center font-bold shrink-0">
            OK
          </div>
          <div>
            <h3 className="text-sm @sm:text-base font-semibold text-espresso">
              ไม่พบคิวงานชนตลอดปี 2027
            </h3>
            <p className="text-xs text-taupe mt-0.5">
              การจัดสรรคิวทีมงานทั้งหมดและตารางวันลาลงตัว ไม่มีพนักงานที่ถูกจองงานซ้อนหรือชนวันหยุด
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-terracotta/35 bg-terraSoft/75 p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-terracotta text-white flex items-center justify-center font-bold shrink-0">
          !
        </div>
        <div>
          <h3 className="text-sm @sm:text-base font-semibold text-terracotta">
            {`แจ้งเตือนพบคิวทีมงานชนทั้งหมด ${conflicts.length} รายการในปี 2027`}
          </h3>
          <p className="text-xs text-espresso/80">
            กรุณาคลิกที่รายการเพื่อปรับเปลี่ยนทีมงานหรือเลื่อนวันลา
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
        {conflicts.map(({ date, staffId, jobs, leaves }) => {
          const { month, day } = parseDate(date);
          const nickname = staff.find((person) => person.id === staffId)?.nickname ?? "";
          return (
            <button
              key={`${date}-${staffId}`}
              type="button"
              onClick={() => onOpenDate(date)}
              className="text-left bg-white p-3 rounded-xl border border-terracotta/30 hover:border-terracotta transition-all flex items-start justify-between gap-2"
            >
              <span className="block">
                <span className="block text-xs font-semibold text-terracotta">
                  {`${day} ${MONTHS_META[month].th} 2570 · ${nickname}`}
                </span>
                <span className="block text-xs text-espresso mt-0.5">
                  {leaves.length > 0
                    ? `ถูกจองงานชนวันลา (${leaves.map((leave) => leave.leaveType).join(", ")})`
                    : `ถูกจองงานซ้อน ${jobs.length} งานพร้อมกัน`}
                </span>
                <span className="block text-[11px] text-taupe mt-1">
                  {jobs.map((job) => job.title).join(" / ")}
                </span>
              </span>
              <span className="text-[11px] font-medium px-2 py-1 rounded-lg bg-terraSoft text-terracotta shrink-0">
                แก้ไข
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
