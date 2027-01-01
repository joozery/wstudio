import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import type { Plan } from "@/data/plans";
import { Modal } from "@/components/ui/modal";
import { FIELD, LABEL, PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/ui/styles";

export interface PlanDraft {
  id: string;
  /** The quarter or month the plan is for. */
  period: string;
  hasBadge: boolean;
  plan: Plan;
}

interface PlanDialogProps {
  /** The plan being edited; null keeps the dialog closed. */
  draft: PlanDraft | null;
  onClose: () => void;
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (id: string, plan: Plan) => Promise<void>;
}

export function PlanDialog({ draft, onClose, onSave }: PlanDialogProps) {
  const itemsRef = useRef<HTMLTextAreaElement>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (!draft || saving || !value("title")) return;
    setSaving(true);
    await onSave(draft.id, {
      title: value("title"),
      badge: value("badge"),
      items: value("items")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    });
    setSaving(false);
  }

  return (
    <Modal
      open={draft !== null}
      onClose={onClose}
      title={`แก้ไขแผน ${draft?.period ?? ""}`}
      description="ทุกคนที่เข้าระบบจะเห็นแผนเดียวกัน"
      size="2xl"
      initialFocus={itemsRef}
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
        <div>
          <label htmlFor="plan-title" className={LABEL}>
            เป้าหมายหลัก <span className="text-terracotta">*</span>
          </label>
          <input
            id="plan-title"
            name="title"
            required
            maxLength={300}
            defaultValue={draft?.plan.title}
            className={FIELD}
          />
        </div>
        {draft?.hasBadge && (
          <div>
            <label htmlFor="plan-badge" className={LABEL}>
              ป้ายกำกับ
            </label>
            <input
              id="plan-badge"
              name="badge"
              maxLength={60}
              defaultValue={draft.plan.badge}
              className={FIELD}
            />
          </div>
        )}
        <div>
          <label htmlFor="plan-items" className={LABEL}>
            สิ่งที่ต้องทำ (1 บรรทัด = 1 ข้อ)
          </label>
          <textarea
            ref={itemsRef}
            id="plan-items"
            name="items"
            rows={10}
            defaultValue={draft?.plan.items.join("\n")}
            className={`${FIELD} leading-relaxed`}
          />
        </div>
        <div className="pt-3 flex justify-end gap-2 border-t border-cream">
          <Dialog.Close className={SECONDARY_BUTTON}>ยกเลิก</Dialog.Close>
          <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
            บันทึกแผน
          </button>
        </div>
      </form>
    </Modal>
  );
}
