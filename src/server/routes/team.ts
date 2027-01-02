import "server-only";
import { HTTPException } from "hono/http-exception";
import * as team from "../team";
import {
  departmentSchema,
  jobSchema,
  jobTypeSchema,
  leaveSchema,
  parseImportedDepartments,
  parseImportedJobs,
  parseImportedJobTypes,
  parseImportedLeaves,
  parseImportedStaff,
  staffSchema,
  teamImportSchema,
} from "../schema";
import { addListRoutes, createRoutes, readJson, validate } from "./http";

export const teamRoutes = createRoutes();

teamRoutes.get("/team-data", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await team.getTeamData());
});

teamRoutes.put("/team-data", async (c) => {
  const body = validate(teamImportSchema, await readJson(c));
  // Older backups have no departments or job types of their own: keep the current ones.
  const [departments, jobTypes] = await Promise.all([
    body.departments ? parseImportedDepartments(body.departments) : team.departments.all(),
    body.jobTypes ? parseImportedJobTypes(body.jobTypes) : team.jobTypes.all(),
  ]);
  const next = {
    departments,
    jobTypes,
    staff: parseImportedStaff(body.staff, departments),
    jobs: parseImportedJobs(body.jobs, jobTypes),
    leaves: parseImportedLeaves(body.leaves),
  };
  if (next.staff.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบรายชื่อทีมงานที่ใช้ได้ในไฟล์นี้" });
  }
  const count = (lists: Record<"staff" | "jobs" | "leaves", unknown[]>) =>
    lists.staff.length + lists.jobs.length + lists.leaves.length;
  const data = await team.replaceTeamData(next, "import");
  return c.json({ data, skipped: count(body) - count(next) });
});

teamRoutes.put("/team-data/reset", async (c) => {
  await readJson(c);
  return c.json(await team.resetTeamData());
});

teamRoutes.delete("/staff/:id", async (c) => {
  await team.deleteStaff(c.req.param("id"));
  return c.body(null, 204);
});

teamRoutes.delete("/departments/:id", async (c) => {
  if (!(await team.deleteDepartment(c.req.param("id")))) {
    throw new HTTPException(400, { message: "ยังมีทีมงานอยู่ในแผนกนี้ กรุณาย้ายแผนกให้ทุกคนก่อนลบ" });
  }
  return c.body(null, 204);
});

teamRoutes.delete("/job-types/:id", async (c) => {
  if (!(await team.deleteJobType(c.req.param("id")))) {
    throw new HTTPException(400, { message: "ยังมีคิวงานที่ใช้ประเภทนี้ กรุณาเปลี่ยนประเภทของงานนั้นก่อนลบ" });
  }
  return c.body(null, 204);
});

const DEPARTMENT_GONE = "แผนกนี้ถูกลบไปแล้ว";
const JOB_TYPE_GONE = "ประเภทงานนี้ถูกลบไปแล้ว";

addListRoutes(teamRoutes, "/departments", departmentSchema, team.departments, DEPARTMENT_GONE);
addListRoutes(teamRoutes, "/job-types", jobTypeSchema, team.jobTypes, JOB_TYPE_GONE);
addListRoutes(
  teamRoutes,
  "/staff",
  staffSchema,
  team.staff,
  "รายชื่อนี้ถูกลบไปแล้ว",
  async ({ dept }) => {
    if (!(await team.departmentExists(dept))) {
      throw new HTTPException(400, { message: DEPARTMENT_GONE });
    }
  },
);
addListRoutes(
  teamRoutes,
  "/jobs",
  jobSchema,
  team.jobs,
  "คิวงานนี้ถูกลบไปแล้ว",
  async ({ jobType }) => {
    if (!(await team.jobTypeExists(jobType))) {
      throw new HTTPException(400, { message: JOB_TYPE_GONE });
    }
  },
);
addListRoutes(teamRoutes, "/leaves", leaveSchema, team.leaves, "วันลานี้ถูกลบไปแล้ว");
