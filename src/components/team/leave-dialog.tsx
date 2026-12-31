import { useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import { YEAR } from "@/data/calendar";
import { LEAVE_TYPES, type Leave, type Staff } from "@/data/team";
import type { Draft } from "@/lib/team-store";
import { FORM_FIELD_TALL, FORM_LABEL } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

interface LeaveFormProps {
  staff: Staff[];
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (leave: Draft<Leave>) => Promise<void>;
  onDelete: (id: string) => void;
}

interface LeaveDialogProps extends LeaveFormProps {
  /** The day off being added or edited; null keeps the dialog closed. */
  draft: Draft<Leave> | null;
  onClose: () => void;
}

export function LeaveDialog({ draft, onClose, ...form }: LeaveDialogProps) {
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? "แก้ไขวันลา / วันหยุด" : "บันทึกวันลา / วันหยุดประจำสัปดาห์"}
      description="ช่วยป้องกันการจ่ายงานชนวันหยุดของทีมงาน"
    >
      {draft && <LeaveForm draft={draft} {...form} />}
    </Modal>
  );
}

function LeaveForm({
  draft,
  staff,
  onSave,
  onDelete,
}: LeaveFormProps & { draft: Draft<Leave> }) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !value("staffId") || !value("date")) return;
    setSaving(true);
    await onSave({
      id: draft.id,
      staffId: value("staffId"),
      date: value("date"),
      leaveType: value("leaveType") as Leave["leaveType"],
      note: value("note"),
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-[34px] space-y-3.5 overflow-y-auto">
      <div>
        <label htmlFor="leave-staff" className={FORM_LABEL}>
          ชื่อทีมงาน <span className="text-terracotta">*</span>
        </label>
        <Select
          id="leave-staff"
          name="staffId"
          defaultValue={draft.staffId}
          options={staff.map((person) => ({
            value: person.id,
            label: `${person.nickname} — ${person.role}`,
          }))}
          className="w-full h-[45px] px-3.5 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="leave-date" className={FORM_LABEL}>
            วันที่ลา/หยุด <span className="text-terracotta">*</span>
          </label>
          <input
            id="leave-date"
            name="date"
            type="date"
            min={`${YEAR}-01-01`}
            max={`${YEAR}-12-31`}
            required
            defaultValue={draft.date}
            className="w-full px-3 py-2.5 rounded-xl border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-champagne/40"
          />
        </div>
        <div>
          <label htmlFor="leave-type" className={FORM_LABEL}>
            ประเภท
          </label>
          <Select
            id="leave-type"
            name="leaveType"
            defaultValue={draft.leaveType}
            options={[...LEAVE_TYPES]}
            className="w-full h-[45px] px-3 text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor="leave-note" className={FORM_LABEL}>
          หมายเหตุ
        </label>
        <input
          id="leave-note"
          name="note"
          type="text"
          defaultValue={draft.note}
          placeholder="เช่น ลาไปต่างจังหวัด, หยุดชดเชยงานแต่งเสาร์-อาทิตย์"
          className={FORM_FIELD_TALL}
        />
      </div>
      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => draft.id && onDelete(draft.id)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terraSoft"
          >
            ลบวันลานี้
          </button>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <Dialog.Close className="px-4 py-2 rounded-xl border border-sand text-xs font-medium text-taupe hover:bg-cream">
            ยกเลิก
          </Dialog.Close>
          <button
            type="submit"
            disabled={saving}
            className="disabled:opacity-60 px-5 py-2 rounded-xl bg-espresso text-white text-xs font-medium hover:bg-espresso/90"
          >
            บันทึกวันลา
          </button>
        </div>
      </div>
    </form>
  );
}
