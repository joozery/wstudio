import "server-only";
import { DEFAULT_JOBS, DEFAULT_LEAVES, DEFAULT_STAFF } from "@/data/default-team";
import {
  BUILT_IN_DEPARTMENTS,
  BUILT_IN_JOB_TYPES,
  type CustomLabel,
  type Job,
  type Leave,
  type Staff,
  type TeamData,
} from "@/data/team";
import { collections, type PageBackupDoc } from "./db";
import { createList } from "./list";

const SEEDED = "seeded-team";

export const staff = createList<Staff>(() => collections().staff);
export const jobs = createList<Job>(() => collections().jobs);
export const leaves = createList<Leave>(() => collections().leaves);
export const departments = createList<CustomLabel>(() => collections().departments);
export const jobTypes = createList<CustomLabel>(() => collections().jobTypes);

const hasId = (items: { id: string }[], id: string) => items.some((item) => item.id === id);

export const departmentExists = async (id: string) =>
  hasId(BUILT_IN_DEPARTMENTS, id) || departments.exists(id);

export const jobTypeExists = async (id: string) =>
  hasId(BUILT_IN_JOB_TYPES, id) || jobTypes.exists(id);

/** Returns false, and keeps the department, while people are in it. */
export async function deleteDepartment(id: string) {
  if (await collections().staff.findOne({ dept: id })) return false;
  await departments.remove(id);
  return true;
}

/** Returns false, and keeps the job type, while jobs have it. */
export async function deleteJobType(id: string) {
  if (await collections().jobs.findOne({ jobType: id })) return false;
  await jobTypes.remove(id);
  return true;
}

const markSeeded = () =>
  collections().meta.updateOne(
    { _id: SEEDED },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );

export async function getTeamData(): Promise<TeamData> {
  const [seeded, staffList, jobList, leaveList, departmentList, jobTypeList] = await Promise.all([
    collections().meta.findOne({ _id: SEEDED }),
    staff.all(),
    jobs.all(),
    leaves.all(),
    departments.all(),
    jobTypes.all(),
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
  return {
    staff: staffList,
    jobs: jobList,
    leaves: leaveList,
    departments: departmentList,
    jobTypes: jobTypeList,
  };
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
  const [oldStaff, oldJobs, oldLeaves, oldDepartments, oldJobTypes] = await Promise.all([
    staff.docs(),
    jobs.docs(),
    leaves.docs(),
    departments.docs(),
    jobTypes.docs(),
  ]);
  await collections().backups.insertOne({
    createdAt: new Date(),
    reason,
    page: "team",
    data: {
      staff: oldStaff,
      jobs: oldJobs,
      leaves: oldLeaves,
      departments: oldDepartments,
      jobTypes: oldJobTypes,
    },
  });
  await Promise.all([
    staff.replace(next.staff, oldStaff),
    jobs.replace(next.jobs, oldJobs),
    leaves.replace(next.leaves, oldLeaves),
    departments.replace(next.departments, oldDepartments),
    jobTypes.replace(next.jobTypes, oldJobTypes),
  ]);
  await markSeeded();
  return getTeamData();
}

export const resetTeamData = () =>
  replaceTeamData(
    {
      staff: DEFAULT_STAFF,
      jobs: DEFAULT_JOBS,
      leaves: DEFAULT_LEAVES,
      departments: [],
      jobTypes: [],
    },
    "reset",
  );
