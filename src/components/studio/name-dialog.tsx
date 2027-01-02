import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { FORM_FIELD_TALL, FORM_LABEL } from "./styles";
import { Modal } from "@/components/ui/modal";

/** Small text button that opens this dialog. */
export const LABEL_ACTION = "text-[11px] font-medium text-goldDark hover:underline";

/** What is being named. */
export interface NameText {
  noun: string;
  description: string;
  placeholder: string;
}

export interface NameDraft {
  /** Missing while adding a new one. */
  id?: string;
  name: string;
  /** Gets the id once a new one is saved. */
  onAdded?: (id: string) => void;
}

interface NameFormProps<D extends NameDraft> {
  text: NameText;
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (draft: D, name: string) => Promise<void>;
  onDelete: (draft: D) => void;
  /** Whether the one being renamed may be deleted; true when left out. */
  canDelete?: boolean;
}

export interface NameDialogProps<D extends NameDraft> extends NameFormProps<D> {
  /** The one being added or renamed; null keeps the dialog closed. */
  draft: D | null;
  onClose: () => void;
  /** Uses the tones of the bookings and team pages. */
  studio?: boolean;
}

/** Adds or renames something that has a name only, such as a department or a category. */
export function NameDialog<D extends NameDraft>({
  draft,
  onClose,
  studio,
  ...form
}: NameDialogProps<D>) {
  const nameRef = useRef<HTMLInputElement>(null);
  const { noun, description } = form.text;
  return (
    <Modal
      studio={studio}
      open={draft !== null}
      onClose={onClose}
      title={`${draft?.id ? "แก้ไข" : "เพิ่ม"}${noun}`}
      description={description}
      initialFocus={nameRef}
    >
      {draft && <NameForm draft={draft} nameRef={nameRef} {...form} />}
    </Modal>
  );
}

function NameForm<D extends NameDraft>({
  draft,
  nameRef,
  text,
  onSave,
  onDelete,
  canDelete = true,
}: NameFormProps<D> & { draft: D; nameRef: RefObject<HTMLInputElement | null> }) {
  const [saving, setSaving] = useState(false);
  const { noun, placeholder } = text;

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
        {draft.id && canDelete && (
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
