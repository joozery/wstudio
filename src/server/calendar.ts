import "server-only";
import { MONTHLY_CHECKLIST_TEMPLATES, type CalendarEvent } from "@/data/calendar";
import { generateDefaultEvents } from "@/data/default-events";
import type { Plan, Plans } from "@/data/plans";
import type { CalendarData, Checklists } from "@/lib/calendar-store";
import { collections, type BackupDoc, type ChecklistDoc, type EventDoc } from "./db";

const SEEDED = "seeded";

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
  const [seeded, eventDocs, checklistDocs, planDocs] = await Promise.all([
    meta.findOne({ _id: SEEDED }),
    events.find().toArray(),
    checklists.find().toArray(),
    plans.find().toArray(),
  ]);
  if (!seeded) {
    await seed();
    return getCalendar();
  }
  return {
    events: eventDocs.map(toEvent),
    checklists: Object.fromEntries(checklistDocs.map((doc) => [doc._id, toChecks(doc)])),
    plans: Object.fromEntries(planDocs.map(({ _id, ...plan }) => [_id, plan])),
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
 * Without `plans`, as in older backup files, the saved plans stay as they are.
 */
async function replaceAll(
  next: { events: CalendarEvent[]; checklists: Checklists; plans?: Plans },
  reason: BackupDoc["reason"],
) {
  const { events, checklists, plans, meta, backups } = collections();
  const [oldEvents, oldChecklists, oldPlans] = await Promise.all([
    events.find().toArray(),
    checklists.find().toArray(),
    plans.find().toArray(),
  ]);
  await backups.insertOne({
    createdAt: new Date(),
    reason,
    events: oldEvents,
    checklists: oldChecklists,
    plans: oldPlans,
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
  replaceAll({ events: generateDefaultEvents(), checklists: {}, plans: {} }, "reset");
