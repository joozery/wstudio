import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { YEAR } from "@/data/calendar";
import {
  JOB_STATUSES,
  type CustomLabel,
  type Job,
  type Staff,
  type TeamData,
} from "@/data/team";
import { departmentLookup, getJobTypes } from "@/lib/team";
import type { Draft } from "@/lib/team-store";
import { CouplePicker } from "@/components/sales/couple-picker";
import { FORM_FIELD, FORM_FIELD_TALL, FORM_LABEL } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { LABEL_ACTION } from "@/components/studio/name-dialog";

const SELECT = "w-full h-[45px] px-3.5 text-sm";

interface JobFormProps {
  data: TeamData;
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (job: Draft<Job>) => Promise<void>;
  onDelete: (id: string) => void;
  /** `onAdded` gets the id of the new job type. */
  onAddJobType: (onAdded: (id: string) => void) => void;
  onEditJobType: (jobType: CustomLabel) => void;
}

interface JobDialogProps extends JobFormProps {
  /** The job being added or edited; null keeps the dialog closed. */
  draft: Draft<Job> | null;
  onClose: () => void;
}

export function JobDialog({ draft, onClose, ...form }: JobDialogProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? "แก้ไขคิวงาน & ทีมที่รับผิดชอบ" : "จองคิวงาน & มอบหมายทีมงาน"}
      description="ระบบตรวจสอบสถานะว่าง/คิวชนของทีมงานทุกคนแบบเรียลไทม์"
      size="2xl"
      initialFocus={titleRef}
    >
      {draft && <JobForm draft={draft} titleRef={titleRef} {...form} />}
    </Modal>
  );
}

function JobForm({
  draft,
  titleRef,
  data,
  onSave,
  onDelete,
  onAddJobType,
  onEditJobType,
}: JobFormProps & { draft: Draft<Job>; titleRef: RefObject<HTMLInputElement | null> }) {
  const showToast = useToast();
  const [title, setTitle] = useState(draft.title);
  const [date, setDate] = useState(draft.date);
  const [jobType, setJobType] = useState(draft.jobType);
  const [staffIds, setStaffIds] = useState(draft.staffIds);
  const [saving, setSaving] = useState(false);
  const jobTypes = getJobTypes(data);
  // The chosen type may have been deleted from the dialog on top of this one.
  const selectedType = jobTypes.some(({ id }) => id === jobType) ? jobType : jobTypes[0].id;
  const customType = data.jobTypes.find(({ id }) => id === selectedType);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !title.trim() || !date) return;
    if (staffIds.length === 0) {
      showToast("กรุณาเลือกทีมงานที่รับผิดชอบอย่างน้อย 1 คน");
      return;
    }
    setSaving(true);
    await onSave({
      id: draft.id,
      title: title.trim(),
      date,
      time: value("time"),
      jobType: selectedType,
      status: value("status") as Job["status"],
      location: value("location"),
      note: value("note"),
      staffIds,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-9 space-y-4 overflow-y-auto flex-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="job-title" className={FORM_LABEL}>
              ชื่องาน / คู่บ่าวสาว <span className="text-terracotta">*</span>
            </label>
            <CouplePicker onPick={(deal) => setTitle(deal.couple)} />
          </div>
          <input
            ref={titleRef}
            id="job-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น งานแต่งคุณณิชา-คุณภีม หรือ พรีเวดดิ้ง คุณแพรว-คุณนนท์"
            className={`${FORM_FIELD_TALL} focus:border-champagne`}
          />
        </div>
        <div>
          <label htmlFor="job-date" className={FORM_LABEL}>
            วันที่ปฏิบัติงาน (ปี 2027) <span className="text-terracotta">*</span>
          </label>
          <input
            id="job-date"
            type="date"
            min={`${YEAR}-01-01`}
            max={`${YEAR}-12-31`}
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${FORM_FIELD_TALL} focus:border-champagne`}
          />
        </div>
        <div>
          <label htmlFor="job-time" className={FORM_LABEL}>
            ช่วงเวลา
          </label>
          <input
            id="job-time"
            name="time"
            type="text"
            defaultValue={draft.time}
            placeholder="เช่น 06:00 - 14:00 หรือ เต็มวัน"
            className={`${FORM_FIELD_TALL} focus:border-champagne`}
          />
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="job-type" className={FORM_LABEL}>
              ประเภทงาน
            </label>
            <span className="flex items-center gap-3 mb-1">
              {customType && (
                <button
                  type="button"
                  onClick={() => onEditJobType(customType)}
                  className={LABEL_ACTION}
                >
                  แก้ไขประเภทนี้
                </button>
              )}
              <button
                type="button"
                onClick={() => onAddJobType(setJobType)}
                className={LABEL_ACTION}
              >
                + เพิ่มประเภท
              </button>
            </span>
          </div>
          <Select
            id="job-type"
            value={selectedType}
            onValueChange={setJobType}
            options={jobTypes.map(({ id, option }) => ({ value: id, label: option }))}
            className={SELECT}
          />
        </div>
        <div>
          <label htmlFor="job-status" className={FORM_LABEL}>
            สถานะคิวงาน
          </label>
          <Select
            id="job-status"
            name="status"
            defaultValue={draft.status}
            options={[...JOB_STATUSES]}
            className={SELECT}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="job-location" className={FORM_LABEL}>
            สถานที่ / ห้องสตูดิโอ / โรงแรม
          </label>
          <input
            id="job-location"
            name="location"
            type="text"
            defaultValue={draft.location}
            placeholder="เช่น W Studio ห้อง A, โรงแรม Capella Bangkok, เขาใหญ่..."
            className={FORM_FIELD_TALL}
          />
        </div>
      </div>

      <StaffPicker
        data={data}
        date={date}
        jobId={draft.id}
        selected={staffIds}
        onChange={setStaffIds}
      />

      <div>
        <label htmlFor="job-note" className={FORM_LABEL}>
          บรีฟเพิ่มเติม / อุปกรณ์พิเศษ / ชุดที่ต้องเตรียม
        </label>
        <textarea
          id="job-note"
          name="note"
          rows={2}
          defaultValue={draft.note}
          placeholder="ระบุรายละเอียดชุดเจ้าสาว พร็อพ รถตู้ หรือเงื่อนไขพิเศษของลูกค้า..."
          className={`${FORM_FIELD} resize-none`}
        />
      </div>

      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => draft.id && onDelete(draft.id)}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
          >
            ลบคิวงานนี้
          </button>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <Dialog.Close className="px-4 py-2 rounded-xl border border-sand text-xs sm:text-sm font-medium text-taupe hover:bg-cream">
            ยกเลิก
          </Dialog.Close>
          <button
            type="submit"
            disabled={saving}
            className="disabled:opacity-60 px-5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-medium shadow-sm"
          >
            บันทึกคิวงาน
          </button>
        </div>
      </div>
    </form>
  );
}

interface StaffPickerProps {
  data: TeamData;
  date: string;
  /** The job being edited, which does not count as a clash with itself. */
  jobId: string | undefined;
  selected: string[];
  onChange: (staffIds: string[]) => void;
}

function StaffPicker({ data, date, jobId, selected, onChange }: StaffPickerProps) {
  const departmentOf = departmentLookup(data);
  const otherJobs = data.jobs.filter((job) => job.date === date && job.id !== jobId);
  const people = data.staff.map((person) => ({
    person,
    busyJob: otherJobs.find((job) => job.staffIds.includes(person.id)),
    leave: data.leaves.find((leave) => leave.date === date && leave.staffId === person.id),
  }));
  const warnings = people
    .filter(({ person }) => selected.includes(person.id))
    .flatMap(({ person, busyJob, leave }) => {
      if (busyJob) return `${person.nickname} ติดคิวงาน "${busyJob.title}" ในวันนี้แล้ว`;
      if (leave) return `${person.nickname} ลง${leave.leaveType}ไว้ในวันนี้`;
      return [];
    });

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  return (
    <div className="pt-2 border-t border-cream">
      <div className="flex items-center justify-between mb-2">
        <span id="job-staff-label" className="text-xs font-semibold text-espresso">
          เลือกทีมงานที่รับผิดชอบงานนี้ <span className="text-terracotta">*</span>
        </span>
        <span className="text-xs font-medium text-goldDark">
          {`เลือกแล้ว ${selected.length} คน`}
        </span>
      </div>
      {warnings.length > 0 && (
        <div className="mb-2.5 px-3 py-2 rounded-xl bg-terraSoft border border-terracotta/30 text-xs text-terracotta">
          <strong>คำเตือนคิวชน:</strong>
          {` ${warnings.join(" · ")} (คุณยังสามารถบันทึกได้หากต้องการจัดสรรภายหลัง)`}
        </div>
      )}
      <div
        role="group"
        aria-labelledby="job-staff-label"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1"
      >
        {people.map(({ person, busyJob, leave }) => (
          <StaffOption
            key={person.id}
            person={person}
            color={departmentOf(person.dept).color}
            busyWith={busyJob?.title}
            leaveType={leave?.leaveType}
            checked={selected.includes(person.id)}
            onToggle={() => toggle(person.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface StaffOptionProps {
  person: Staff;
  /** Color of the department. */
  color: string;
  busyWith: string | undefined;
  leaveType: string | undefined;
  checked: boolean;
  onToggle: () => void;
}

function StaffOption({
  person,
  color,
  busyWith,
  leaveType,
  checked,
  onToggle,
}: StaffOptionProps) {
  let status = <span className="text-[10px] font-medium text-sage">ว่าง</span>;
  if (busyWith) {
    status = (
      <span
        title={busyWith}
        className="text-[10px] font-semibold text-terracotta truncate max-w-[115px]"
      >
        {`ติดคิว: ${busyWith}`}
      </span>
    );
  } else if (leaveType) {
    status = <span className="text-[10px] font-semibold text-amberTone">{leaveType}</span>;
  }

  let border = "border-sand bg-white hover:bg-ivory";
  if (checked) {
    border =
      busyWith || leaveType ? "border-terracotta bg-terraSoft/60" : "border-espresso bg-cream/60";
  }

  return (
    <label
      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition-all select-none ${border}`}
    >
      <span className="flex items-center gap-2 min-w-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="w-4 h-4 rounded accent-espresso shrink-0"
        />
        <span className="block min-w-0">
          <span className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${color}`} />
            <span className="text-xs font-semibold text-espresso truncate">{person.nickname}</span>
          </span>
          <span className="block text-[10px] text-taupe truncate">{person.role}</span>
        </span>
      </span>
      <span className="block shrink-0 text-right">{status}</span>
    </label>
  );
}
