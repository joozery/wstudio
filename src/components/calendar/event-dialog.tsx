import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import {
  MONTHS_META,
  REPEAT_OPTIONS,
  STATUS_OPTIONS,
  YEAR,
  repeatLabel,
  type CalendarEvent,
  type EventStatus,
  type Repeat,
} from "@/data/calendar";
import { isInScope, type EventDraft, type SeriesScope } from "@/lib/calendar-store";
import type { Category } from "@/lib/categories";
import { DAY_NAMES_TH, parseDate } from "@/lib/dates";
import { LAST_DAY, repeatDates } from "@/lib/repeat";
import { LABEL_ACTION } from "@/components/studio/name-dialog";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { FIELD, LABEL } from "@/components/ui/styles";

const ONCE = "once";
const FREQUENCY_OPTIONS = [{ value: ONCE, label: "ครั้งเดียว" }, ...REPEAT_OPTIONS];

const SCOPE_OPTIONS: { value: SeriesScope; label: string }[] = [
  { value: "one", label: "เฉพาะครั้งนี้" },
  { value: "following", label: "ครั้งนี้และครั้งต่อไปทั้งหมด" },
  { value: "all", label: "ทุกครั้งในชุดนี้" },
];

const thaiDate = (date: string) => {
  const { month, day } = parseDate(date);
  return `${day} ${MONTHS_META[month].th}`;
};

/** When a new repeating event takes place, such as "ทุกสัปดาห์ (วันอังคาร) รวม 52 ครั้ง …". */
function describeRepeat(date: string, repeat: Repeat, dates: string[]) {
  const { day, weekday } = parseDate(date);
  let when = "";
  if (repeat === "monthly") when = ` (วันที่ ${day})`;
  else if (repeat !== "daily") when = ` (${DAY_NAMES_TH[weekday]})`;
  const shortMonths =
    repeat === "monthly" && day > 28 ? " · เดือนที่ไม่มีวันนี้จะลงวันสุดท้ายของเดือน" : "";
  return `${repeatLabel(repeat)}${when} รวม ${dates.length} ครั้ง ถึง ${thaiDate(dates[dates.length - 1])}${shortMonths}`;
}

export interface EventChange {
  event: EventDraft;
  /** Set to add the event on several dates. */
  repeat: { every: Repeat; until: string } | null;
  /** Which events of its series the change is for. */
  scope: SeriesScope;
}

const HINT = "text-[11px] text-taupe mt-1.5";
const SELECT = "w-full h-[45px] px-3.5 text-sm";

interface EventFormProps {
  /** All events, to count those of a series. */
  events: CalendarEvent[];
  categories: Category[];
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (change: EventChange) => Promise<void>;
  onDelete: (event: CalendarEvent, scope: SeriesScope) => void;
  /** `onAdded` gets the id of the new category. */
  onAddCategory: (onAdded: (id: string) => void) => void;
  onEditCategory: (category: Category) => void;
}

interface EventDialogProps extends EventFormProps {
  /** The event being added or edited; null keeps the dialog closed. */
  draft: EventDraft | null;
  onClose: () => void;
}

export function EventDialog({ draft, onClose, ...form }: EventDialogProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? "แก้ไขรายละเอียดตารางงาน" : "เพิ่มตารางงานใหม่"}
      description="W Studio Wedding · ปฏิทินปี 2027"
      size="lg"
      initialFocus={titleRef}
    >
      {draft && <EventForm draft={draft} titleRef={titleRef} {...form} />}
    </Modal>
  );
}

function EventForm({
  draft,
  titleRef,
  events,
  categories,
  onSave,
  onDelete,
  onAddCategory,
  onEditCategory,
}: EventFormProps & { draft: EventDraft; titleRef: RefObject<HTMLInputElement | null> }) {
  const [date, setDate] = useState(draft.date);
  const [category, setCategory] = useState(draft.category);
  const [frequency, setFrequency] = useState<string>(ONCE);
  const [until, setUntil] = useState(LAST_DAY);
  const [scope, setScope] = useState<SeriesScope>("one");
  const [saving, setSaving] = useState(false);

  // Only events that are saved already have an id.
  const saved = draft.id ? (draft as CalendarEvent) : null;
  const series = saved?.series;
  // The chosen category may have been deleted from the dialog on top of this one.
  const selected = categories.find(({ id }) => id === category) ?? categories[0];
  const every = frequency === ONCE ? null : (frequency as Repeat);
  const dates = every && date ? repeatDates(date, every, until) : [];
  const affected = saved ? events.filter((other) => isInScope(other, saved, scope)).length : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !value("title") || !date) return;
    setSaving(true);
    await onSave({
      event: {
        id: draft.id,
        title: value("title"),
        date,
        time: value("time"),
        category: selected.id,
        status: value("status") as EventStatus,
        note: value("note"),
        series,
      },
      repeat: every && { every, until },
      scope,
    });
    setSaving(false);
  }

  return (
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
          defaultValue={draft.title}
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
            type="date"
            min={`${YEAR}-01-01`}
            max={`${YEAR}-12-31`}
            required
            disabled={scope !== "one"}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${FIELD} disabled:opacity-60`}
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
            defaultValue={draft.time}
            placeholder="เช่น 09:00 - 17:00 หรือ ทั้งวัน"
            className={FIELD}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="event-category" className={LABEL}>
              หมวดหมู่งาน
            </label>
            <span className="flex items-center gap-3 mb-1.5">
              <button
                type="button"
                onClick={() => onEditCategory(selected)}
                className={LABEL_ACTION}
              >
                แก้ไขหมวดนี้
              </button>
              <button
                type="button"
                onClick={() => onAddCategory(setCategory)}
                className={LABEL_ACTION}
              >
                + เพิ่มหมวด
              </button>
            </span>
          </div>
          <Select
            id="event-category"
            value={selected.id}
            onValueChange={setCategory}
            options={categories.map(({ id, label, dot }) => ({ value: id, label, dot }))}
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
            defaultValue={draft.status}
            options={STATUS_OPTIONS}
            className={SELECT}
          />
        </div>
      </div>

      {series ? (
        <div>
          <label htmlFor="event-scope" className={LABEL}>
            {`งานประจำ${repeatLabel(series.repeat)} · บันทึกหรือลบกับ`}
          </label>
          <Select
            id="event-scope"
            value={scope}
            onValueChange={(value) => {
              setScope(value as SeriesScope);
              // Every event of the series keeps its own date.
              if (value !== "one") setDate(draft.date);
            }}
            options={SCOPE_OPTIONS}
            className={SELECT}
          />
          {scope !== "one" && (
            <p className={HINT}>
              {`มีผลกับ ${affected} รายการ เฉพาะช่องที่แก้ไข · แต่ละครั้งอยู่วันเดิม หากต้องการย้ายวันให้เลือก "เฉพาะครั้งนี้"`}
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="event-frequency" className={LABEL}>
              ความถี่
            </label>
            <Select
              id="event-frequency"
              value={frequency}
              onValueChange={setFrequency}
              options={FREQUENCY_OPTIONS}
              className={SELECT}
            />
          </div>
          {every && (
            <div>
              <label htmlFor="event-until" className={LABEL}>
                ทำซ้ำถึงวันที่ <span className="text-terracotta">*</span>
              </label>
              <input
                id="event-until"
                type="date"
                min={date}
                max={LAST_DAY}
                required
                value={until}
                onChange={(e) => setUntil(e.target.value)}
                className={FIELD}
              />
            </div>
          )}
          {every && dates.length > 0 && (
            <p className={`sm:col-span-2 -mt-2 ${HINT}`}>{describeRepeat(date, every, dates)}</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="event-note" className={LABEL}>
          รายละเอียดเพิ่มเติม / ทีมที่รับผิดชอบ / สถานที่
        </label>
        <textarea
          id="event-note"
          name="note"
          rows={3}
          defaultValue={draft.note}
          placeholder="ระบุทีมช่างภาพ ช่างแต่งหน้า ชุดที่จอง หรือหมายเหตุสำคัญสำหรับผู้จัดการ..."
          className={`${FIELD} resize-none`}
        />
      </div>

      <div className="pt-2 flex items-center justify-between gap-2 border-t border-cream">
        {saved && (
          <button
            type="button"
            onClick={() => onDelete(saved, scope)}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
          >
            {scope === "one" ? "ลบรายการนี้" : `ลบ ${affected} รายการ`}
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
  );
}
