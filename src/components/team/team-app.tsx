"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Job, Leave, Staff } from "@/data/team";
import { parseDate, toDateStr } from "@/lib/dates";
import { getConflicts, getDepartments } from "@/lib/team";
import * as store from "@/lib/team-store";
import { PrintDialog } from "@/components/print/print-dialog";
import { ActionRow, ImportRow, ResetRow } from "@/components/studio/data-rows";
import { StudioPage } from "@/components/studio/page";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useAttempt } from "@/components/ui/use-attempt";
import { JobDialog } from "./job-dialog";
import { LABEL_TEXT, LabelDialog, type LabelDraft } from "./label-dialog";
import { LeaveDialog } from "./leave-dialog";
import { MatrixView } from "./matrix-view";
import { MonthView } from "./month-view";
import { PRINT_OPTIONS, TeamSheet } from "./print-sheet";
import { RosterView } from "./roster-view";
import { StaffDialog } from "./staff-dialog";
import { TeamToolbar, type Period } from "./team-toolbar";

const TABS = [
  { view: "matrix", href: "/team", label: "ตารางคิวรายทีม", short: "ตารางทีม" },
  { view: "month", href: "/team?view=month", label: "ปฏิทินรายเดือน", short: "รายเดือน" },
  { view: "roster", href: "/team?view=roster", label: "ทีมงาน & โหลดงาน", short: "ทีมงาน" },
];

export function TeamApp() {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const viewParam = useSearchParams().get("view");
  const view = TABS.find((tab) => tab.view === viewParam)?.view ?? "matrix";
  const showToast = useToast();
  const attempt = useAttempt();
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 9));
  const [period, setPeriod] = useState<Period>("first");
  const [search, setSearch] = useState("");
  // The hidden ones, so that a department added later shows up by itself.
  const [hiddenDepartments, setHiddenDepartments] = useState<ReadonlySet<string>>(new Set());
  const [jobDraft, setJobDraft] = useState<store.Draft<Job> | null>(null);
  const [leaveDraft, setLeaveDraft] = useState<store.Draft<Leave> | null>(null);
  const [staffDraft, setStaffDraft] = useState<store.Draft<Staff> | null>(null);
  const [labelDraft, setLabelDraft] = useState<LabelDraft | null>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const { month } = parseDate(selectedDate);
  const query = search.trim().toLowerCase();
  const conflicts = getConflicts(data);
  const allDepartments = getDepartments(data);
  const departments = new Set(
    allDepartments.map(({ id }) => id).filter((id) => !hiddenDepartments.has(id)),
  );

  const showDepartments = (shown: ReadonlySet<string>) =>
    setHiddenDepartments(
      new Set(allDepartments.map(({ id }) => id).filter((id) => !shown.has(id))),
    );

  function changeMonth(next: number) {
    if (next !== month) setSelectedDate(toDateStr(next, 1));
  }

  function openMonthView(date: string) {
    setSelectedDate(date);
    window.history.pushState(null, "", "/team?view=month");
  }

  function openNewJob(date: string = selectedDate, staffIds: string[] = []) {
    setJobDraft({
      title: "",
      date,
      time: "08:00 - 17:00",
      jobType: "prewedding",
      status: "คอนเฟิร์มแล้ว",
      location: "",
      note: "",
      staffIds,
    });
  }

  function openNewLeave() {
    if (data.staff.length === 0) return showToast("ยังไม่มีรายชื่อทีมงาน");
    setLeaveDraft({
      staffId: data.staff[0].id,
      date: selectedDate,
      leaveType: "หยุดประจำสัปดาห์",
      note: "",
    });
  }

  function openNewStaff() {
    setStaffDraft({ nickname: "", role: "", dept: "photo", type: "ประจำ", phone: "" });
  }

  /** Moves the page to the date that was just saved. */
  function showDate(date: string) {
    setSelectedDate(date);
    if (period !== "full") setPeriod(parseDate(date).day <= 15 ? "first" : "second");
  }

  async function handleSaveJob(job: store.Draft<Job>) {
    if (!(await attempt(() => store.saveJob(job)))) return;
    showDate(job.date);
    setJobDraft(null);
    showToast(job.id ? "อัปเดตคิวงานและทีมงานเรียบร้อยแล้ว" : "จองคิวงานทีมเรียบร้อยแล้ว");
  }

  function handleDeleteJob(id: string) {
    setConfirm({
      title: "ยืนยันการลบคิวงาน",
      message: "ต้องการลบคิวงานนี้ออกจากตารางของทีมงานทุกคนใช่หรือไม่?",
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteJob(id)))) return;
        setJobDraft(null);
        showToast("ลบคิวงานเรียบร้อยแล้ว");
      },
    });
  }

  async function handleSaveLeave(leave: store.Draft<Leave>) {
    if (!(await attempt(() => store.saveLeave(leave)))) return;
    showDate(leave.date);
    setLeaveDraft(null);
    showToast(leave.id ? "อัปเดตข้อมูลวันลาเรียบร้อยแล้ว" : "บันทึกวันลาของทีมงานเรียบร้อยแล้ว");
  }

  function handleDeleteLeave(id: string) {
    setConfirm({
      title: "ยืนยันการลบวันลา",
      message: "ต้องการลบรายการวันลา/วันหยุดนี้ใช่หรือไม่?",
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteLeave(id)))) return;
        setLeaveDraft(null);
        showToast("ลบรายการวันลาแล้ว");
      },
    });
  }

  async function handleSaveStaff(staff: store.Draft<Staff>) {
    if (!(await attempt(() => store.saveStaff(staff)))) return;
    setStaffDraft(null);
    showToast(
      staff.id ? "อัปเดตข้อมูลทีมงานแล้ว" : `เพิ่ม ${staff.nickname} เข้าสู่รายชื่อทีมงานแล้ว`,
    );
  }

  function handleDeleteStaff(id: string) {
    setConfirm({
      title: "ยืนยันการลบรายชื่อทีมงาน",
      message:
        "การลบทีมงานจะถอดรายชื่อนี้ออกจากคิวงานและวันลาที่เกี่ยวข้องทั้งหมด คุณต้องการยืนยันหรือไม่?",
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteStaff(id)))) return;
        setStaffDraft(null);
        showToast("ลบรายชื่อทีมงานเรียบร้อยแล้ว");
      },
    });
  }

  async function handleSaveLabel({ kind, id, onAdded }: LabelDraft, name: string) {
    const { noun, existing } = LABEL_TEXT[kind];
    const taken = existing(data).some(
      (label) => label.id !== id && label.label.toLowerCase() === name.toLowerCase(),
    );
    if (taken) return showToast(`มี${noun} "${name}" อยู่แล้ว`);
    const saved = await attempt(async () => {
      const label = await store.saveLabel(kind, { id, name });
      onAdded?.(label.id);
    });
    if (!saved) return;
    setLabelDraft(null);
    showToast(id ? `เปลี่ยนชื่อ${noun}เรียบร้อยแล้ว` : `เพิ่ม${noun} "${name}" เรียบร้อยแล้ว`);
  }

  function handleDeleteLabel({ kind, id, name }: LabelDraft) {
    if (!id) return;
    const { noun } = LABEL_TEXT[kind];
    setConfirm({
      title: `ยืนยันการลบ${noun}`,
      message: `ต้องการลบ${noun} "${name}" ใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteLabel(kind, id)))) return;
        setLabelDraft(null);
        showToast(`ลบ${noun}เรียบร้อยแล้ว`);
      },
    });
  }

  function handleExport() {
    store.exportJson();
    setDataOpen(false);
    showToast("ส่งออกไฟล์สำรองคิวทีมงานสำเร็จ");
  }

  const handleImport = (file: File) =>
    attempt(async () => {
      const result = await store.importData(await file.text());
      setDataOpen(false);
      const note = result.skipped ? ` ข้าม ${result.skipped} รายการที่ข้อมูลไม่ครบ` : "";
      showToast(
        `นำเข้าข้อมูลสำเร็จ (${result.staff.length} ทีมงาน, ${result.jobs.length} คิวงาน)${note}`,
      );
    });

  function handleReset() {
    setDataOpen(false);
    setConfirm({
      title: "รีเซ็ตเป็นข้อมูลตัวอย่างเริ่มต้น 2027",
      message:
        "ข้อมูลทีมงาน คิวงาน วันลา รวมถึงแผนกและประเภทงานที่คุณเพิ่มหรือแก้ไขไว้จะถูกล้างและแทนที่ด้วยข้อมูลเริ่มต้น คุณต้องการดำเนินการต่อหรือไม่?",
      onConfirm: async () => {
        if (await attempt(store.resetData)) {
          showToast("รีเซ็ตข้อมูลกลับเป็นเทมเพลตเริ่มต้นแล้ว");
        }
      },
    });
  }

  return (
    <>
      <StudioPage
        title="คิวทีมงาน"
        badge="TEAM QUEUE · 2027 (พ.ศ. 2570)"
        alert={
          conflicts.length > 0 && (
            <Link
              href="/team?view=roster"
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-terraSoft text-terracotta border border-terracotta/30 animate-pulse"
            >
              {`พบคิวชน ${conflicts.length} จุด!`}
            </Link>
          )
        }
        description="ระบบปฏิทินบริหารคิวงานทีมช่างภาพ วิดีโอ ช่างแต่งหน้า สไตลิสต์ และฝ่ายประสานงานทั้งหมด"
        tabs={TABS.map((tab) => ({ ...tab, active: tab.view === view }))}
        addLabel="จองคิวงานทีม"
        onAdd={() => openNewJob()}
        action={{
          icon: <Icon name="calendar" className="w-4 h-4 text-taupe" />,
          label: "ลงวันลา/วันหยุด",
          onClick: openNewLeave,
        }}
        printTooltip="พิมพ์ / บันทึก PDF"
        dataTooltip="สำรอง/นำเข้าข้อมูล"
        onOpenData={() => setDataOpen(true)}
        onPrint={() => setPrintOpen(true)}
        footer={{
          formats: "Export/Import .JSON",
          label: "Team Queue & Resource Calendar 2027 (พ.ศ. 2570)",
        }}
        status={data.status}
        onRetry={store.retry}
      >
        <TeamToolbar
          month={month}
          onMonthChange={changeMonth}
          period={view === "matrix" ? period : null}
          onPeriodChange={setPeriod}
          search={search}
          onSearchChange={setSearch}
          data={data}
          departments={departments}
          onDepartmentsChange={showDepartments}
        />
        <main className="flex-1 max-w-[1520px] w-full mx-auto px-4 @sm:px-6 py-5">
          {view === "matrix" && (
            <MatrixView
              data={data}
              month={month}
              period={period}
              query={query}
              departments={departments}
              onAssign={(date, staffId) => openNewJob(date, [staffId])}
              onEditJob={setJobDraft}
              onEditLeave={setLeaveDraft}
              onOpenDate={openMonthView}
            />
          )}
          {view === "month" && (
            <MonthView
              data={data}
              conflicts={conflicts}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              query={query}
              departments={departments}
              onAddJob={(staffIds) => openNewJob(selectedDate, staffIds)}
              onAddLeave={openNewLeave}
              onEditJob={setJobDraft}
              onEditLeave={setLeaveDraft}
            />
          )}
          {view === "roster" && (
            <RosterView
              data={data}
              conflicts={conflicts}
              month={month}
              query={query}
              departments={departments}
              onOpenDate={openMonthView}
              onAddStaff={openNewStaff}
              onEditStaff={setStaffDraft}
              onAddDepartment={() => setLabelDraft({ kind: "departments", name: "" })}
              onEditDepartment={(label) => setLabelDraft({ kind: "departments", ...label })}
            />
          )}
        </main>
      </StudioPage>

      <JobDialog
        draft={jobDraft}
        data={data}
        onClose={() => setJobDraft(null)}
        onSave={handleSaveJob}
        onDelete={handleDeleteJob}
        onAddJobType={(onAdded) => setLabelDraft({ kind: "jobTypes", name: "", onAdded })}
        onEditJobType={(label) => setLabelDraft({ kind: "jobTypes", ...label })}
      />
      <LeaveDialog
        draft={leaveDraft}
        staff={data.staff}
        onClose={() => setLeaveDraft(null)}
        onSave={handleSaveLeave}
        onDelete={handleDeleteLeave}
      />
      <StaffDialog
        draft={staffDraft}
        departments={allDepartments}
        onClose={() => setStaffDraft(null)}
        onSave={handleSaveStaff}
        onDelete={handleDeleteStaff}
        onAddDepartment={(onAdded) => setLabelDraft({ kind: "departments", name: "", onAdded })}
      />
      <LabelDialog
        draft={labelDraft}
        onClose={() => setLabelDraft(null)}
        onSave={handleSaveLabel}
        onDelete={handleDeleteLabel}
      />
      <Modal
        studio
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        title="จัดการข้อมูลคิวทีมงาน 2027"
        description="สำรองไฟล์ นำเข้าข้อมูล หรือรีเซ็ตเทมเพลตเริ่มต้น"
      >
        <div className="p-5 space-y-3 overflow-y-auto">
          <ActionRow
            title="ส่งออกไฟล์สำรอง (.JSON)"
            description="บันทึกคิวงาน รายชื่อทีมงาน แผนก ประเภทงาน และวันลาทั้งหมดเก็บไว้"
            tag="Export"
            tagClass="text-goldDark bg-cream"
            onClick={handleExport}
          />
          <ImportRow
            title="นำเข้าไฟล์สำรอง (.JSON)"
            description="อัปโหลดไฟล์ที่เคย Export ไว้เพื่อใช้งานต่อ"
            tag="Import"
            tagClass="text-sage bg-sageSoft"
            onFile={handleImport}
          />
          <ResetRow
            description="ล้างการแก้ไขและโหลดโครงสร้างทีมงาน W Studio 2027 ใหม่"
            onClick={handleReset}
          />
        </div>
      </Modal>
      <PrintDialog
        studio
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        ready={data.status === "ready"}
        options={PRINT_OPTIONS}
        current={view === "roster" ? "roster" : String(month)}
      >
        {(option) => <TeamSheet data={data} option={option} />}
      </PrintDialog>
      <ConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        className="studio-palette"
      />
    </>
  );
}
