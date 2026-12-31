import type { ReactNode } from "react";
import Link from "next/link";
import type { Job } from "@/data/team";

interface MonthKpisProps {
  jobs: Job[];
  leaveCount: number;
  staffCount: number;
  conflictCount: number;
}

const KPI_CARD =
  "rounded-2xl border p-3.5 @sm:p-4 shadow-sm flex items-center justify-between";
const KPI_VALUE = "block text-xl @sm:text-2xl font-bold mt-0.5";
const KPI_ICON = "w-10 h-10 rounded-xl flex items-center justify-center";

export function MonthKpis({ jobs, leaveCount, staffCount, conflictCount }: MonthKpisProps) {
  const weddings = jobs.filter((job) => job.jobType === "wedding").length;
  const assignments = jobs.reduce((sum, job) => sum + job.staffIds.length, 0);
  const hasConflicts = conflictCount > 0;

  return (
    <div className="grid grid-cols-2 @lg:grid-cols-4 gap-3">
      <Kpi label="คิวงานทั้งหมดเดือนนี้" value={jobs.length} unit="งาน">
        <div className={`${KPI_ICON} bg-cream text-goldDark font-editorial font-bold text-lg`}>
          {`${weddings}W`}
        </div>
      </Kpi>
      <Kpi label="จำนวนการจ่ายงาน (Man-Days)" value={assignments} unit="คิวคน">
        <div className={`${KPI_ICON} bg-sageSoft text-sage text-xs font-semibold`}>
          {`${staffCount} คน`}
        </div>
      </Kpi>
      <Kpi label="วันลา / วันหยุดทีมเดือนนี้" value={leaveCount} unit="รายการ">
        <div
          className={`${KPI_ICON} bg-ivory border border-sand text-taupe text-xs font-semibold`}
        >
          OFF
        </div>
      </Kpi>
      <Link
        href="/team?view=roster"
        className={`${KPI_CARD} transition-colors ${
          hasConflicts
            ? "bg-terraSoft border-terracotta/30"
            : "bg-white border-sand hover:border-sage"
        }`}
      >
        <span className="block">
          <span
            className={`block text-[11px] ${hasConflicts ? "text-terracotta font-medium" : "text-taupe"}`}
          >
            สถานะคิวชนเดือนนี้
          </span>
          <span className={`${KPI_VALUE} ${hasConflicts ? "text-terracotta" : "text-sage"}`}>
            {hasConflicts ? `${conflictCount} จุด!` : "ปกติ"}
          </span>
        </span>
        <span
          className={`${KPI_ICON} text-xs font-bold ${hasConflicts ? "bg-terracotta text-white" : "bg-sageSoft text-sage"}`}
        >
          {hasConflicts ? "!" : "OK"}
        </span>
      </Link>
    </div>
  );
}

function Kpi({
  label,
  value,
  unit,
  children,
}: {
  label: string;
  value: number;
  unit: string;
  children: ReactNode;
}) {
  return (
    <div className={`${KPI_CARD} bg-white border-sand`}>
      <div>
        <p className="text-[11px] text-taupe">{label}</p>
        <p className={`${KPI_VALUE} text-espresso`}>
          {value} <span className="text-xs font-normal text-taupe">{unit}</span>
        </p>
      </div>
      {children}
    </div>
  );
}
