import "server-only";
import { DEFAULT_JOBS, DEFAULT_LEAVES, DEFAULT_STAFF } from "@/data/default-team";
import type { Job, Leave, Staff, TeamData } from "@/data/team";
import { collections, type PageBackupDoc } from "./db";
import { createList } from "./list";

const SEEDED = "seeded-team";

export const staff = createList<Staff>(() => collections().staff);
export const jobs = createList<Job>(() => collections().jobs);
export const leaves = createList<Leave>(() => collections().leaves);

const markSeeded = () =>
  collections().meta.updateOne(
    { _id: SEEDED },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );

export async function getTeamData(): Promise<TeamData> {
  const [seeded, staffList, jobList, leaveList] = await Promise.all([
    collections().meta.findOne({ _id: SEEDED }),
    staff.all(),
    jobs.all(),
    leaves.all(),
  ]);
  if (!seeded) {
    await Promise.all([
      staff.seed(DEFAULT_STAFF),
      jobs.seed(DEFAULT_JOBS),
      leaves.seed(DEFAULT_LEAVES),
    ]);
    await markSeeded();
    return getTeamData();
  }
  return { staff: staffList, jobs: jobList, leaves: leaveList };
}

/** Also takes the person off their jobs and removes their days off. */
export async function deleteStaff(id: string) {
  await Promise.all([
    collections().jobs.updateMany({ staffIds: id }, [
      { $set: { staffIds: { $setDifference: ["$staffIds", [id]] } } },
    ]),
    collections().leaves.deleteMany({ staffId: id }),
  ]);
  await staff.remove(id);
}

/** Replaces everything, after saving a copy to `backups`. */
export async function replaceTeamData(next: TeamData, reason: PageBackupDoc["reason"]) {
  const [oldStaff, oldJobs, oldLeaves] = await Promise.all([
    staff.docs(),
    jobs.docs(),
    leaves.docs(),
  ]);
  await collections().backups.insertOne({
    createdAt: new Date(),
    reason,
    page: "team",
    data: { staff: oldStaff, jobs: oldJobs, leaves: oldLeaves },
  });
  await Promise.all([
    staff.replace(next.staff, oldStaff),
    jobs.replace(next.jobs, oldJobs),
    leaves.replace(next.leaves, oldLeaves),
  ]);
  await markSeeded();
  return getTeamData();
}

export const resetTeamData = () =>
  replaceTeamData({ staff: DEFAULT_STAFF, jobs: DEFAULT_JOBS, leaves: DEFAULT_LEAVES }, "reset");
