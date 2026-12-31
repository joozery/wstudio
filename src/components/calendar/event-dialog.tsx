import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import {
  CATEGORIES,
  CATEGORY_KEYS,
  STATUS_OPTIONS,
  YEAR,
  type CalendarEvent,
  type CategoryKey,
  type EventStatus,
} from "@/data/calendar";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { FIELD, LABEL } from "@/components/ui/styles";

export type EventDraft = Omit<CalendarEvent, "id"> & { id?: string };

const CATEGORY_OPTIONS = CATEGORY_KEYS.map((key) => ({
  value: key,
  label: CATEGORIES[key].label,
  dot: CATEGORIES[key].dot,
}));

const SELECT = "w-full h-[45px] px-3.5 text-sm";

interface EventDialogProps {
  /** The event being added or edited; null keeps the dialog closed. */
  draft: EventDraft | null;
  onClose: () => void;
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (event: EventDraft) => Promise<void>;
  onDelete: (id: string) => void;
}

export function EventDialog({ draft, onClose, onSave, onDelete }: EventDialogProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !value("title") || !value("date")) return;
    setSaving(true);
    await onSave({
      id: draft?.id,
      title: value("title"),
      date: value("date"),
      time: value("time"),
      category: value("category") as CategoryKey,
      status: value("status") as EventStatus,
      note: value("note"),
    });
    setSaving(false);
  }

  return (
    <Modal
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? "แก้ไขรายละเอียดตารางงาน" : "เพิ่มตารางงานใหม่"}
      description="W Studio Wedding · ปฏิทินปี 2027"
      size="lg"
      initialFocus={titleRef}
    >
      <form onSubmit={handleSubmit} className="px-5 pb-5 pt-9 space-y-4 overflow-y-auto flex-1">
        <div>
          <label htmlFor="event-title" className={LABEL}>
            หัวข้องาน / ชื่อบ่าวสาว / กิจกรรม <span className="text-terracotta">*</span>
          </label>
          <input
            ref={titleRef}
            id="event-title"
            name="title"
            type="text"
            required
            defaultValue={draft?.title}
            placeholder="เช่น ถ่ายพรีเวดดิ้ง คุณแพรว-คุณนนท์ หรือ ประชุม KPI ทีมขาย"
            className={FIELD}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="event-date" className={LABEL}>
              วันที่ (ปี 2027) <span className="text-terracotta">*</span>
            </label>
            <input
              id="event-date"
              name="date"
              type="date"
              min={`${YEAR}-01-01`}
              max={`${YEAR}-12-31`}
              required
              defaultValue={draft?.date}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="event-time" className={LABEL}>
              ช่วงเวลา
            </label>
            <input
              id="event-time"
              name="time"
              type="text"
              defaultValue={draft?.time}
              placeholder="เช่น 09:00 - 17:00 หรือ ทั้งวัน"
              className={FIELD}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="event-category" className={LABEL}>
              หมวดหมู่งาน
            </label>
            <Select
              id="event-category"
              name="category"
              defaultValue={draft?.category}
              options={CATEGORY_OPTIONS}
              className={SELECT}
            />
          </div>
          <div>
            <label htmlFor="event-status" className={LABEL}>
              สถานะ
            </label>
            <Select
              id="event-status"
              name="status"
              defaultValue={draft?.status}
              options={STATUS_OPTIONS}
              className={SELECT}
            />
          </div>
        </div>

        <div>
          <label htmlFor="event-note" className={LABEL}>
            รายละเอียดเพิ่มเติม / ทีมที่รับผิดชอบ / สถานที่
          </label>
          <textarea
            id="event-note"
            name="note"
            rows={3}
            defaultValue={draft?.note}
            placeholder="ระบุทีมช่างภาพ ช่างแต่งหน้า ชุดที่จอง หรือหมายเหตุสำคัญสำหรับผู้จัดการ..."
            className={`${FIELD} resize-none`}
          />
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 border-t border-cream">
          {draft?.id && (
            <button
              type="button"
              onClick={() => draft.id && onDelete(draft.id)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
            >
              ลบรายการนี้
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <Dialog.Close className="px-4 py-2 rounded-xl border border-sand text-xs sm:text-sm font-medium text-taupe hover:bg-cream transition-colors">
              ยกเลิก
            </Dialog.Close>
            <button
              type="submit"
              disabled={saving}
              className="disabled:opacity-60 px-5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-medium shadow-sm transition-all"
            >
              บันทึกตารางงาน
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
