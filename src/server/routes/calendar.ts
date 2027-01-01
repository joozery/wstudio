import "server-only";
import { HTTPException } from "hono/http-exception";
import * as calendar from "../calendar";
import {
  checkParams,
  checkSchema,
  eventSchema,
  importSchema,
  parseImportedChecklists,
  parseImportedEvents,
  parseImportedPlans,
  planIdSchema,
  planSchema,
} from "../schema";
import { createRoutes, readJson, validate } from "./http";

export const calendarRoutes = createRoutes();

calendarRoutes.get("/calendar", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await calendar.getCalendar());
});

calendarRoutes.put("/calendar", async (c) => {
  const body = validate(importSchema, await readJson(c));
  const events = parseImportedEvents(body.events);
  if (body.events.length > 0 && events.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบตารางงานที่ใช้ได้ในไฟล์นี้" });
  }
  const data = await calendar.importCalendar({
    events,
    checklists: parseImportedChecklists(body.checklists),
    plans: parseImportedPlans(body.plans),
  });
  return c.json({ data, imported: events.length, skipped: body.events.length - events.length });
});

calendarRoutes.put("/calendar/reset", async (c) => {
  await readJson(c);
  return c.json(await calendar.resetCalendar());
});

calendarRoutes.post("/events", async (c) => {
  const event = validate(eventSchema, await readJson(c));
  await calendar.createEvent(event);
  return c.json(event, 201);
});

calendarRoutes.put("/events/:id", async (c) => {
  const body = await readJson(c);
  const event = validate(eventSchema, { ...(body as object), id: c.req.param("id") });
  if (!(await calendar.updateEvent(event))) {
    throw new HTTPException(404, { message: "ตารางงานนี้ถูกลบไปแล้ว" });
  }
  return c.json(event);
});

calendarRoutes.delete("/events/:id", async (c) => {
  await calendar.deleteEvent(c.req.param("id"));
  return c.body(null, 204);
});

calendarRoutes.put("/checklists/:month/:index", async (c) => {
  const { month, index } = validate(checkParams, c.req.param());
  const { done } = validate(checkSchema, await readJson(c));
  await calendar.setCheck(month, index, done);
  return c.body(null, 204);
});

calendarRoutes.put("/plans/:id", async (c) => {
  const id = validate(planIdSchema, c.req.param("id"));
  const plan = validate(planSchema, await readJson(c));
  await calendar.savePlan(id, plan);
  return c.json(plan);
});
