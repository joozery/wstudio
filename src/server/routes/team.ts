import "server-only";
import { HTTPException } from "hono/http-exception";
import * as team from "../team";
import {
  jobSchema,
  leaveSchema,
  parseImportedJobs,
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
  const next = {
    staff: parseImportedStaff(body.staff),
    jobs: parseImportedJobs(body.jobs),
    leaves: parseImportedLeaves(body.leaves),
  };
  if (next.staff.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบรายชื่อทีมงานที่ใช้ได้ในไฟล์นี้" });
  }
  const count = (lists: Record<keyof typeof next, unknown[]>) =>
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

addListRoutes(teamRoutes, "/staff", staffSchema, team.staff, "รายชื่อนี้ถูกลบไปแล้ว");
addListRoutes(teamRoutes, "/jobs", jobSchema, team.jobs, "คิวงานนี้ถูกลบไปแล้ว");
addListRoutes(teamRoutes, "/leaves", leaveSchema, team.leaves, "วันลานี้ถูกลบไปแล้ว");
