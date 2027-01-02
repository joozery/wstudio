import type { CategoryKey } from "@/data/calendar";
import type { TeamData } from "@/data/team";
import { jobTypeLookup } from "./team";

/** Such as "คุณณิชา - คุณภีม" within "งานแต่งเช้า-เที่ยง คุณณิชา - คุณภีม". */
const COUPLE = /คุณ\S+?\s*[-–&]\s*คุณ\S+/;

/** A team job as the work calendar shows it: the name only, without the details. */
export interface CalendarJob {
  id: string;
  date: string;
  /** The couple's names, or the whole title when it names no couple. */
  title: string;
  /** The calendar's filter the job belongs to. */
  category: CategoryKey;
  pill: string;
  dot: string;
}

const CATEGORY_OF_TYPE: Record<string, CategoryKey> = {
  wedding: "wedding",
  prewedding: "prewedding",
  fitting: "fitting",
};

/** Read from the team's own data, so edits and deletions there show up here too. */
export function toCalendarJobs(data: Pick<TeamData, "jobs" | "jobTypes">): CalendarJob[] {
  const jobTypeOf = jobTypeLookup(data);
  return data.jobs.map(({ id, date, title, jobType }) => ({
    id,
    date,
    title: title.match(COUPLE)?.[0] ?? title,
    category: CATEGORY_OF_TYPE[jobType] ?? "management",
    pill: jobTypeOf(jobType).pill,
    dot: jobTypeOf(jobType).dot,
  }));
}
