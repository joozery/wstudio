import {
  MONTHLY_CHECKLIST_TEMPLATES,
  MONTHS_META,
  YEAR,
  repeatLabel,
  type CalendarEvent,
  type EventStatus,
} from "@/data/calendar";
import type { CalendarJob } from "@/lib/calendar-jobs";
import type { Category } from "@/lib/categories";
import { DAY_NAMES_TH, parseDate } from "@/lib/dates";
import { Icon } from "@/components/ui/icons";

const STATUS_STYLES: Record<EventStatus, string> = {
  สำคัญมาก: "bg-terraSoft text-terracotta",
  เสร็จสิ้น: "bg-sageSoft text-sage",
  รอคอนเฟิร์ม: "bg-amber-50 text-amber-700",
  ยืนยันแล้ว: "bg-cream text-taupe",
};

interface DayAgendaProps {
  date: string;
  categoryOf: (id: string) => Category;
  events: CalendarEvent[];
  /** Team jobs of the day, shown by name only. */
  jobs: CalendarJob[];
  onAdd: () => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export function DayAgenda({
  date,
  categoryOf,
  events,
  jobs,
  onAdd,
  onEditEvent,
}: DayAgendaProps) {
  const { month, day, weekday } = parseDate(date);
  const meta = MONTHS_META[month];

  return (
    <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-cream">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-goldDark font-semibold">
            รายละเอียดประจำวัน
          </p>
          <h3 className="text-base sm:text-lg font-semibold text-espresso mt-0.5">
            {`${day} ${meta.th} 2570`}
          </h3>
          <p className="text-xs text-taupe">
            {`${DAY_NAMES_TH[weekday]} · ${meta.en} ${day}, ${YEAR}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-cream hover:bg-sand/70 text-espresso text-xs font-medium transition-colors"
        >
          + เพิ่มงาน
        </button>
      </div>

      <div className="mt-3.5 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
        {events.length === 0 && jobs.length === 0 && (
          <div className="text-center py-7 px-3 rounded-xl border border-dashed border-sand bg-ivory/50">
            <p className="text-xs text-taupe">ยังไม่มีตารางงานในวันนี้</p>
            <button
              type="button"
              onClick={onAdd}
              className="mt-2.5 text-xs font-medium text-goldDark hover:underline"
            >
              + เพิ่มคิวถ่าย นัดฟิตติ้ง หรือประชุม
            </button>
          </div>
        )}
        {jobs.map((job) => (
          <div
            key={job.id}
            className="flex items-center justify-between gap-2 p-3 rounded-xl border border-sand/80 bg-ivory/40"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${job.dot}`} />
              <span className="text-sm font-semibold text-espresso [overflow-wrap:anywhere]">
                {job.title}
              </span>
            </span>
            <span className="shrink-0 text-[10px] text-taupe">คิวทีมงาน</span>
          </div>
        ))}
        {events.map((ev) => (
          <AgendaCard
            key={ev.id}
            event={ev}
            cat={categoryOf(ev.category)}
            onEdit={() => onEditEvent(ev)}
          />
        ))}
      </div>
    </div>
  );
}

interface AgendaCardProps {
  event: CalendarEvent;
  cat: Category;
  onEdit: () => void;
}

function AgendaCard({ event, cat, onEdit }: AgendaCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onEdit();
        }
      }}
      className="group p-3 rounded-xl border border-sand/80 hover:border-champagne bg-ivory/40 hover:bg-white transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md border ${cat.pill}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
          {cat.short}
        </span>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[event.status]}`}
        >
          {event.status}
        </span>
      </div>
      <h4 className="text-sm font-semibold text-espresso mt-2 group-hover:text-goldDark transition-colors">
        {event.title}
      </h4>
      {event.time && (
        <div className="flex items-center gap-1 text-[11px] text-taupe mt-1">
          <Icon name="clock" className="w-3.5 h-3.5 opacity-75" />
          <span>{event.time}</span>
        </div>
      )}
      {event.series && (
        <p className="text-[11px] text-goldDark mt-1">
          {`งานประจำ · ${repeatLabel(event.series.repeat)}`}
        </p>
      )}
      {event.note && <p className="text-xs text-taupe/90 mt-1.5 leading-relaxed">{event.note}</p>}
    </div>
  );
}

interface MonthStatsProps {
  items: Pick<CalendarEvent, "category">[];
  categories: Category[];
}

/** Counts the month's events and team jobs. */
export function MonthStats({ items, categories }: MonthStatsProps) {
  return (
    <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-espresso">สรุปภาระงานเดือนนี้</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-cream text-goldDark font-medium">
          {`${items.length} รายการ`}
        </span>
      </div>
      <div className="space-y-2">
        {categories.map((cat) => {
          const count = items.filter((item) => item.category === cat.id).length;
          const pct = items.length ? Math.round((count / items.length) * 100) : 0;
          return (
            <div key={cat.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-espresso">
                  <span className={`w-2 h-2 rounded-full ${cat.dot}`} />
                  {cat.short}
                </span>
                <span className="font-medium text-taupe">{count}</span>
              </div>
              <div className="w-full h-1.5 bg-cream rounded-full overflow-hidden">
                <div
                  className={`h-full ${cat.bar} rounded-full transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface MonthChecklistProps {
  checks: boolean[];
  onToggle: (index: number) => void;
}

export function MonthChecklist({ checks, onToggle }: MonthChecklistProps) {
  const done = checks.filter(Boolean).length;
  const pct = Math.round((done / checks.length) * 100);

  return (
    <div className="bg-gradient-to-b from-white to-ivory rounded-2xl border border-sand p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-espresso">เช็กลิสต์ผู้จัดการประจำเดือน</h3>
          <p className="text-[11px] text-taupe">ติ๊กเพื่อบันทึกความคืบหน้าของเดือนนี้</p>
        </div>
        <span className="text-xs font-semibold text-sage">{`${done}/${checks.length}`}</span>
      </div>
      <div className="w-full h-1.5 bg-cream rounded-full overflow-hidden mb-3.5">
        <div
          className="h-full bg-sage rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="space-y-2">
        {MONTHLY_CHECKLIST_TEMPLATES.map((label, i) => (
          <label
            key={label}
            className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-cream/60 cursor-pointer transition-colors"
          >
            <input
              type="checkbox"
              checked={checks[i]}
              onChange={() => onToggle(i)}
              className="mt-0.5 w-4 h-4 rounded accent-sage cursor-pointer shrink-0"
            />
            <span
              className={`text-xs leading-snug ${
                checks[i] ? "line-through text-taupe/70" : "text-espresso"
              }`}
            >
              {label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
