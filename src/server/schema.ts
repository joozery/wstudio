import { z } from "zod";
import {
  BOOKING_STATUSES,
  MAX_QUOTA,
  PACKAGE_THEME_KEYS,
  SHOOT_SLOTS,
  type Booking,
  type BookingPackage,
} from "@/data/bookings";
import {
  CATEGORY_KEYS,
  MONTHLY_CHECKLIST_TEMPLATES,
  REPEAT_OPTIONS,
  STATUS_OPTIONS,
  YEAR,
  type CalendarEvent,
} from "@/data/calendar";
import {
  BUILT_IN_DEPARTMENTS,
  BUILT_IN_JOB_TYPES,
  JOB_STATUSES,
  LABEL_COLOR_KEYS,
  LEAVE_TYPES,
  STAFF_TYPES,
  type CustomLabel,
  type Job,
  type Leave,
  type Staff,
} from "@/data/team";
import { PLAN_IDS, type Plans } from "@/data/plans";
import {
  COMMISSION_BASES,
  DEFAULT_SALES_SETTINGS,
  MAX_RATE,
  PAYOUT_STATUSES,
  SALES_CHANNELS,
  type Deal,
  type Salesperson,
} from "@/data/sales";
import { MIN_PASSWORD_LENGTH } from "@/lib/admins";
import type { Checklists } from "@/lib/calendar-store";

const valuesOf = <T extends string>(options: readonly { value: T }[]) => options.map((o) => o.value);

const STATUSES = valuesOf(STATUS_OPTIONS);

const id = z.string().min(1).max(100);
const date = z.iso.date().startsWith(`${YEAR}-`);
const title = z.string().trim().min(1).max(300);

const repeat = z.enum(valuesOf(REPEAT_OPTIONS));
const series = z.object({ id, repeat });

export const eventSchema = z.object({
  id,
  date,
  title,
  category: id,
  time: z.string().trim().max(100),
  status: z.enum(STATUSES),
  note: z.string().trim().max(5000),
  series: series.optional(),
}) satisfies z.ZodType<CalendarEvent>;

export const newSeriesSchema = z
  .object({ event: eventSchema, repeat, until: date })
  .refine(({ event, until }) => until >= event.date, "วันสิ้นสุดต้องไม่อยู่ก่อนวันที่เริ่ม");

/** Changes for several events of a series; each keeps its own date. */
export const seriesChangesSchema = eventSchema
  .pick({ title: true, category: true, time: true, status: true, note: true })
  .partial();

/** First date to change or delete in a series; without it, all of them. */
export const seriesFromSchema = date.optional();

/** Backup files are looser: unknown or missing optional fields fall back to defaults. */
const importedEventSchema = eventSchema.extend({
  category: id.catch("management"),
  time: z.string().max(100).catch(""),
  status: z.enum(STATUSES).catch("ยืนยันแล้ว"),
  note: z.string().max(5000).catch(""),
  series: series.optional().catch(undefined),
});

export const importSchema = z.object({
  events: z.array(z.unknown()).max(10000),
  checklists: z.unknown(),
  plans: z.unknown().optional(),
  categories: z.array(z.unknown()).max(10000).optional().catch(undefined),
});

export const planIdSchema = z.enum(PLAN_IDS);

export const planSchema = z.object({
  title,
  badge: z.string().trim().max(60),
  items: z
    .array(z.string().trim().min(1).max(500, "แต่ละข้อยาวได้ไม่เกิน 500 ตัวอักษร"))
    .max(50, "ใส่ได้ไม่เกิน 50 ข้อ"),
});

const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,60}$/, "ชื่อผู้ใช้ต้องเป็น a-z, 0-9 หรือ . _ - ยาว 3–60 ตัว");
const password = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `รหัสผ่านต้องยาวอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัว`)
  .max(200, "รหัสผ่านยาวเกินไป");

export const newAdminSchema = z.object({
  username,
  name: z.string().trim().min(1, "กรุณากรอกชื่อ").max(100, "ชื่อยาวเกินไป"),
  password,
});

/** Looser than for new accounts: older ones may have an email address as username. */
export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1).max(60),
  password: z.string().min(1).max(200),
});

export const passwordSchema = z.object({
  password,
  /** Needed only when changing your own password. */
  currentPassword: z.string().max(200).optional(),
});

export const checkSchema = z.object({ done: z.boolean() });

export const checkParams = z.object({
  month: z.coerce.number().int().min(0).max(11),
  index: z.coerce
    .number()
    .int()
    .min(0)
    .max(MONTHLY_CHECKLIST_TEMPLATES.length - 1),
});

const shortText = z.string().trim().max(300);
const longText = z.string().trim().max(5000);
const money = z.number().min(0).max(1e9);
const optionalDate = z.union([date, z.literal("")]);

export const quotaSchema = z.object({ dailyShootQuota: z.number().int().min(1).max(MAX_QUOTA) });

export const paymentSchema = z.object({ amount: money.positive() });

/** The deposit shown when the form was opened. */
export const previousDepositSchema = z.object({ previousDeposit: money });

export const packageSchema = z.object({
  id,
  name: title,
  short: title,
  defaultPrice: money,
  desc: longText,
  theme: z.enum(PACKAGE_THEME_KEYS),
}) satisfies z.ZodType<BookingPackage>;

export const bookingSchema = z.object({
  id,
  bookingCode: title,
  coupleName: title,
  phone: shortText,
  lineId: shortText,
  salesAE: shortText,
  packageType: id,
  packagePrice: money,
  depositPaid: money,
  status: z.enum(valuesOf(BOOKING_STATUSES)),
  fittingDate: optionalDate,
  shootDate: optionalDate,
  shootSlot: z.enum(valuesOf(SHOOT_SLOTS)),
  studioSet: shortText,
  deliveryDate: optionalDate,
  weddingDate: optionalDate,
  venue: shortText,
  note: longText,
}) satisfies z.ZodType<Booking>;

const rate = z.number().min(0).max(MAX_RATE, `เรทใส่ได้ไม่เกิน ${MAX_RATE}%`);

export const salespersonSchema = z.object({
  id,
  name: title,
  role: shortText,
  monthlyTarget: money,
  baseRate: rate,
  targetBonus: money,
  theme: z.enum(PACKAGE_THEME_KEYS),
}) satisfies z.ZodType<Salesperson>;

export const dealSchema = z.object({
  id,
  code: title,
  date,
  spId: id,
  couple: title,
  phone: shortText.optional(),
  lineId: shortText.optional(),
  pkg: shortText,
  packageType: shortText.optional(),
  channel: z.enum(valuesOf(SALES_CHANNELS)),
  dealValue: money,
  paidAmount: money,
  rate,
  payoutStatus: z.enum(valuesOf(PAYOUT_STATUSES)),
  note: longText,
}) satisfies z.ZodType<Deal>;

/** The prefix keeps ids from overlapping with the built-in ones. */
const labelSchema = (idPrefix: string) =>
  z.object({
    id: id.startsWith(idPrefix),
    name: z.string().trim().min(1, "กรุณากรอกชื่อ").max(60, "ชื่อยาวได้ไม่เกิน 60 ตัวอักษร"),
    color: z.enum(LABEL_COLOR_KEYS),
  }) satisfies z.ZodType<CustomLabel>;

export const departmentSchema = labelSchema("dept-");
export const jobTypeSchema = labelSchema("type-");
/** An added category, or the new name of a built-in one. */
export const categorySchema = labelSchema("").extend({
  id: z.union([z.enum(CATEGORY_KEYS), id.startsWith("cat-")]),
});

export const staffSchema = z.object({
  id,
  nickname: title,
  role: title,
  dept: id,
  type: z.enum(valuesOf(STAFF_TYPES)),
  phone: shortText,
}) satisfies z.ZodType<Staff>;

export const jobSchema = z.object({
  id,
  date,
  time: shortText,
  title,
  jobType: id,
  status: z.enum(valuesOf(JOB_STATUSES)),
  location: shortText,
  staffIds: z.array(id).max(200),
  note: longText,
}) satisfies z.ZodType<Job>;

export const leaveSchema = z.object({
  id,
  staffId: id,
  date,
  leaveType: z.enum(valuesOf(LEAVE_TYPES)),
  note: longText,
}) satisfies z.ZodType<Leave>;

const optionalText = z.string().trim().max(5000).catch("");
const looseMoney = z.coerce.number().min(0).max(1e9).catch(0);
const looseDate = optionalDate.catch("");

const importedPackageSchema = packageSchema.extend({
  short: optionalText,
  defaultPrice: looseMoney,
  desc: optionalText,
  theme: z.enum(PACKAGE_THEME_KEYS).catch("gold"),
});

const importedBookingSchema = bookingSchema.extend({
  bookingCode: optionalText,
  phone: optionalText,
  lineId: optionalText,
  salesAE: optionalText,
  packageType: z.string().max(100).catch(""),
  packagePrice: looseMoney,
  depositPaid: looseMoney,
  status: z.enum(valuesOf(BOOKING_STATUSES)).catch("ยืนยันคิวแล้ว"),
  fittingDate: looseDate,
  shootDate: looseDate,
  shootSlot: z.enum(valuesOf(SHOOT_SLOTS)).catch("เต็มวัน (09:00-18:00)"),
  studioSet: optionalText,
  deliveryDate: looseDate,
  weddingDate: looseDate,
  venue: optionalText,
  note: optionalText,
});

const importedStaffSchema = staffSchema.extend({
  role: optionalText,
  type: z.enum(valuesOf(STAFF_TYPES)).catch("ประจำ"),
  phone: optionalText,
});

const importedJobSchema = jobSchema.extend({
  time: optionalText,
  jobType: id.catch("studio"),
  status: z.enum(valuesOf(JOB_STATUSES)).catch("คอนเฟิร์มแล้ว"),
  location: optionalText,
  staffIds: z.array(id).max(200).catch([]),
  note: optionalText,
});

const importedLeaveSchema = leaveSchema.extend({
  leaveType: z.enum(valuesOf(LEAVE_TYPES)).catch("หยุดประจำสัปดาห์"),
  note: optionalText,
});

const importedSalespersonSchema = salespersonSchema.extend({
  role: optionalText,
  monthlyTarget: looseMoney,
  targetBonus: looseMoney,
  theme: z.enum(PACKAGE_THEME_KEYS).catch("gold"),
});

// The amounts and the rate stay strict: a guess there would change the figures.
const importedDealSchema = dealSchema.extend({
  code: optionalText,
  phone: shortText.optional().catch(undefined),
  lineId: shortText.optional().catch(undefined),
  pkg: optionalText,
  packageType: shortText.optional().catch(undefined),
  channel: z.enum(valuesOf(SALES_CHANNELS)).catch("LINE OA"),
  payoutStatus: z.enum(valuesOf(PAYOUT_STATUSES)).catch("รอตัดรอบ"),
  note: optionalText,
});

const items = z.array(z.unknown()).max(10000);

export const salesImportSchema = z.object({
  commBasis: z.enum(COMMISSION_BASES).catch(DEFAULT_SALES_SETTINGS.commBasis),
  cutoffDay: z.coerce.number().int().min(1).max(31).catch(DEFAULT_SALES_SETTINGS.cutoffDay),
  salespeople: items,
  deals: items,
});

export const bookingImportSchema = z.object({
  dailyShootQuota: z.coerce.number().int().min(1).max(MAX_QUOTA).optional().catch(undefined),
  packages: items.optional().catch(undefined),
  bookings: items,
});

export const teamImportSchema = z.object({
  staff: items,
  jobs: items,
  leaves: items.catch([]),
  departments: items.optional().catch(undefined),
  jobTypes: items.optional().catch(undefined),
});

/** Keeps the items that fit the schema; of several with the same id, the last one. */
function parseItems<T extends { id: string }>(schema: z.ZodType<T>, input: unknown[]): T[] {
  const byId = new Map<string, T>();
  for (const item of input) {
    const parsed = schema.safeParse(item);
    if (parsed.success) byId.set(parsed.data.id, parsed.data);
  }
  return [...byId.values()];
}

export const parseImportedCategories = (input: unknown[]): CustomLabel[] =>
  parseItems(categorySchema, input);

export function parseImportedEvents(input: unknown[], categories: CustomLabel[]): CalendarEvent[] {
  const known = new Set<string>([...CATEGORY_KEYS, ...categories.map((category) => category.id)]);
  return parseItems(importedEventSchema, input).map((event) =>
    known.has(event.category) ? event : { ...event, category: "management" },
  );
}
export const parseImportedPackages = (input: unknown[]): BookingPackage[] =>
  parseItems(importedPackageSchema, input);
export const parseImportedBookings = (input: unknown[]): Booking[] =>
  parseItems(importedBookingSchema, input);
export const parseImportedSalespeople = (input: unknown[]): Salesperson[] =>
  parseItems(importedSalespersonSchema, input);

/** Deals without a rate of their own get the usual rate of their salesperson. */
export const parseImportedDeals = (input: unknown[], salespeople: Salesperson[]): Deal[] =>
  parseItems(
    importedDealSchema,
    input.map((item) => {
      const deal = item as Partial<Deal> | null;
      if (!deal || typeof deal !== "object" || deal.rate != null) return item;
      return { ...deal, rate: salespeople.find((person) => person.id === deal.spId)?.baseRate };
    }),
  );

export const parseImportedDepartments = (input: unknown[]): CustomLabel[] =>
  parseItems(departmentSchema, input);
export const parseImportedJobTypes = (input: unknown[]): CustomLabel[] =>
  parseItems(jobTypeSchema, input);

const idsOf = (...lists: { id: string }[][]) => new Set(lists.flat().map((item) => item.id));

/** Leaves out people whose department is neither built in nor among `departments`. */
export function parseImportedStaff(input: unknown[], departments: CustomLabel[]): Staff[] {
  const known = idsOf(BUILT_IN_DEPARTMENTS, departments);
  return parseItems(importedStaffSchema, input).filter((person) => known.has(person.dept));
}

export function parseImportedJobs(input: unknown[], jobTypes: CustomLabel[]): Job[] {
  const known = idsOf(BUILT_IN_JOB_TYPES, jobTypes);
  return parseItems(importedJobSchema, input).map((job) =>
    known.has(job.jobType) ? job : { ...job, jobType: "studio" },
  );
}
export const parseImportedLeaves = (input: unknown[]): Leave[] =>
  parseItems(importedLeaveSchema, input);

export function parseImportedChecklists(input: unknown): Checklists {
  if (!input || typeof input !== "object") return {};
  return Object.fromEntries(
    Object.entries(input)
      .filter(
        ([month, checks]) =>
          /^([0-9]|1[01])$/.test(month) &&
          Array.isArray(checks) &&
          checks.length === MONTHLY_CHECKLIST_TEMPLATES.length,
      )
      .map(([month, checks]) => [month, (checks as unknown[]).map(Boolean)]),
  );
}

/** Undefined when the file has no plans, which is the case for older backups. */
export function parseImportedPlans(raw: unknown): Plans | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, value]) => {
      const plan = planSchema.safeParse(value);
      return PLAN_IDS.includes(id) && plan.success ? [[id, plan.data]] : [];
    }),
  );
}
