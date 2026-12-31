import "server-only";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import * as auth from "../auth";
import {
  loginSchema,
  newAdminSchema,
} from "../schema";
import { createRoutes, readJson, validate, type AppEnv } from "./http";

/** Signing in and out: the only routes that work without a session. */
export const authRoutes = createRoutes();

async function startSession(c: Context, username: string) {
  const https = c.req.header("x-forwarded-proto") === "https" || c.req.url.startsWith("https://");
  setCookie(c, auth.SESSION_COOKIE, await auth.createSession(username), {
    httpOnly: true,
    sameSite: "Lax",
    secure: https,
    path: "/",
    maxAge: auth.SESSION_SECONDS,
  });
}

authRoutes.post("/auth/setup", async (c) => {
  const admin = validate(newAdminSchema, await readJson(c));
  if (!(await auth.createFirstAdmin(admin))) {
    throw new HTTPException(409, { message: "มีบัญชีผู้ดูแลอยู่แล้ว กรุณาเข้าสู่ระบบ" });
  }
  await startSession(c, admin.username);
  return c.body(null, 204);
});

authRoutes.post("/auth/login", async (c) => {
  const { username, password } = validate(loginSchema, await readJson(c));
  const result = await auth.login(username, password);
  if (result === "locked") {
    throw new HTTPException(429, { message: "ลองผิดหลายครั้งเกินไป กรุณารอ 15 นาที" });
  }
  if (result === "invalid") {
    throw new HTTPException(401, { message: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" });
  }
  await startSession(c, username);
  return c.body(null, 204);
});

authRoutes.post("/auth/logout", async (c) => {
  await readJson(c);
  await auth.endSession(getCookie(c, auth.SESSION_COOKIE));
  deleteCookie(c, auth.SESSION_COOKIE, { path: "/" });
  return c.body(null, 204);
});

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  const admin = await auth.getSessionAdmin(getCookie(c, auth.SESSION_COOKIE));
  if (!admin) return c.json({ error: "กรุณาเข้าสู่ระบบ", code: "login_required" }, 401);
  c.set("admin", admin);
  await next();
});
