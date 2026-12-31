import { MONTHLY_CHECKLIST_TEMPLATES, YEAR, type CalendarEvent } from "@/data/calendar";

export type Checklists = Record<string, boolean[]>;

export interface CalendarData {
  events: CalendarEvent[];
  checklists: Checklists;
}

interface CalendarState extends CalendarData {
  status: "loading" | "ready" | "error";
  /** Calendar saved in this browser before the database existed, as backup JSON. */
  legacy: string | null;
}

const initialState: CalendarState = { events: [], checklists: {}, status: "loading", legacy: null };

let state = initialState;
let writes = 0;
let pendingWrites = 0;
const listeners = new Set<() => void>();

function update(patch: Partial<CalendarState>) {
  state = { ...state, ...patch };
  listeners.forEach((notify) => notify());
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
  }
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({ error: null }));
    throw new Error(error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

async function write<T>(method: string, path: string, body?: unknown) {
  writes++;
  pendingWrites++;
  try {
    return await request<T>(method, path, body);
  } finally {
    pendingWrites--;
  }
}

/** Loads the calendar from the database. */
export async function refresh(): Promise<void> {
  const before = writes;
  try {
    const data = await request<CalendarData>("GET", "/calendar");
    // A save overlapped this read, so the answer may predate it: read again.
    if (writes !== before || pendingWrites > 0) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return refresh();
    }
    update({ ...data, status: "ready", legacy: getLegacyData() });
  } catch (err) {
    console.error("Error loading calendar:", err);
    // Keep showing data that is already on screen if a background refresh fails.
    if (state.status !== "ready") update({ status: "error" });
  }
}

export function retry() {
  update({ status: "loading" });
  return refresh();
}

function refreshWhenVisible() {
  if (document.visibilityState === "visible") void refresh();
}

export function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    void refresh();
    // Pick up teammates' changes when coming back to this tab.
    document.addEventListener("visibilitychange", refreshWhenVisible);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    }
  };
}

export const getSnapshot = () => state;
export const getServerSnapshot = () => initialState;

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
    update({ events: state.events.map((e) => (e.id === saved.id ? saved : e)) });
  } else {
    const event = { ...draft, id: `evt-${crypto.randomUUID()}` };
    const saved = await write<CalendarEvent>("POST", "/events", event);
    update({ events: [...state.events, saved] });
  }
}

export async function deleteEvent(id: string) {
  await write("DELETE", `/events/${encodeURIComponent(id)}`);
  update({ events: state.events.filter((e) => e.id !== id) });
}

/** Shows the tick immediately and takes it back if saving fails. */
export async function toggleChecklistItem(month: number, index: number) {
  const done = !getMonthChecks(state.checklists, month)[index];
  const show = (value: boolean) =>
    update({
      checklists: {
        ...state.checklists,
        [String(month)]: getMonthChecks(state.checklists, month).map((v, i) =>
          i === index ? value : v,
        ),
      },
    });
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
  let parsed: Partial<CalendarData> | null;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("ไม่สามารถอ่านไฟล์ JSON ได้");
  }
  if (!parsed || !Array.isArray(parsed.events)) {
    throw new Error("รูปแบบไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจากระบบนี้");
  }
  const { data, imported, skipped } = await write<{
    data: CalendarData;
    imported: number;
    skipped: number;
  }>("PUT", "/calendar", { events: parsed.events, checklists: parsed.checklists ?? {} });
  update(data);
  return { imported, skipped };
}

export function exportData() {
  const payload = {
    studio: "W Studio Wedding",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    events: state.events,
    checklists: state.checklists,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "W-Studio-Wedding-Calendar-2027.json";
  a.click();
  URL.revokeObjectURL(url);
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
