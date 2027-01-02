import "server-only";
import { HTTPException } from "hono/http-exception";
import * as sales from "../sales";
import {
  dealPayoutsSchema,
  dealSchema,
  parseImportedDeals,
  parseImportedSalespeople,
  salesImportSchema,
  salespersonSchema,
  salesSettingsSchema,
} from "../schema";
import { addListRoutes, createRoutes, readJson, validate } from "./http";

const DEAL_GONE = "รายการขายนี้ถูกลบไปแล้ว";

export const salesRoutes = createRoutes();

salesRoutes.get("/sales-data", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await sales.getSalesData());
});

salesRoutes.put("/sales-data", async (c) => {
  const body = validate(salesImportSchema, await readJson(c));
  const salespeople = parseImportedSalespeople(body.salespeople);
  const deals = parseImportedDeals(body.deals, salespeople);
  if (salespeople.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบรายชื่อเซลล์ที่ใช้ได้ในไฟล์นี้" });
  }
  if (body.deals.length > 0 && deals.length === 0) {
    throw new HTTPException(400, { message: "ไม่พบรายการขายที่ใช้ได้ในไฟล์นี้" });
  }
  const { commBasis, cutoffDay } = body;
  const data = await sales.replaceSalesData({ commBasis, cutoffDay, salespeople, deals }, "import");
  const skipped =
    body.salespeople.length + body.deals.length - salespeople.length - deals.length;
  return c.json({ data, skipped });
});

salesRoutes.put("/sales-settings", async (c) => {
  await sales.saveSettings(validate(salesSettingsSchema, await readJson(c)));
  return c.body(null, 204);
});

salesRoutes.put("/deal-payouts", async (c) => {
  const { ids, payoutStatus } = validate(dealPayoutsSchema, await readJson(c));
  if (!(await sales.setPayoutStatus(ids, payoutStatus))) {
    throw new HTTPException(404, { message: DEAL_GONE });
  }
  return c.body(null, 204);
});

salesRoutes.delete("/salespeople/:id", async (c) => {
  if (!(await sales.deleteSalesperson(c.req.param("id")))) {
    throw new HTTPException(400, { message: "ต้องมีรายชื่อเซลล์อย่างน้อย 1 คนในระบบ" });
  }
  return c.body(null, 204);
});

addListRoutes(
  salesRoutes,
  "/salespeople",
  salespersonSchema,
  sales.salespeople,
  "รายชื่อเซลล์นี้ถูกลบไปแล้ว",
);
addListRoutes(salesRoutes, "/deals", dealSchema, sales.deals, DEAL_GONE);
