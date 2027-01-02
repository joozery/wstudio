import "server-only";
import { Hono, type Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { z } from "zod";
import type { Admin } from "@/lib/admins";
import type { List } from "../list";

export type AppEnv = { Variables: { admin: Admin } };

export const createRoutes = () => new Hono<AppEnv>();

export function validate<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    // Only messages written in the schema are Thai; hide zod's own.
    const message = parsed.error.issues[0]?.message ?? "";
    throw new HTTPException(400, {
      message: /[ก-๙]/.test(message) ? message : "ข้อมูลไม่ถูกต้อง",
    });
  }
  return parsed.data;
}

export async function readJson(c: Context): Promise<unknown> {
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

/** Adds, saves and deletes the items of a list. Routes registered before this take priority. */
export function addListRoutes<T extends { id: string }>(
  routes: Hono<AppEnv>,
  path: string,
  schema: z.ZodType<T>,
  list: List<T>,
  goneMessage: string,
  /** Extra check before saving, for what the schema cannot know; throws to refuse. */
  check?: (item: T) => Promise<void>,
) {
  routes.post(path, async (c) => {
    const item = validate(schema, await readJson(c));
    await check?.(item);
    await list.create(item);
    return c.json(item, 201);
  });
  routes.put(`${path}/:id`, async (c) => {
    const body = await readJson(c);
    const item = validate(schema, { ...(body as object), id: c.req.param("id") });
    await check?.(item);
    if (!(await list.update(item))) throw new HTTPException(404, { message: goneMessage });
    return c.json(item);
  });
  routes.delete(`${path}/:id`, async (c) => {
    await list.remove(c.req.param("id") ?? "");
    return c.body(null, 204);
  });
}
