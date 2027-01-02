import "server-only";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { MongoError } from "mongodb";
import { adminRoutes } from "./routes/admins";
import { authRoutes, requireAdmin } from "./routes/auth";
import { bookingRoutes } from "./routes/bookings";
import { calendarRoutes } from "./routes/calendar";
import type { AppEnv } from "./routes/http";
import { salesRoutes } from "./routes/sales";
import { teamRoutes } from "./routes/team";

export const api = new Hono<AppEnv>().basePath("/api");

api.use(bodyLimit({ maxSize: 5 * 1024 * 1024 }));
api.route("/", authRoutes);

// Everything registered below this line needs a signed-in admin.
api.use(requireAdmin);
api.route("/", adminRoutes);
api.route("/", calendarRoutes);
api.route("/", bookingRoutes);
api.route("/", salesRoutes);
api.route("/", teamRoutes);

api.notFound((c) => c.json({ error: "ไม่พบข้อมูล" }, 404));

api.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message || "คำขอไม่ถูกต้อง" }, err.status);
  }
  console.error(err);
  const error =
    err instanceof MongoError ? "เชื่อมต่อฐานข้อมูลไม่สำเร็จ" : "ระบบขัดข้อง กรุณาลองใหม่";
  return c.json({ error }, 500);
});
