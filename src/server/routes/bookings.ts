import "server-only";
import { HTTPException } from "hono/http-exception";
import * as bookings from "../bookings";
import {
  bookingImportSchema,
  bookingSchema,
  packageSchema,
  parseImportedBookings,
  parseImportedPackages,
  paymentSchema,
  previousDepositSchema,
  quotaSchema,
} from "../schema";
import { addListRoutes, createRoutes, readJson, validate } from "./http";

export const bookingRoutes = createRoutes();

const BOOKING_GONE = "การจองนี้ถูกลบไปแล้ว";

bookingRoutes.get("/booking-data", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await bookings.getBookingData());
});

bookingRoutes.put("/booking-data", async (c) => {
  const body = validate(bookingImportSchema, await readJson(c));
  const list = parseImportedBookings(body.bookings);
  if (body.bookings.length > 0 && list.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบการจองที่ใช้ได้ในไฟล์นี้" });
  }
  const data = await bookings.replaceBookingData(
    {
      dailyShootQuota: body.dailyShootQuota,
      packages: body.packages && parseImportedPackages(body.packages),
      bookings: list,
    },
    "import",
  );
  return c.json({ data, skipped: body.bookings.length - list.length });
});

bookingRoutes.put("/booking-data/reset", async (c) => {
  await readJson(c);
  return c.json(await bookings.resetBookingData());
});

bookingRoutes.put("/quota", async (c) => {
  const { dailyShootQuota } = validate(quotaSchema, await readJson(c));
  await bookings.setQuota(dailyShootQuota);
  return c.body(null, 204);
});

bookingRoutes.post("/bookings/:id/payments", async (c) => {
  const { amount } = validate(paymentSchema, await readJson(c));
  const booking = await bookings.addPayment(c.req.param("id"), amount);
  if (!booking) throw new HTTPException(404, { message: BOOKING_GONE });
  return c.json(booking);
});

bookingRoutes.put("/bookings/:id", async (c) => {
  const body = await readJson(c);
  const booking = validate(bookingSchema, { ...(body as object), id: c.req.param("id") });
  const { previousDeposit } = validate(previousDepositSchema, body);
  // Saving would otherwise undo a payment recorded while the form was open.
  if (!(await bookings.bookings.update(booking, { depositPaid: previousDeposit }))) {
    if (!(await bookings.bookings.exists(booking.id))) {
      throw new HTTPException(404, { message: BOOKING_GONE });
    }
    throw new HTTPException(409, {
      message: "มีคนบันทึกยอดชำระของคู่นี้ระหว่างที่แก้ไข กรุณาโหลดหน้าใหม่แล้วแก้อีกครั้ง",
    });
  }
  return c.json(booking);
});

bookingRoutes.delete("/packages/:id", async (c) => {
  if (!(await bookings.deletePackage(c.req.param("id")))) {
    throw new HTTPException(400, { message: "ต้องมีแพ็กเกจมาตรฐานอย่างน้อย 1 แพ็กเกจในระบบ" });
  }
  return c.body(null, 204);
});

addListRoutes(bookingRoutes, "/bookings", bookingSchema, bookings.bookings, BOOKING_GONE);
addListRoutes(bookingRoutes, "/packages", packageSchema, bookings.packages, "แพ็กเกจนี้ถูกลบไปแล้ว");
