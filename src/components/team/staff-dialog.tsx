import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { STAFF_TYPES, type Department, type Staff } from "@/data/team";
import type { Draft } from "@/lib/team-store";
import { FORM_FIELD_TALL, FORM_LABEL } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { LABEL_ACTION } from "@/components/studio/name-dialog";

const SELECT = "w-full h-[45px] px-3 text-sm";

interface StaffFormProps {
  departments: Department[];
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (staff: Draft<Staff>) => Promise<void>;
  onDelete: (id: string) => void;
  /** `onAdded` gets the id of the new department. */
  onAddDepartment: (onAdded: (id: string) => void) => void;
}

interface StaffDialogProps extends StaffFormProps {
  /** The person being added or edited; null keeps the dialog closed. */
  draft: Draft<Staff> | null;
  onClose: () => void;
}

export function StaffDialog({ draft, onClose, ...form }: StaffDialogProps) {
  const nicknameRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? "แก้ไขข้อมูลทีมงาน" : "เพิ่มสมาชิกทีมงาน / ฟรีแลนซ์"}
      description="พนักงานประจำหรือฟรีแลนซ์พาร์ทเนอร์ของ W Studio"
      initialFocus={nicknameRef}
    >
      {draft && <StaffForm draft={draft} nicknameRef={nicknameRef} {...form} />}
    </Modal>
  );
}

function StaffForm({
  draft,
  nicknameRef,
  departments,
  onSave,
  onDelete,
  onAddDepartment,
}: StaffFormProps & { draft: Draft<Staff>; nicknameRef: RefObject<HTMLInputElement | null> }) {
  const [dept, setDept] = useState(draft.dept);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !value("nickname") || !value("role")) return;
    setSaving(true);
    await onSave({
      id: draft.id,
      nickname: value("nickname"),
      role: value("role"),
      dept: dept,
      type: value("type") as Staff["type"],
      phone: value("phone"),
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-[34px] space-y-3.5 overflow-y-auto">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="staff-nickname" className={FORM_LABEL}>
            ชื่อเล่น / ชื่อย่อ <span className="text-terracotta">*</span>
          </label>
          <input
            ref={nicknameRef}
            id="staff-nickname"
            name="nickname"
            type="text"
            required
            defaultValue={draft.nickname}
            placeholder="เช่น พี่บอส"
            className={FORM_FIELD_TALL}
          />
        </div>
        <div>
          <label htmlFor="staff-type" className={FORM_LABEL}>
            ประเภทสัญญา
          </label>
          <Select
            id="staff-type"
            name="type"
            defaultValue={draft.type}
            options={[...STAFF_TYPES]}
            className={SELECT}
          />
        </div>
      </div>
      <div>
        <label htmlFor="staff-role" className={FORM_LABEL}>
          ตำแหน่งงาน <span className="text-terracotta">*</span>
        </label>
        <input
          id="staff-role"
          name="role"
          type="text"
          required
          defaultValue={draft.role}
          placeholder="เช่น Lead Photographer, Senior MUA"
          className={FORM_FIELD_TALL}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="staff-dept" className={FORM_LABEL}>
              แผนก
            </label>
            <button
              type="button"
              onClick={() => onAddDepartment(setDept)}
              className={`mb-1 ${LABEL_ACTION}`}
            >
              + เพิ่มแผนก
            </button>
          </div>
          <Select
            id="staff-dept"
            value={dept}
            onValueChange={setDept}
            options={departments.map(({ id, label }) => ({ value: id, label }))}
            className={SELECT}
          />
        </div>
        <div>
          <label htmlFor="staff-phone" className={FORM_LABEL}>
            เบอร์ติดต่อ
          </label>
          <input
            id="staff-phone"
            name="phone"
            type="text"
            defaultValue={draft.phone}
            placeholder="08x-xxx-xxxx"
            className={FORM_FIELD_TALL}
          />
        </div>
      </div>
      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => draft.id && onDelete(draft.id)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terraSoft"
          >
            ลบรายชื่อนี้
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
            บันทึกทีมงาน
          </button>
        </div>
      </div>
    </form>
  );
}
