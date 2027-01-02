import {
  MONTHLY_CHECKLIST_TEMPLATES,
  YEAR,
  type CalendarEvent,
  type Repeat,
} from "@/data/calendar";
import type { Plan, Plans } from "@/data/plans";
import { LABEL_COLOR_KEYS, type CustomLabel } from "@/data/team";
import { isBuiltInCategory } from "./categories";
import { downloadJson, parseBackup } from "./files";
import { createRemoteStore, removeById, upsertById } from "./remote-store";

export type Checklists = Record<string, boolean[]>;

export interface CalendarData {
  events: CalendarEvent[];
  checklists: Checklists;
  plans: Plans;
  /** Added categories and renamed built-in ones; see `getCategories` for all of them. */
  categories: CustomLabel[];
}

interface CalendarState extends CalendarData {
  /** Calendar saved in this browser before the database existed, as backup JSON. */
  legacy: string | null;
}

const store = createRemoteStore<CalendarState>(
  "/calendar",
  { events: [], checklists: {}, plans: {}, categories: [], legacy: null },
  (data) => ({ ...data, legacy: getLegacyData() }),
);
const { update, write } = store;

export const { subscribe, getSnapshot, getServerSnapshot, retry } = store;

export function getMonthChecks(checklists: Checklists, month: number) {
  return checklists[String(month)] ?? MONTHLY_CHECKLIST_TEMPLATES.map(() => false);
}

export const getHolidays = (events: CalendarEvent[]) =>
  events
    .filter((event) => event.category === "holiday")
    .sort((a, b) => a.date.localeCompare(b.date));

export type EventDraft = Omit<CalendarEvent, "id"> & { id?: string };

/** Which events of a series a change is for. */
export type SeriesScope = "one" | "following" | "all";

/** Whether a change made to `event` with this scope also affects `other`. */
export function isInScope(other: CalendarEvent, event: CalendarEvent, scope: SeriesScope) {
  if (scope === "one" || !event.series) return other.id === event.id;
  return other.series?.id === event.series.id && (scope === "all" || other.date >= event.date);
}

const seriesPath = (seriesId: string, event: CalendarEvent, scope: SeriesScope) =>
  `/event-series/${encodeURIComponent(seriesId)}${scope === "following" ? `?from=${event.date}` : ""}`;

const upsertAll = (events: CalendarEvent[], saved: CalendarEvent[]) =>
  saved.reduce(upsertById<CalendarEvent>, events);

/** Adds the event on every date it repeats; returns how many there are. */
export async function saveRepeatingEvent(draft: EventDraft, repeat: Repeat, until: string) {
  const event = { ...draft, id: draft.id ?? `evt-${crypto.randomUUID()}` };
  const saved = await write<CalendarEvent[]>("POST", "/event-series", { event, repeat, until });
  update(({ events }) => ({ events: upsertAll(events, saved) }));
  return saved.length;
}

const SHARED_FIELDS = ["title", "category", "time", "status", "note"] as const;

/**
 * Saves only what differs from `original`, so the other events keep a status or note of their own.
 */
export async function saveSeries(original: CalendarEvent, draft: EventDraft, scope: SeriesScope) {
  const changed = SHARED_FIELDS.filter((field) => draft[field] !== original[field]);
  if (!original.series || changed.length === 0) return;
  const saved = await write<CalendarEvent[]>(
    "PUT",
    seriesPath(original.series.id, original, scope),
    Object.fromEntries(changed.map((field) => [field, draft[field]])),
  );
  update(({ events }) => ({ events: upsertAll(events, saved) }));
}

export async function saveEvent(draft: EventDraft) {
  if (draft.id) {
    const saved = await write<CalendarEvent>(
      "PUT",
      `/events/${encodeURIComponent(draft.id)}`,
      draft,
    );
    update(({ events }) => ({ events: upsertById(events, saved) }));
  } else {
    const event = { ...draft, id: `evt-${crypto.randomUUID()}` };
    const saved = await write<CalendarEvent>("POST", "/events", event);
    update(({ events }) => ({ events: upsertById(events, saved) }));
  }
}

export async function deleteEvent(event: CalendarEvent, scope: SeriesScope) {
  const path =
    scope === "one" || !event.series
      ? `/events/${encodeURIComponent(event.id)}`
      : seriesPath(event.series.id, event, scope);
  await write("DELETE", path);
  update(({ events }) => ({ events: events.filter((other) => !isInScope(other, event, scope)) }));
}

/** Adds or renames a category; a new one gets the color used least so far. */
export async function saveCategory({ id, name }: { id?: string; name: string }) {
  const { categories } = getSnapshot();
  const added = categories.filter((category) => !isBuiltInCategory(category.id));
  const uses = (color: string) => added.filter((category) => category.color === color).length;
  const color =
    categories.find((category) => category.id === id)?.color ??
    LABEL_COLOR_KEYS.reduce((best, key) => (uses(key) < uses(best) ? key : best));
  const categoryId = id ?? `cat-${crypto.randomUUID()}`;
  const saved = await write<CustomLabel>(
    "PUT",
    `/event-categories/${encodeURIComponent(categoryId)}`,
    { name, color },
  );
  update((data) => ({ categories: upsertById(data.categories, saved) }));
  return saved;
}

/** Fails while events still have the category. */
export async function deleteCategory(id: string) {
  await write("DELETE", `/event-categories/${encodeURIComponent(id)}`);
  update(({ categories }) => ({ categories: removeById(categories, id) }));
}

/** Shows the tick immediately and takes it back if saving fails. */
export async function toggleChecklistItem(month: number, index: number) {
  const done = !getMonthChecks(getSnapshot().checklists, month)[index];
  const show = (value: boolean) =>
    update(({ checklists }) => ({
      checklists: {
        ...checklists,
        [String(month)]: getMonthChecks(checklists, month).map((v, i) => (i === index ? value : v)),
      },
    }));
  show(done);
  try {
    await write("PUT", `/checklists/${month}/${index}`, { done });
  } catch (err) {
    show(!done);
    throw err;
  }
}

export async function savePlan(id: string, plan: Plan) {
  const saved = await write<Plan>("PUT", `/plans/${id}`, plan);
  update(({ plans }) => ({ plans: { ...plans, [id]: saved } }));
}

export async function resetData() {
  update(await write<CalendarData>("PUT", "/calendar/reset", {}));
}

export async function importData(json: string) {
  const parsed = parseBackup<CalendarData>(
    json,
    ["events"],
    "รูปแบบไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจากระบบนี้",
  );
  const { data, imported, skipped } = await write<{
    data: CalendarData;
    imported: number;
    skipped: number;
  }>("PUT", "/calendar", {
    events: parsed.events,
    checklists: parsed.checklists ?? {},
    plans: parsed.plans,
    categories: parsed.categories,
  });
  update(data);
  return { imported, skipped };
}

export function exportData() {
  const { events, checklists, plans, categories } = getSnapshot();
  downloadJson("W-Studio-Wedding-Calendar-2027.json", {
    studio: "W Studio Wedding",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    events,
    checklists,
    plans,
    categories,
  });
}

// Earlier versions kept the calendar in this browser only.
const LEGACY_EVENTS_KEY = "wstudio_wedding_2027_events_v1";
const LEGACY_CHECKS_KEY = "wstudio_wedding_2027_checks_v1";

function getLegacyData() {
  const events = localStorage.getItem(LEGACY_EVENTS_KEY);
  if (!events) return null;
  return `{"events":${events},"checklists":${localStorage.getItem(LEGACY_CHECKS_KEY) ?? "{}"}}`;
}

/** Stops offering the old data, but keeps it in the browser under another key. */
export function archiveLegacyData() {
  for (const key of [LEGACY_EVENTS_KEY, LEGACY_CHECKS_KEY]) {
    const value = localStorage.getItem(key);
    if (value !== null) localStorage.setItem(`${key}_archived`, value);
    localStorage.removeItem(key);
  }
  update({ legacy: null });
}
