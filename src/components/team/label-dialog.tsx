import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import type { TeamData } from "@/data/team";
import { getDepartments, getJobTypes } from "@/lib/team";
import type { LabelKind } from "@/lib/team-store";
import { FORM_FIELD_TALL, FORM_LABEL } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";

/** Small text button that opens this dialog. */
export const LABEL_ACTION = "text-[11px] font-medium text-goldDark hover:underline";

interface LabelText {
  noun: string;
  description: string;
  placeholder: string;
  /** All names in use, built-in ones included. */
  existing: (data: TeamData) => { id: string; label: string }[];
}

export const LABEL_TEXT: Record<LabelKind, LabelText> = {
  departments: {
    noun: "แผนก",
    description: "ใช้จัดกลุ่มรายชื่อทีมงานและตารางคิว",
    placeholder: "เช่น ทีมตัดต่อ, ทีมจัดดอกไม้",
    existing: getDepartments,
  },
  jobTypes: {
    noun: "ประเภทงาน",
    description: "ใช้เลือกตอนจองคิวงานทีม",
    placeholder: "เช่น งานหมั้น, ส่งมอบอัลบั้ม",
    existing: getJobTypes,
  },
};

export interface LabelDraft {
  kind: LabelKind;
  /** Missing while adding a new one. */
  id?: string;
  name: string;
  /** Gets the id once a new one is saved. */
  onAdded?: (id: string) => void;
}

interface LabelFormProps {
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (draft: LabelDraft, name: string) => Promise<void>;
  onDelete: (draft: LabelDraft) => void;
}

interface LabelDialogProps extends LabelFormProps {
  /** The department or job type being added or renamed; null keeps the dialog closed. */
  draft: LabelDraft | null;
  onClose: () => void;
}

export function LabelDialog({ draft, onClose, ...form }: LabelDialogProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const text = LABEL_TEXT[draft?.kind ?? "departments"];
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={`${draft?.id ? "แก้ไข" : "เพิ่ม"}${text.noun}`}
      description={text.description}
      initialFocus={nameRef}
    >
      {draft && <LabelForm draft={draft} nameRef={nameRef} {...form} />}
    </Modal>
  );
}

function LabelForm({
  draft,
  nameRef,
  onSave,
  onDelete,
}: LabelFormProps & { draft: LabelDraft; nameRef: RefObject<HTMLInputElement | null> }) {
  const [saving, setSaving] = useState(false);
  const { noun, placeholder } = LABEL_TEXT[draft.kind];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    if (saving || !name) return;
    setSaving(true);
    await onSave(draft, name);
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
      <div>
        <label htmlFor="label-name" className={FORM_LABEL}>
          {`ชื่อ${noun} `}
          <span className="text-terracotta">*</span>
        </label>
        <input
          ref={nameRef}
          id="label-name"
          name="name"
          type="text"
          required
          maxLength={60}
          defaultValue={draft.name}
          placeholder={placeholder}
          className={FORM_FIELD_TALL}
        />
      </div>
      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => onDelete(draft)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terraSoft"
          >
            {`ลบ${noun}นี้`}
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
            {`บันทึก${noun}`}
          </button>
        </div>
      </div>
    </form>
  );
}
