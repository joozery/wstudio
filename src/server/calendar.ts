import "server-only";
import { randomUUID } from "node:crypto";
import { MONTHLY_CHECKLIST_TEMPLATES, type CalendarEvent, type Repeat } from "@/data/calendar";
import { generateDefaultEvents } from "@/data/default-events";
import type { Plan, Plans } from "@/data/plans";
import type { CustomLabel } from "@/data/team";
import type { CalendarData, Checklists } from "@/lib/calendar-store";
import { isBuiltInCategory } from "@/lib/categories";
import { repeatDates } from "@/lib/repeat";
import { collections, type BackupDoc, type ChecklistDoc, type EventDoc } from "./db";
import { createList } from "./list";

const SEEDED = "seeded";

/** Added categories, and new names for built-in ones. */
export const categories = createList<CustomLabel>(() => collections().categories);

const toDoc = ({ id, ...rest }: CalendarEvent): EventDoc => ({
  _id: id,
  ...rest,
  updatedAt: new Date(),
});

const toEvent = (doc: EventDoc): CalendarEvent => ({
  id: doc._id,
  date: doc.date,
  title: doc.title,
  category: doc.category,
  time: doc.time,
  status: doc.status,
  note: doc.note,
  ...(doc.series && { series: doc.series }),
});

const toChecks = (doc: ChecklistDoc) =>
  MONTHLY_CHECKLIST_TEMPLATES.map((_, i) => doc.checks[i] ?? false);

/** Fills a new database with the starter schedule. */
async function seed() {
  const { events, meta } = collections();
  // Safe to run twice at the same time: existing events are left as they are.
  await events.bulkWrite(
    generateDefaultEvents().map((event) => {
      const { _id, ...rest } = toDoc(event);
      return { updateOne: { filter: { _id }, update: { $setOnInsert: rest }, upsert: true } };
    }),
    { ordered: false },
  );
  await meta.updateOne({ _id: SEEDED }, { $setOnInsert: { at: new Date() } }, { upsert: true });
}

export async function getCalendar(): Promise<CalendarData> {
  const { events, checklists, plans, meta } = collections();
  const [seeded, eventDocs, checklistDocs, planDocs, categoryList] = await Promise.all([
    meta.findOne({ _id: SEEDED }),
    events.find().toArray(),
    checklists.find().toArray(),
    plans.find().toArray(),
    categories.all(),
  ]);
  if (!seeded) {
    await seed();
    return getCalendar();
  }
  return {
    events: eventDocs.map(toEvent),
    checklists: Object.fromEntries(checklistDocs.map((doc) => [doc._id, toChecks(doc)])),
    plans: Object.fromEntries(planDocs.map(({ _id, ...plan }) => [_id, plan])),
    categories: categoryList,
  };
}

export async function createEvent(event: CalendarEvent) {
  await collections().events.insertOne(toDoc(event));
}

export async function updateEvent(event: CalendarEvent) {
  const result = await collections().events.replaceOne({ _id: event.id }, toDoc(event));
  return result.matchedCount === 1;
}

export async function deleteEvent(id: string) {
  await collections().events.deleteOne({ _id: id });
}

/**
 * Adds the event on every date it repeats. An event that exists already becomes the first one.
 * Each date is an event of its own, so it can be changed or deleted without the others.
 */
export async function createSeries(event: CalendarEvent, repeat: Repeat, until: string) {
  const dates = repeatDates(event.date, repeat, until);
  const series = { id: `series-${randomUUID()}`, repeat };
  const created = dates.map((date, i): CalendarEvent => ({
    ...event,
    id: i === 0 ? event.id : `evt-${randomUUID()}`,
    date,
    series,
  }));
  await collections().events.bulkWrite(
    created.map((item) => ({
      replaceOne: { filter: { _id: item.id }, replacement: toDoc(item), upsert: true },
    })),
    { ordered: false },
  );
  return created;
}

const inSeries = (seriesId: string, from: string | undefined) => ({
  "series.id": seriesId,
  ...(from && { date: { $gte: from } }),
});

/** Changes the events of a series from a date on, or all of them. Returns the new versions. */
export async function updateSeries(
  seriesId: string,
  from: string | undefined,
  changes: Partial<CalendarEvent>,
) {
  const { events } = collections();
  const filter = inSeries(seriesId, from);
  await events.updateMany(filter, { $set: { ...changes, updatedAt: new Date() } });
  return (await events.find(filter).toArray()).map(toEvent);
}

export async function deleteSeries(seriesId: string, from: string | undefined) {
  await collections().events.deleteMany(inSeries(seriesId, from));
}

export const categoryExists = async (id: string) =>
  isBuiltInCategory(id) || categories.exists(id);

/** Adds the category, or renames it; a built-in one has no entry until its first new name. */
export async function saveCategory({ id, ...fields }: CustomLabel) {
  const now = new Date();
  await collections().categories.updateOne(
    { _id: id },
    { $set: { ...fields, updatedAt: now }, $setOnInsert: { order: now.getTime() } },
    { upsert: true },
  );
}

/** Returns false, and keeps the category, while events have it. */
export async function deleteCategory(id: string) {
  if (await collections().events.findOne({ category: id })) return false;
  await categories.remove(id);
  return true;
}

export async function setCheck(month: number, index: number, done: boolean) {
  await collections().checklists.updateOne(
    { _id: String(month) },
    { $set: { [`checks.${index}`]: done } },
    { upsert: true },
  );
}

export async function savePlan(id: string, plan: Plan) {
  await collections().plans.replaceOne({ _id: id }, plan, { upsert: true });
}

/**
 * Replaces everything, after saving a copy to `backups`. The server has no transactions, so new
 * data is written before old data is removed: a failure midway never loses events.
 * Without `plans` or `categories`, as in older backup files, the saved ones stay as they are.
 */
async function replaceAll(
  next: {
    events: CalendarEvent[];
    checklists: Checklists;
    plans?: Plans;
    categories?: CustomLabel[];
  },
  reason: BackupDoc["reason"],
) {
  const { events, checklists, plans, meta, backups } = collections();
  const [oldEvents, oldChecklists, oldPlans, oldCategories] = await Promise.all([
    events.find().toArray(),
    checklists.find().toArray(),
    plans.find().toArray(),
    categories.docs(),
  ]);
  await backups.insertOne({
    createdAt: new Date(),
    reason,
    events: oldEvents,
    checklists: oldChecklists,
    plans: oldPlans,
    categories: oldCategories,
  });

  if (next.events.length) {
    await events.bulkWrite(
      next.events.map((event) => ({
        replaceOne: { filter: { _id: event.id }, replacement: toDoc(event), upsert: true },
      })),
      { ordered: false },
    );
  }
  const months = Object.entries(next.checklists);
  if (months.length) {
    await checklists.bulkWrite(
      months.map(([month, checks]) => ({
        replaceOne: {
          filter: { _id: month },
          replacement: { checks: Object.fromEntries(checks.map((done, i) => [i, done])) },
          upsert: true,
        },
      })),
    );
  }

  const { plans: nextPlans } = next;
  if (nextPlans) {
    await Promise.all(Object.entries(nextPlans).map(([id, plan]) => savePlan(id, plan)));
  }

  if (next.categories) await categories.replace(next.categories, oldCategories);

  // Only remove what was in the copy, so events added by someone else meanwhile survive.
  const keepEvents = new Set(next.events.map((e) => e.id));
  await Promise.all([
    events.deleteMany({
      _id: { $in: oldEvents.map((e) => e._id).filter((id) => !keepEvents.has(id)) },
    }),
    checklists.deleteMany({
      _id: { $in: oldChecklists.map((c) => c._id).filter((id) => !(id in next.checklists)) },
    }),
    nextPlans &&
      plans.deleteMany({
        _id: { $in: oldPlans.map((p) => p._id).filter((id) => !(id in nextPlans)) },
      }),
    meta.updateOne({ _id: SEEDED }, { $setOnInsert: { at: new Date() } }, { upsert: true }),
  ]);
  return getCalendar();
}

export const importCalendar = (data: Parameters<typeof replaceAll>[0]) =>
  replaceAll(data, "import");

export const resetCalendar = () =>
  replaceAll({ events: generateDefaultEvents(), checklists: {}, plans: {}, categories: [] }, "reset");
