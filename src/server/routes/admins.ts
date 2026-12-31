import "server-only";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import * as auth from "../auth";
import {
  newAdminSchema,
  passwordSchema,
} from "../schema";
import { createRoutes, readJson, validate } from "./http";

export const adminRoutes = createRoutes();

adminRoutes.get("/admins", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await auth.listAdmins());
});

adminRoutes.post("/admins", async (c) => {
  const admin = validate(newAdminSchema, await readJson(c));
  if (!(await auth.createAdmin(admin))) {
    throw new HTTPException(409, { message: "ชื่อผู้ใช้นี้มีอยู่แล้ว" });
  }
  return c.body(null, 204);
});

adminRoutes.put("/admins/:username/password", async (c) => {
  const username = c.req.param("username");
  const { password, currentPassword } = validate(passwordSchema, await readJson(c));
  const isSelf = username === c.get("admin").username;
  if (isSelf && !(await auth.checkPassword(username, currentPassword ?? ""))) {
    throw new HTTPException(400, { message: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
  }
  const keepToken = isSelf ? getCookie(c, auth.SESSION_COOKIE) : undefined;
  if (!(await auth.setPassword(username, password, keepToken))) {
    throw new HTTPException(404, { message: "ไม่พบบัญชีนี้" });
  }
  return c.body(null, 204);
});

adminRoutes.delete("/admins/:username", async (c) => {
  const username = c.req.param("username");
  // Also guarantees that at least one admin always remains.
  if (username === c.get("admin").username) {
    throw new HTTPException(400, { message: "ลบบัญชีของตัวเองไม่ได้" });
  }
  await auth.deleteAdmin(username);
  return c.body(null, 204);
});
