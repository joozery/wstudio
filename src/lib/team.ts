import {
  BUILT_IN_DEPARTMENTS,
  BUILT_IN_JOB_TYPES,
  LABEL_COLORS,
  type Department,
  type Job,
  type JobType,
  type Leave,
  type TeamData,
} from "@/data/team";

/** The built-in departments, then those added by the team. */
export const getDepartments = ({ departments }: Pick<TeamData, "departments">): Department[] => [
  ...BUILT_IN_DEPARTMENTS,
  ...departments.map(({ id, name, color }) => ({
    id,
    label: name,
    short: name,
    color: LABEL_COLORS[color].dot,
    soft: LABEL_COLORS[color].soft,
  })),
];

/** The built-in job types, then those added by the team. */
export const getJobTypes = ({ jobTypes }: Pick<TeamData, "jobTypes">): JobType[] => [
  ...BUILT_IN_JOB_TYPES,
  ...jobTypes.map(({ id, name, color }) => ({
    id,
    label: name,
    option: name,
    bar: LABEL_COLORS[color].bar,
    pill: LABEL_COLORS[color].soft,
    dot: LABEL_COLORS[color].dot,
  })),
];

/** Returns a lookup that falls back to the last built-in entry for an unknown id. */
function lookup<T extends { id: string }>(items: T[], fallback: T) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (id: string) => byId.get(id) ?? fallback;
}

export const departmentLookup = (data: Pick<TeamData, "departments">) =>
  lookup(getDepartments(data), BUILT_IN_DEPARTMENTS[BUILT_IN_DEPARTMENTS.length - 1]);

export const jobTypeLookup = (data: Pick<TeamData, "jobTypes">) =>
  lookup(getJobTypes(data), BUILT_IN_JOB_TYPES[BUILT_IN_JOB_TYPES.length - 1]);

export interface Conflict {
  date: string;
  staffId: string;
  jobs: Job[];
  leaves: Leave[];
}

export const cellKey = (date: string, staffId: string) => `${date}|${staffId}`;

/** Jobs and days off of each person on each date, under `cellKey(date, staffId)`. */
export function groupByCell({ jobs, leaves }: Pick<TeamData, "jobs" | "leaves">) {
  const cells = new Map<string, Conflict>();
  const cell = (date: string, staffId: string) => {
    const key = cellKey(date, staffId);
    const found = cells.get(key) ?? { date, staffId, jobs: [], leaves: [] };
    cells.set(key, found);
    return found;
  };
  for (const job of jobs) for (const id of job.staffIds) cell(job.date, id).jobs.push(job);
  for (const leave of leaves) cell(leave.date, leave.staffId).leaves.push(leave);
  return cells;
}

/** Someone has two jobs on one day, or a job on their day off. */
export const isConflict = ({ jobs, leaves }: Pick<Conflict, "jobs" | "leaves">) =>
  jobs.length > 1 || (jobs.length > 0 && leaves.length > 0);

export const getConflicts = (data: Pick<TeamData, "jobs" | "leaves">) =>
  [...groupByCell(data).values()]
    .filter(isConflict)
    .sort((a, b) => a.date.localeCompare(b.date));

/** People without a job or a day off on the date. */
export function getFreeStaff({ staff, jobs, leaves }: TeamData, date: string) {
  const taken = new Set([
    ...jobs.filter((job) => job.date === date).flatMap((job) => job.staffIds),
    ...leaves.filter((leave) => leave.date === date).map((leave) => leave.staffId),
  ]);
  return staff.filter((person) => !taken.has(person.id));
}

/** `query` must be lowercase. */
export const matchesJob = (job: Job, query: string) =>
  `${job.title} ${job.location}`.toLowerCase().includes(query);
