import { YEAR } from "@/data/calendar";
import {
  LABEL_COLOR_KEYS,
  type CustomLabel,
  type Job,
  type Leave,
  type Staff,
  type TeamData,
} from "@/data/team";
import { downloadJson, parseBackup } from "./files";
import { createRemoteStore, removeById, upsertById } from "./remote-store";

const store = createRemoteStore<TeamData>("/team-data", {
  staff: [],
  jobs: [],
  leaves: [],
  departments: [],
  jobTypes: [],
});
const { update, write } = store;

export const { subscribe, getSnapshot, getServerSnapshot, retry } = store;

export type Draft<T extends { id: string }> = Omit<T, "id"> & { id?: string };

/** Adds the item when it has no id yet, otherwise saves the changes. */
const save = <T extends { id: string }>(path: string, idPrefix: string, draft: Draft<T>) =>
  draft.id
    ? write<T>("PUT", `${path}/${encodeURIComponent(draft.id)}`, draft)
    : write<T>("POST", path, { ...draft, id: `${idPrefix}-${crypto.randomUUID()}` });

export async function saveJob(draft: Draft<Job>) {
  const saved = await save<Job>("/jobs", "job", draft);
  update(({ jobs }) => ({ jobs: upsertById(jobs, saved) }));
}

export async function deleteJob(id: string) {
  await write("DELETE", `/jobs/${encodeURIComponent(id)}`);
  update(({ jobs }) => ({ jobs: removeById(jobs, id) }));
}

export async function saveLeave(draft: Draft<Leave>) {
  const saved = await save<Leave>("/leaves", "lv", draft);
  update(({ leaves }) => ({ leaves: upsertById(leaves, saved) }));
}

export async function deleteLeave(id: string) {
  await write("DELETE", `/leaves/${encodeURIComponent(id)}`);
  update(({ leaves }) => ({ leaves: removeById(leaves, id) }));
}

export async function saveStaff(draft: Draft<Staff>) {
  const saved = await save<Staff>("/staff", "st", draft);
  update(({ staff }) => ({ staff: upsertById(staff, saved) }));
}

export async function deleteStaff(id: string) {
  await write("DELETE", `/staff/${encodeURIComponent(id)}`);
  update(({ staff, jobs, leaves }) => ({
    staff: removeById(staff, id),
    jobs: jobs.map((job) => ({ ...job, staffIds: job.staffIds.filter((other) => other !== id) })),
    leaves: leaves.filter((leave) => leave.staffId !== id),
  }));
}

/** The lists of names the team can add to. */
export type LabelKind = "departments" | "jobTypes";

const LABELS = {
  departments: { path: "/departments", idPrefix: "dept" },
  jobTypes: { path: "/job-types", idPrefix: "type" },
};

/** Saves a department or job type; a new one gets the color used least so far. */
export async function saveLabel(kind: LabelKind, { id, name }: { id?: string; name: string }) {
  const labels = getSnapshot()[kind];
  const uses = (color: string) => labels.filter((label) => label.color === color).length;
  const color =
    labels.find((label) => label.id === id)?.color ??
    LABEL_COLOR_KEYS.reduce((best, key) => (uses(key) < uses(best) ? key : best));
  const { path, idPrefix } = LABELS[kind];
  const saved = await save<CustomLabel>(path, idPrefix, { id, name, color });
  update((data) => ({ [kind]: upsertById(data[kind], saved) }));
  return saved;
}

/** Fails while the department or job type is still in use. */
export async function deleteLabel(kind: LabelKind, id: string) {
  await write("DELETE", `${LABELS[kind].path}/${encodeURIComponent(id)}`);
  update((data) => ({ [kind]: removeById(data[kind], id) }));
}

export async function resetData() {
  update(await write<TeamData>("PUT", "/team-data/reset", {}));
}

export async function importData(json: string) {
  const { staff, jobs, leaves, departments, jobTypes } = parseBackup<TeamData>(
    json,
    ["staff", "jobs"],
    "ไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจากระบบคิวทีมงานนี้",
  );
  const { data, skipped } = await write<{ data: TeamData; skipped: number }>("PUT", "/team-data", {
    staff,
    jobs,
    leaves,
    departments,
    jobTypes,
  });
  update(data);
  return { ...data, skipped };
}

export function exportJson() {
  const { staff, jobs, leaves, departments, jobTypes } = getSnapshot();
  downloadJson("W-Studio-Team-Queue-2027.json", {
    studio: "W Studio Wedding — Team Queue",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    staff,
    jobs,
    leaves,
    departments,
    jobTypes,
  });
}
