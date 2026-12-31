import "server-only";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import type { z } from "zod";
import * as calendar from "./calendar";
import {
  checkParams,
  checkSchema,
  eventSchema,
  importSchema,
  parseImportedChecklists,
  parseImportedEvents,
} from "./schema";

function validate<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new HTTPException(400, { message: "ข้อมูลไม่ถูกต้อง" });
  return parsed.data;
}

async function readJson(c: Context): Promise<unknown> {
  // Requiring JSON makes browsers block these requests when they come from other sites.
  if (!c.req.header("content-type")?.startsWith("application/json")) {
    throw new HTTPException(415, { message: "ข้อมูลไม่ถูกต้อง" });
  }
  try {
    return await c.req.json();
  } catch {
    throw new HTTPException(400, { message: "ข้อมูลไม่ถูกต้อง" });
  }
}

export const api = new Hono().basePath("/api");

api.use(bodyLimit({ maxSize: 5 * 1024 * 1024 }));

api.get("/calendar", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await calendar.getCalendar());
});

api.put("/calendar", async (c) => {
  const body = validate(importSchema, await readJson(c));
  const events = parseImportedEvents(body.events);
  if (body.events.length > 0 && events.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบตารางงานที่ใช้ได้ในไฟล์นี้" });
  }
  const data = await calendar.importCalendar({
    events,
    checklists: parseImportedChecklists(body.checklists),
  });
  return c.json({ data, imported: events.length, skipped: body.events.length - events.length });
});

api.put("/calendar/reset", async (c) => {
  await readJson(c);
  return c.json(await calendar.resetCalendar());
});

api.post("/events", async (c) => {
  const event = validate(eventSchema, await readJson(c));
  await calendar.createEvent(event);
  return c.json(event, 201);
});

api.put("/events/:id", async (c) => {
  const body = await readJson(c);
  const event = validate(eventSchema, { ...(body as object), id: c.req.param("id") });
  if (!(await calendar.updateEvent(event))) {
    throw new HTTPException(404, { message: "ตารางงานนี้ถูกลบไปแล้ว" });
  }
  return c.json(event);
});

api.delete("/events/:id", async (c) => {
  await calendar.deleteEvent(c.req.param("id"));
  return c.body(null, 204);
});

api.put("/checklists/:month/:index", async (c) => {
  const { month, index } = validate(checkParams, c.req.param());
  const { done } = validate(checkSchema, await readJson(c));
  await calendar.setCheck(month, index, done);
  return c.body(null, 204);
});

api.notFound((c) => c.json({ error: "ไม่พบข้อมูล" }, 404));

api.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message || "คำขอไม่ถูกต้อง" }, err.status);
  }
  console.error(err);
  return c.json({ error: "เชื่อมต่อฐานข้อมูลไม่สำเร็จ" }, 500);
});
