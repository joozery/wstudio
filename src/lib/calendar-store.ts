import { MONTHLY_CHECKLIST_TEMPLATES, YEAR, type CalendarEvent } from "@/data/calendar";
import { downloadJson, parseBackup } from "./files";
import { createRemoteStore, removeById, upsertById } from "./remote-store";

export type Checklists = Record<string, boolean[]>;

export interface CalendarData {
  events: CalendarEvent[];
  checklists: Checklists;
}

interface CalendarState extends CalendarData {
  /** Calendar saved in this browser before the database existed, as backup JSON. */
  legacy: string | null;
}

const store = createRemoteStore<CalendarState>(
  "/calendar",
  { events: [], checklists: {}, legacy: null },
  (data) => ({ ...data, legacy: getLegacyData() }),
);
const { update, write } = store;

export const { subscribe, getSnapshot, getServerSnapshot, retry } = store;

export function getMonthChecks(checklists: Checklists, month: number) {
  return checklists[String(month)] ?? MONTHLY_CHECKLIST_TEMPLATES.map(() => false);
}

export async function saveEvent(draft: Omit<CalendarEvent, "id"> & { id?: string }) {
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

export async function deleteEvent(id: string) {
  await write("DELETE", `/events/${encodeURIComponent(id)}`);
  update(({ events }) => ({ events: removeById(events, id) }));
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
  }>("PUT", "/calendar", { events: parsed.events, checklists: parsed.checklists ?? {} });
  update(data);
  return { imported, skipped };
}

export function exportData() {
  const { events, checklists } = getSnapshot();
  downloadJson("W-Studio-Wedding-Calendar-2027.json", {
    studio: "W Studio Wedding",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    events,
    checklists,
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
