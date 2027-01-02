import { Fragment } from "react";
import { MONTHS_META } from "@/data/calendar";
import type { TeamData } from "@/data/team";
import { daysInMonth, monthPrefix, toDateStr } from "@/lib/dates";
import {
  cellKey,
  getDepartments,
  groupByCell,
  isConflict,
  jobTypeLookup,
  matchesJob,
} from "@/lib/team";
import { DayCell, DayHeading, StaffCell, type CellActions } from "./matrix-cells";
import { MonthKpis } from "./month-kpis";
import type { Period } from "./team-toolbar";

interface MatrixViewProps extends CellActions {
  data: TeamData;
  month: number;
  period: Period;
  query: string;
  departments: ReadonlySet<string>;
  onOpenDate: (date: string) => void;
}

export function MatrixView({
  data,
  month,
  period,
  query,
  departments,
  onOpenDate,
  ...actions
}: MatrixViewProps) {
  const jobTypeOf = jobTypeLookup(data);
  const prefix = monthPrefix(month);
  const jobs = data.jobs.filter((job) => job.date.startsWith(prefix));
  const leaves = data.leaves.filter((leave) => leave.date.startsWith(prefix));
  const cells = groupByCell({ jobs, leaves });

  const firstDay = period === "second" ? 16 : 1;
  const lastDay = period === "first" ? 15 : daysInMonth(month);
  const dates = Array.from({ length: lastDay - firstDay + 1 }, (_, i) =>
    toDateStr(month, firstDay + i),
  );

  const visibleStaff = data.staff.filter(
    (person) =>
      departments.has(person.dept) &&
      (`${person.nickname} ${person.role} ${person.type}`.toLowerCase().includes(query) ||
        jobs.some((job) => job.staffIds.includes(person.id) && matchesJob(job, query))),
  );

  return (
    <section className="space-y-4">
      <MonthKpis
        jobs={jobs}
        leaveCount={leaves.length}
        staffCount={data.staff.length}
        conflictCount={[...cells.values()].filter(isConflict).length}
      />

      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-ivory/70 border-b border-sand flex flex-col @sm:flex-row @sm:items-center justify-between gap-2 text-xs text-taupe">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-espresso">ตารางจัดสรรคิวทีมงานทั้งหมด</span>
            <span>
              · คลิกช่องว่างเพื่อจองคิวให้ทีมงานคนนั้นทันที หรือคลิกที่แถบงานเพื่อแก้ไข
            </span>
          </div>
          <div className="font-medium text-goldDark">
            {`แสดงวันที่ ${firstDay} – ${lastDay} ${MONTHS_META[month].th} 2570`}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-cream/80 border-b border-sand">
                <th className="sticky-col bg-cream/95 py-3 px-3.5 min-w-[132px] @sm:min-w-[225px] text-xs font-semibold text-espresso border-r border-sand">
                  ทีมงาน / แผนก
                </th>
                {dates.map((date) => (
                  <DayHeading
                    key={date}
                    date={date}
                    jobCount={jobs.filter((job) => job.date === date).length}
                    onOpen={() => onOpenDate(date)}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/60">
              {visibleStaff.length === 0 && (
                <tr>
                  <td colSpan={dates.length + 1} className="py-10 text-center text-sm text-taupe">
                    ไม่พบรายชื่อทีมงานหรือคิวงานที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              )}
              {getDepartments(data).map(({ id, label, color }) => {
                const members = visibleStaff.filter((person) => person.dept === id);
                if (members.length === 0) return null;
                return (
                  <Fragment key={id}>
                    <tr className="bg-ivory/90">
                      <td className="sticky-col bg-ivory py-1.5 px-3.5 border-r border-sand">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-espresso">
                            {label}
                          </span>
                        </div>
                      </td>
                      <td colSpan={dates.length} className="bg-ivory/60" />
                    </tr>
                    {members.map((person) => (
                      <tr key={person.id} className="hover:bg-ivory/40 transition-colors">
                        <StaffCell
                          person={person}
                          jobCount={jobs.filter((job) => job.staffIds.includes(person.id)).length}
                        />
                        {dates.map((date) => {
                          const cell = cells.get(cellKey(date, person.id));
                          return (
                            <DayCell
                              key={date}
                              date={date}
                              person={person}
                              jobs={cell?.jobs ?? []}
                              leaves={cell?.leaves ?? []}
                              query={query}
                              jobTypeOf={jobTypeOf}
                              {...actions}
                            />
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
