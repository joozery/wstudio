import "server-only";
import { HTTPException } from "hono/http-exception";
import * as calendar from "../calendar";
import {
  categorySchema,
  checkParams,
  checkSchema,
  eventSchema,
  importSchema,
  newSeriesSchema,
  parseImportedCategories,
  parseImportedChecklists,
  parseImportedEvents,
  parseImportedPlans,
  planIdSchema,
  planSchema,
  seriesChangesSchema,
  seriesFromSchema,
} from "../schema";
import { createRoutes, readJson, validate } from "./http";

export const calendarRoutes = createRoutes();

async function requireCategory(id: string) {
  if (!(await calendar.categoryExists(id))) {
    throw new HTTPException(400, { message: "หมวดหมู่นี้ถูกลบไปแล้ว" });
  }
}

calendarRoutes.get("/calendar", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await calendar.getCalendar());
});

calendarRoutes.put("/calendar", async (c) => {
  const body = validate(importSchema, await readJson(c));
  const categories = body.categories && parseImportedCategories(body.categories);
  const events = parseImportedEvents(
    body.events,
    categories ?? (await calendar.categories.all()),
  );
  if (body.events.length > 0 && events.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบตารางงานที่ใช้ได้ในไฟล์นี้" });
  }
  const data = await calendar.importCalendar({
    events,
    checklists: parseImportedChecklists(body.checklists),
    plans: parseImportedPlans(body.plans),
    categories,
  });
  return c.json({ data, imported: events.length, skipped: body.events.length - events.length });
});

calendarRoutes.put("/calendar/reset", async (c) => {
  await readJson(c);
  return c.json(await calendar.resetCalendar());
});

calendarRoutes.post("/events", async (c) => {
  const event = validate(eventSchema, await readJson(c));
  await requireCategory(event.category);
  await calendar.createEvent(event);
  return c.json(event, 201);
});

calendarRoutes.put("/events/:id", async (c) => {
  const body = await readJson(c);
  const event = validate(eventSchema, { ...(body as object), id: c.req.param("id") });
  await requireCategory(event.category);
  if (!(await calendar.updateEvent(event))) {
    throw new HTTPException(404, { message: "ตารางงานนี้ถูกลบไปแล้ว" });
  }
  return c.json(event);
});

calendarRoutes.delete("/events/:id", async (c) => {
  await calendar.deleteEvent(c.req.param("id"));
  return c.body(null, 204);
});

calendarRoutes.post("/event-series", async (c) => {
  const { event, repeat, until } = validate(newSeriesSchema, await readJson(c));
  await requireCategory(event.category);
  return c.json(await calendar.createSeries(event, repeat, until), 201);
});

calendarRoutes.put("/event-series/:id", async (c) => {
  const from = validate(seriesFromSchema, c.req.query("from"));
  const changes = validate(seriesChangesSchema, await readJson(c));
  if (changes.category) await requireCategory(changes.category);
  const events = await calendar.updateSeries(c.req.param("id"), from, changes);
  if (events.length === 0) {
    throw new HTTPException(404, { message: "ตารางงานชุดนี้ถูกลบไปแล้ว" });
  }
  return c.json(events);
});

calendarRoutes.delete("/event-series/:id", async (c) => {
  const from = validate(seriesFromSchema, c.req.query("from"));
  await calendar.deleteSeries(c.req.param("id"), from);
  return c.body(null, 204);
});

calendarRoutes.put("/event-categories/:id", async (c) => {
  const body = await readJson(c);
  const category = validate(categorySchema, { ...(body as object), id: c.req.param("id") });
  await calendar.saveCategory(category);
  return c.json(category);
});

calendarRoutes.delete("/event-categories/:id", async (c) => {
  if (!(await calendar.deleteCategory(c.req.param("id")))) {
    throw new HTTPException(400, {
      message: "ยังมีตารางงานที่ใช้หมวดหมู่นี้ กรุณาเปลี่ยนหมวดหมู่ของงานนั้นก่อนลบ",
    });
  }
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
