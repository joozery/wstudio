"use client";

import { useState, useSyncExternalStore } from "react";
import { Tabs, Toast } from "radix-ui";
import {
  CATEGORY_KEYS,
  MONTHS_META,
  YEAR,
  type CalendarEvent,
  type CategoryKey,
} from "@/data/calendar";
import * as store from "@/lib/calendar-store";
import { monthPrefix, parseDate, toDateStr } from "@/lib/dates";
import { ConfirmDialog, type ConfirmRequest } from "./confirm-dialog";
import { DataDialog } from "./data-dialog";
import { EventDialog, type EventDraft } from "./event-dialog";
import { Header } from "./header";
import { MonthGrid } from "./month-grid";
import { MonthToolbar } from "./month-toolbar";
import { RoadmapView } from "./roadmap-view";
import { DayAgenda, MonthChecklist, MonthStats } from "./side-panel";
import { YearView } from "./year-view";

type View = "month" | "year" | "roadmap";

function printSubtitle(view: View, month: number) {
  if (view === "year") return "ภาพรวมปฏิทิน 12 เดือน ประจำปี 2027";
  if (view === "roadmap") return "แผนยุทธศาสตร์รายไตรมาส & วันหยุดราชการปี 2027";
  const meta = MONTHS_META[month];
  return `${meta.th} 2570 (${meta.en} ${YEAR}) · ${meta.seasonLabel}`;
}

export function CalendarApp() {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const [view, setView] = useState<View>("month");
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 1));
  const [search, setSearch] = useState("");
  const [activeCategories, setActiveCategories] = useState<ReadonlySet<CategoryKey>>(
    () => new Set(CATEGORY_KEYS),
  );
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  const { month } = parseDate(selectedDate);
  const query = search.trim().toLowerCase();
  const monthEvents = data.events.filter(
    (ev) =>
      ev.date.startsWith(monthPrefix(month)) &&
      activeCategories.has(ev.category) &&
      `${ev.title} ${ev.note} ${ev.status}`.toLowerCase().includes(query),
  );
  const eventsByDate = Map.groupBy(monthEvents, (ev) => ev.date);

  const showToast = (message: string) =>
    setToasts((list) => [...list, { id: crypto.randomUUID(), message }]);

  function openNewEvent() {
    setDraft({
      title: "",
      date: selectedDate,
      time: "10:00 - 12:00",
      category: "prewedding",
      status: "ยืนยันแล้ว",
      note: "",
    });
  }

  function openDate(date: string) {
    setSelectedDate(date);
    setView("month");
  }

  function changeMonth(next: number) {
    if (next !== month) setSelectedDate(toDateStr(next, 1));
  }

  function toggleCategory(key: CategoryKey) {
    const next = new Set(activeCategories);
    if (!next.delete(key)) next.add(key);
    if (next.size === 0) showToast("ต้องเลือกอย่างน้อย 1 หมวดหมู่");
    else setActiveCategories(next);
  }

  /** Runs a save against the database; reports failure in a toast and returns false. */
  async function attempt(action: () => Promise<void>) {
    try {
      await action();
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "เกิดข้อผิดพลาด กรุณาลองใหม่");
      return false;
    }
  }

  async function handleSave(event: EventDraft) {
    if (!(await attempt(() => store.saveEvent(event)))) return;
    setSelectedDate(event.date);
    setDraft(null);
    showToast(
      event.id ? "อัปเดตตารางงานเรียบร้อยแล้ว" : "เพิ่มตารางงานลงปฏิทินเรียบร้อยแล้ว",
    );
  }

  function handleDelete(id: string) {
    setConfirm({
      title: "ยืนยันการลบรายการ",
      message: "คุณต้องการลบตารางงานนี้ออกจากปฏิทิน 2027 ใช่หรือไม่?",
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteEvent(id)))) return;
        setDraft(null);
        showToast("ลบตารางงานเรียบร้อยแล้ว");
      },
    });
  }

  function handleExport() {
    try {
      store.exportData();
      setDataOpen(false);
      showToast("ดาวน์โหลดไฟล์สำรองปฏิทินสำเร็จ");
    } catch (err) {
      console.error(err);
      showToast("เกิดข้อผิดพลาดในการส่งออกไฟล์");
    }
  }

  const importJson = (json: string) =>
    attempt(async () => {
      const { imported, skipped } = await store.importData(json);
      setDataOpen(false);
      const note = skipped ? ` ข้าม ${skipped} รายการที่ข้อมูลไม่ครบ` : "";
      showToast(`นำเข้าข้อมูลสำเร็จ (${imported} รายการ)${note}`);
    });

  function handleReset() {
    setDataOpen(false);
    setConfirm({
      title: "รีเซ็ตเป็นเทมเพลตเริ่มต้น 2027",
      message:
        "ตารางงานและเช็กลิสต์ที่คุณแก้ไขไว้จะถูกล้างและแทนที่ด้วยเทมเพลตมาตรฐานของ W Studio Wedding คุณต้องการดำเนินการต่อหรือไม่?",
      onConfirm: async () => {
        if (await attempt(store.resetData)) {
          showToast("รีเซ็ตปฏิทินกลับเป็นเทมเพลตเริ่มต้นแล้ว");
        }
      },
    });
  }

  const { legacy } = data;
  const legacyRequest: ConfirmRequest | null = legacy
    ? {
        title: "พบตารางงานเดิมในเบราว์เซอร์นี้",
        message:
          "ต้องการนำขึ้นฐานข้อมูลหรือไม่? ข้อมูลที่อยู่ในฐานข้อมูลตอนนี้จะถูกแทนที่ทั้งหมด หากยกเลิก ระบบจะใช้ข้อมูลจากฐานข้อมูล",
        onConfirm: async () => {
          if (await importJson(legacy)) store.archiveLegacyData();
        },
        onCancel: store.archiveLegacyData,
      }
    : null;

  return (
    <Toast.Provider duration={2800} label="การแจ้งเตือน">
      <Tabs.Root
        value={view}
        onValueChange={(value) => setView(value as View)}
        className="min-h-screen flex flex-col"
      >
        <Header onAdd={openNewEvent} onOpenData={() => setDataOpen(true)} />

        <div className="hidden print-only px-2 pb-4 mb-4 border-b-2 border-champagne">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="font-editorial text-3xl font-bold text-espresso">
                W STUDIO WEDDING — 2027 WORK CALENDAR
              </h1>
              <p className="text-xs text-taupe">
                ปฏิทินวางแผนการบริหารงานประจำปี พ.ศ. 2570 · ตำแหน่งผู้จัดการสตูดิโอ
              </p>
            </div>
            <div className="text-right text-sm font-semibold text-goldDark">
              {printSubtitle(view, month)}
            </div>
          </div>
        </div>

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          {data.status === "error" && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-terracotta/30 bg-terraSoft px-4 py-3 text-sm text-terracotta no-print"
            >
              <span>โหลดข้อมูลจากฐานข้อมูลไม่สำเร็จ</span>
              <button type="button" onClick={store.retry} className="font-medium underline">
                ลองใหม่
              </button>
            </div>
          )}
          <Tabs.Content value="month" className="space-y-5">
            <MonthToolbar
              month={month}
              onMonthChange={changeMonth}
              search={search}
              onSearchChange={setSearch}
              activeCategories={activeCategories}
              onToggleCategory={toggleCategory}
              onSelectAllCategories={() => setActiveCategories(new Set(CATEGORY_KEYS))}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <MonthGrid
                month={month}
                selectedDate={selectedDate}
                eventsByDate={eventsByDate}
                onSelectDay={setSelectedDate}
                onEditEvent={(ev: CalendarEvent) => setDraft(ev)}
              />
              <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
                <DayAgenda
                  date={selectedDate}
                  events={eventsByDate.get(selectedDate) ?? []}
                  onAdd={openNewEvent}
                  onEditEvent={(ev: CalendarEvent) => setDraft(ev)}
                />
                <MonthStats events={monthEvents} />
                <MonthChecklist
                  checks={store.getMonthChecks(data.checklists, month)}
                  onToggle={(index) => attempt(() => store.toggleChecklistItem(month, index))}
                />
              </aside>
            </div>
          </Tabs.Content>

          <Tabs.Content value="year" className="space-y-5">
            <YearView events={data.events} onOpenDate={openDate} />
          </Tabs.Content>

          <Tabs.Content value="roadmap" className="space-y-6">
            <RoadmapView data={data} onOpenDate={openDate} />
          </Tabs.Content>
        </main>

        <footer className="border-t border-sand bg-white/70 py-4 mt-8 no-print">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-taupe">
            <div className="flex items-center gap-2">
              <span className="font-editorial font-bold text-espresso text-sm">
                W STUDIO WEDDING
              </span>
              <span>·</span>
              <span>ข้อมูลทั้งหมดถูกบันทึกอัตโนมัติในฐานข้อมูล</span>
            </div>
            <div>Manager Work Calendar 2027 (พ.ศ. 2570)</div>
          </div>
        </footer>
      </Tabs.Root>

      <EventDialog
        draft={draft}
        onClose={() => setDraft(null)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
      <DataDialog
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        onExport={handleExport}
        onImport={async (file) => void importJson(await file.text())}
        onReset={handleReset}
      />
      <ConfirmDialog request={confirm ?? legacyRequest} onClose={() => setConfirm(null)} />

      {toasts.map((toast) => (
        <Toast.Root
          key={toast.id}
          onOpenChange={(open) => {
            // Let the exit animation finish before dropping the toast.
            if (!open) {
              setTimeout(() => setToasts((list) => list.filter((t) => t.id !== toast.id)), 260);
            }
          }}
          className="toast pointer-events-auto bg-espresso text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg border border-champagne/40 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-champagne shrink-0" />
          <Toast.Description asChild>
            <span>{toast.message}</span>
          </Toast.Description>
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed bottom-5 right-5 z-[70] space-y-2 pointer-events-none no-print" />
    </Toast.Provider>
  );
}
