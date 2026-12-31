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
import { Icon } from "./icons";

export type EventDraft = Omit<CalendarEvent, "id"> & { id?: string };

const LABEL = "block text-xs font-medium text-espresso mb-1.5";
const FIELD =
  "w-full px-3.5 py-2.5 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne text-sm";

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
    <Dialog.Root open={draft !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 no-print">
          <Dialog.Content
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              titleRef.current?.focus();
            }}
            onInteractOutside={(e) => e.preventDefault()}
            className="bg-white rounded-2xl border border-sand shadow-2xl w-full max-w-lg max-h-full overflow-y-auto animate-[slideUpFade_0.2s_ease]"
          >
            <div className="px-5 py-4 bg-ivory border-b border-sand flex items-center justify-between">
              <div>
                <Dialog.Title className="text-base sm:text-lg font-semibold text-espresso">
                  {draft?.id ? "แก้ไขรายละเอียดตารางงาน" : "เพิ่มตารางงานใหม่"}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-taupe">
                  W Studio Wedding · ปฏิทินปี 2027
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="ปิด"
                className="w-8 h-8 rounded-xl hover:bg-cream flex items-center justify-center text-taupe hover:text-espresso transition-colors"
              >
                <Icon name="close" className="w-5 h-5" strokeWidth={2} />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} className="px-5 pb-5 pt-9 space-y-4">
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
                  <select
                    id="event-category"
                    name="category"
                    defaultValue={draft?.category}
                    className={`${FIELD} bg-white`}
                  >
                    {CATEGORY_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {CATEGORIES[key].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="event-status" className={LABEL}>
                    สถานะ
                  </label>
                  <select
                    id="event-status"
                    name="status"
                    defaultValue={draft?.status}
                    className={`${FIELD} bg-white`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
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
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
