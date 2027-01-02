"use client";

import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import type { CalendarEvent } from "@/data/calendar";
import { getPlan, monthPlanId, type Plan } from "@/data/plans";
import { toCalendarJobs } from "@/lib/calendar-jobs";
import * as store from "@/lib/calendar-store";
import { categoryLookup, getCategories, isBuiltInCategory } from "@/lib/categories";
import { monthPrefix, parseDate, toDateStr } from "@/lib/dates";
import * as teamStore from "@/lib/team-store";
import { PrintDialog } from "@/components/print/print-dialog";
import { NameDialog, type NameDraft } from "@/components/studio/name-dialog";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useAttempt } from "@/components/ui/use-attempt";
import { DataDialog } from "./data-dialog";
import { EventDialog, type EventChange } from "./event-dialog";
import { Header, type View } from "./header";
import { MonthGrid } from "./month-grid";
import { MonthToolbar } from "./month-toolbar";
import { PlanDialog, type PlanDraft } from "./plan-dialog";
import { CalendarSheet, PRINT_OPTIONS } from "./print-sheet";
import { RoadmapView } from "./roadmap-view";
import { DayAgenda, MonthChecklist, MonthStats } from "./side-panel";
import { YearView } from "./year-view";

const CATEGORY_TEXT = {
  noun: "หมวดหมู่งาน",
  description: "ใช้จัดกลุ่มและกรองตารางงานในปฏิทิน",
  placeholder: "เช่น บัญชี & การเงิน, ซ่อมบำรุงสตูดิโอ",
};

export function CalendarApp() {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const team = useSyncExternalStore(
    teamStore.subscribe,
    teamStore.getSnapshot,
    teamStore.getServerSnapshot,
  );
  const viewParam = useSearchParams().get("view");
  const view: View = viewParam === "year" || viewParam === "roadmap" ? viewParam : "month";
  const showToast = useToast();
  const attempt = useAttempt();
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 1));
  const [search, setSearch] = useState("");
  // The hidden ones, so that a category added later shows up by itself.
  const [hiddenCategories, setHiddenCategories] = useState<ReadonlySet<string>>(new Set());
  const [draft, setDraft] = useState<store.EventDraft | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<NameDraft | null>(null);
  const [planDraft, setPlanDraft] = useState<PlanDraft | null>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const { month } = parseDate(selectedDate);
  const categories = getCategories(data.categories);
  const categoryOf = categoryLookup(categories);
  const query = search.trim().toLowerCase();
  const monthEvents = data.events.filter(
    (ev) =>
      ev.date.startsWith(monthPrefix(month)) &&
      !hiddenCategories.has(ev.category) &&
      `${ev.title} ${ev.note} ${ev.status}`.toLowerCase().includes(query),
  );
  const eventsByDate = Map.groupBy(monthEvents, (ev) => ev.date);
  const jobs = toCalendarJobs(team);
  const monthJobs = jobs.filter(
    (job) =>
      job.date.startsWith(monthPrefix(month)) &&
      !hiddenCategories.has(job.category) &&
      job.title.toLowerCase().includes(query),
  );
  const jobsByDate = Map.groupBy(monthJobs, (job) => job.date);

  function retry() {
    if (data.status === "error") void store.retry();
    if (team.status === "error") void teamStore.retry();
  }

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

  function openNewHoliday() {
    setDraft({
      title: "",
      date: selectedDate,
      time: "ทั้งวัน",
      category: "holiday",
      status: "ยืนยันแล้ว",
      note: "",
    });
  }

  function openDate(date: string) {
    setSelectedDate(date);
    window.history.pushState(null, "", "/");
  }

  function changeMonth(next: number) {
    if (next !== month) setSelectedDate(toDateStr(next, 1));
  }

  function toggleCategory(id: string) {
    const next = new Set(hiddenCategories);
    if (!next.delete(id)) next.add(id);
    if (categories.every((category) => next.has(category.id))) {
      showToast("ต้องเลือกอย่างน้อย 1 หมวดหมู่");
    } else setHiddenCategories(next);
  }

  async function handleSave({ event, repeat, scope }: EventChange) {
    let message = event.id
      ? "อัปเดตตารางงานเรียบร้อยแล้ว"
      : "เพิ่มตารางงานลงปฏิทินเรียบร้อยแล้ว";
    const saved = await attempt(async () => {
      if (repeat) {
        const count = await store.saveRepeatingEvent(event, repeat.every, repeat.until);
        message = `ลงงานประจำในปฏิทินแล้ว ${count} รายการ`;
      } else if (scope !== "one" && draft?.id) {
        await store.saveSeries(draft as CalendarEvent, event, scope);
      } else {
        await store.saveEvent(event);
      }
    });
    if (!saved) return;
    setSelectedDate(event.date);
    setDraft(null);
    showToast(message);
  }

  async function handleSaveCategory({ id, onAdded }: NameDraft, name: string) {
    const taken = categories.some(
      (category) =>
        category.id !== id &&
        [category.label, category.short].some((used) => used.toLowerCase() === name.toLowerCase()),
    );
    if (taken) return showToast(`มีหมวดหมู่ "${name}" อยู่แล้ว`);
    const saved = await attempt(async () => {
      const category = await store.saveCategory({ id, name });
      onAdded?.(category.id);
    });
    if (!saved) return;
    setCategoryDraft(null);
    showToast(id ? "เปลี่ยนชื่อหมวดหมู่เรียบร้อยแล้ว" : `เพิ่มหมวดหมู่ "${name}" เรียบร้อยแล้ว`);
  }

  function handleDeleteCategory({ id, name }: NameDraft) {
    if (!id) return;
    setConfirm({
      title: "ยืนยันการลบหมวดหมู่",
      message: `ต้องการลบหมวดหมู่ "${name}" ใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteCategory(id)))) return;
        setCategoryDraft(null);
        showToast("ลบหมวดหมู่เรียบร้อยแล้ว");
      },
    });
  }

  async function handleSavePlan(id: string, plan: Plan) {
    if (!(await attempt(() => store.savePlan(id, plan)))) return;
    setPlanDraft(null);
    showToast("บันทึกแผนเรียบร้อยแล้ว");
  }

  function handleDelete(event: CalendarEvent, scope: store.SeriesScope) {
    const count = data.events.filter((other) => store.isInScope(other, event, scope)).length;
    setConfirm({
      title: "ยืนยันการลบรายการ",
      message:
        scope === "one"
          ? "คุณต้องการลบตารางงานนี้ออกจากปฏิทิน 2027 ใช่หรือไม่?"
          : `คุณต้องการลบงานประจำ "${event.title}" จำนวน ${count} รายการออกจากปฏิทิน 2027 ใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteEvent(event, scope)))) return;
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
        "ตารางงาน หมวดหมู่ เช็กลิสต์ และแผนบริหารที่คุณแก้ไขไว้จะถูกล้างและแทนที่ด้วยเทมเพลตมาตรฐานของ W Studio Wedding คุณต้องการดำเนินการต่อหรือไม่?",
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
    <>
      <Header
        view={view}
        onAdd={openNewEvent}
        onPrint={() => setPrintOpen(true)}
        onOpenData={() => setDataOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {(data.status === "error" || team.status === "error") && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-terracotta/30 bg-terraSoft px-4 py-3 text-sm text-terracotta"
          >
            <span>โหลดข้อมูลจากฐานข้อมูลไม่สำเร็จ</span>
            <button type="button" onClick={retry} className="font-medium underline">
              ลองใหม่
            </button>
          </div>
        )}
        {view === "month" && (
          <section className="space-y-5">
            <MonthToolbar
              month={month}
              focus={getPlan(data.plans, monthPlanId(month)).title}
              onMonthChange={changeMonth}
              search={search}
              onSearchChange={setSearch}
              categories={categories}
              hiddenCategories={hiddenCategories}
              onToggleCategory={toggleCategory}
              onSelectAllCategories={() => setHiddenCategories(new Set())}
            />
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <MonthGrid
                month={month}
                categoryOf={categoryOf}
                selectedDate={selectedDate}
                eventsByDate={eventsByDate}
                jobsByDate={jobsByDate}
                onSelectDay={setSelectedDate}
                onEditEvent={(ev: CalendarEvent) => setDraft(ev)}
              />
              <aside className="xl:col-span-4 2xl:col-span-3 space-y-5">
                <DayAgenda
                  date={selectedDate}
                  categoryOf={categoryOf}
                  events={eventsByDate.get(selectedDate) ?? []}
                  jobs={jobsByDate.get(selectedDate) ?? []}
                  onAdd={openNewEvent}
                  onEditEvent={(ev: CalendarEvent) => setDraft(ev)}
                />
                <MonthStats items={[...monthJobs, ...monthEvents]} categories={categories} />
                <MonthChecklist
                  checks={store.getMonthChecks(data.checklists, month)}
                  onToggle={(index) => attempt(() => store.toggleChecklistItem(month, index))}
                />
              </aside>
            </div>
          </section>
        )}

        {view === "year" && (
          <section className="space-y-5">
            <YearView
              items={[...jobs, ...data.events]}
              categories={categories}
              plans={data.plans}
              onOpenDate={openDate}
            />
          </section>
        )}

        {view === "roadmap" && data.status === "ready" && (
          <section className="space-y-6">
            <RoadmapView
              data={data}
              onOpenDate={openDate}
              onEditPlan={setPlanDraft}
              onEditEvent={(ev: CalendarEvent) => setDraft(ev)}
              onAddHoliday={openNewHoliday}
            />
          </section>
        )}
      </main>

      <footer className="border-t border-sand bg-white/70 py-4 mt-8 max-lg:hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-taupe">
          <div className="flex items-center gap-2">
            <span className="font-editorial font-bold text-espresso text-sm">W STUDIO WEDDING</span>
            <span>·</span>
            <span>ข้อมูลทั้งหมดถูกบันทึกอัตโนมัติในฐานข้อมูล</span>
          </div>
          <div>Manager Work Calendar 2027 (พ.ศ. 2570)</div>
        </div>
      </footer>

      <EventDialog
        draft={draft}
        events={data.events}
        categories={categories}
        onClose={() => setDraft(null)}
        onSave={handleSave}
        onDelete={handleDelete}
        onAddCategory={(onAdded) => setCategoryDraft({ name: "", onAdded })}
        onEditCategory={({ id, label }) => setCategoryDraft({ id, name: label })}
      />
      <NameDialog
        draft={categoryDraft}
        text={CATEGORY_TEXT}
        canDelete={!isBuiltInCategory(categoryDraft?.id ?? "")}
        onClose={() => setCategoryDraft(null)}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />
      <PlanDialog
        draft={planDraft}
        onClose={() => setPlanDraft(null)}
        onSave={handleSavePlan}
      />
      <DataDialog
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        onExport={handleExport}
        onImport={async (file) => void importJson(await file.text())}
        onReset={handleReset}
      />
      <PrintDialog
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        ready={data.status === "ready" && team.status === "ready"}
        options={PRINT_OPTIONS}
        current={view === "month" ? String(month) : view}
      >
        {(option) => <CalendarSheet data={data} jobs={jobs} option={option} />}
      </PrintDialog>
      <ConfirmDialog request={confirm ?? legacyRequest} onClose={() => setConfirm(null)} />
    </>
  );
}
