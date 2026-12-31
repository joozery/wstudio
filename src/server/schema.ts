import { z } from "zod";
import {
  CATEGORY_KEYS,
  MONTHLY_CHECKLIST_TEMPLATES,
  STATUS_OPTIONS,
  YEAR,
  type CalendarEvent,
} from "@/data/calendar";
import type { Checklists } from "@/lib/calendar-store";

const STATUSES = STATUS_OPTIONS.map((s) => s.value);

const id = z.string().min(1).max(100);
const date = z.iso.date().startsWith(`${YEAR}-`);
const title = z.string().trim().min(1).max(300);

export const eventSchema = z.object({
  id,
  date,
  title,
  category: z.enum(CATEGORY_KEYS),
  time: z.string().trim().max(100),
  status: z.enum(STATUSES),
  note: z.string().trim().max(5000),
});

/** Backup files are looser: unknown or missing optional fields fall back to defaults. */
const importedEventSchema = eventSchema.extend({
  category: z.enum(CATEGORY_KEYS).catch("management"),
  time: z.string().max(100).catch(""),
  status: z.enum(STATUSES).catch("ยืนยันแล้ว"),
  note: z.string().max(5000).catch(""),
});

export const importSchema = z.object({
  events: z.array(z.unknown()).max(10000),
  checklists: z.unknown(),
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

export function parseImportedEvents(input: unknown[]): CalendarEvent[] {
  const byId = new Map<string, CalendarEvent>();
  for (const item of input) {
    const parsed = importedEventSchema.safeParse(item);
    if (parsed.success) byId.set(parsed.data.id, parsed.data);
  }
  return [...byId.values()];
}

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
