import { useEffect, useRef, useState, type FormEvent } from "react";
import { PACKAGE_THEMES, PACKAGE_THEME_KEYS } from "@/data/bookings";
import { MAX_RATE, type Salesperson } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import type { Draft } from "@/lib/sales-store";
import { FORM_FIELD, FORM_LABEL, SECTION_TITLE } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";

interface PersonFormProps {
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (person: Draft<Salesperson>) => Promise<void>;
  onDelete: (person: Salesperson) => void;
}

interface SalesTeamDialogProps extends PersonFormProps {
  /** The person in the form, "new" for an empty form, null keeps the dialog closed. */
  personId: string | null;
  salespeople: Salesperson[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function SalesTeamDialog({
  personId,
  salespeople,
  onSelect,
  onClose,
  ...form
}: SalesTeamDialogProps) {
  // Changes with every click on "new", so the form is emptied each time.
  const [formVersion, setFormVersion] = useState(0);
  const editing = salespeople.find((person) => person.id === personId);

  function startNew() {
    setFormVersion(formVersion + 1);
    onSelect("new");
  }

  return (
    <Modal
      studio
      open={personId !== null}
      onClose={onClose}
      title="ทีมเซลล์ & เรทคอมมิชชัน"
      description="กำหนดเป้ายอดขาย เรทคอมฯ และโบนัสของเซลล์แต่ละคน"
      size="4xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-sand">
        <div className="lg:col-span-6 p-4 sm:p-5 space-y-3 bg-ivory/40">
          <div className="flex items-center justify-between gap-2">
            <h4 className={SECTION_TITLE}>{`เซลล์ทั้งหมด (${salespeople.length})`}</h4>
            <button
              type="button"
              onClick={startNew}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs font-medium transition-colors"
            >
              + เพิ่มเซลล์ใหม่
            </button>
          </div>
          <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            {salespeople.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                editing={person === editing}
                onSelect={() => onSelect(person.id)}
              />
            ))}
          </div>
        </div>
        <PersonForm
          key={editing?.id ?? `new-${formVersion}`}
          person={editing}
          onClear={startNew}
          {...form}
        />
      </div>
    </Modal>
  );
}

interface PersonCardProps {
  person: Salesperson;
  editing: boolean;
  onSelect: () => void;
}

function PersonCard({ person, editing, onSelect }: PersonCardProps) {
  const { dot, badge } = PACKAGE_THEMES[person.theme];
  return (
    <button
      type="button"
      aria-pressed={editing}
      onClick={onSelect}
      className={`block w-full text-left p-3.5 rounded-xl border bg-white transition-all ${
        editing
          ? "border-champagne ring-2 ring-inset ring-champagne/25"
          : "border-sand hover:border-champagne/60"
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2.5 min-w-0">
          <span className={`w-3 h-3 rounded-full shrink-0 ${dot}`} />
          <span className="block min-w-0">
            <span className="block text-sm font-semibold text-espresso truncate">
              {person.name}
            </span>
            <span className="block text-[11px] text-taupe truncate">{person.role}</span>
          </span>
        </span>
        <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full border ${badge}`}>
          {`คอมฯ ${person.baseRate}%`}
        </span>
      </span>
      <span className="mt-2 pt-2 border-t border-cream flex items-center justify-between gap-2 text-[11px] text-taupe">
        <span>
          เป้า/เดือน:{" "}
          <strong className="text-espresso">{formatBaht(person.monthlyTarget)}</strong>
        </span>
        <span>
          โบนัสถึงเป้า: <strong className="text-sage">{`+${formatBaht(person.targetBonus)}`}</strong>
        </span>
      </span>
    </button>
  );
}

function PersonForm({
  person,
  onClear,
  onSave,
  onDelete,
}: PersonFormProps & { person: Salesperson | undefined; onClear: () => void }) {
  const [theme, setTheme] = useState(person?.theme ?? "gold");
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // Deleting a person removes the focused button along with its form.
  useEffect(() => {
    if (document.activeElement === document.body) nameRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !value("name")) return;
    setSaving(true);
    await onSave({
      id: person?.id,
      name: value("name"),
      role: value("role"),
      monthlyTarget: Number(value("monthlyTarget")),
      baseRate: Number(value("baseRate")),
      targetBonus: Number(value("targetBonus")),
      theme,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="lg:col-span-6 p-4 sm:p-5 bg-white space-y-3.5">
      <h4 className="text-sm font-semibold text-espresso pb-3 border-b border-cream">
        {person ? `แก้ไขข้อมูล: ${person.name}` : "เพิ่มเซลล์ใหม่"}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="sp-name" className={FORM_LABEL}>
            ชื่อเซลล์ / ชื่อเล่น <span className="text-terracotta">*</span>
          </label>
          <input
            ref={nameRef}
            id="sp-name"
            name="name"
            type="text"
            required
            defaultValue={person?.name}
            placeholder="เช่น คุณแนน"
            className={FORM_FIELD}
          />
        </div>
        <div>
          <label htmlFor="sp-role" className={FORM_LABEL}>
            ตำแหน่ง
          </label>
          <input
            id="sp-role"
            name="role"
            type="text"
            defaultValue={person?.role}
            placeholder="เช่น Senior Wedding AE"
            className={FORM_FIELD}
          />
        </div>
        <div>
          <label htmlFor="sp-target" className={FORM_LABEL}>
            เป้ายอดขายต่อเดือน (บาท) <span className="text-terracotta">*</span>
          </label>
          <input
            id="sp-target"
            name="monthlyTarget"
            type="number"
            min="0"
            step="any"
            required
            defaultValue={person?.monthlyTarget}
            placeholder="เช่น 250000"
            className={`${FORM_FIELD} font-semibold`}
          />
        </div>
        <div>
          <label htmlFor="sp-rate" className={FORM_LABEL}>
            เรทคอมฯ พื้นฐาน (%) <span className="text-terracotta">*</span>
          </label>
          <input
            id="sp-rate"
            name="baseRate"
            type="number"
            min="0"
            max={MAX_RATE}
            step="any"
            required
            defaultValue={person?.baseRate}
            placeholder="เช่น 4"
            className={`${FORM_FIELD} font-semibold text-goldDark`}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="sp-bonus" className={FORM_LABEL}>
            โบนัสเมื่อถึงเป้า 100% (บาท)
          </label>
          <input
            id="sp-bonus"
            name="targetBonus"
            type="number"
            min="0"
            step="any"
            defaultValue={person?.targetBonus}
            placeholder="เช่น 3000"
            className={`${FORM_FIELD} font-semibold text-sage`}
          />
        </div>
      </div>
      <div>
        <p className="block text-xs font-medium text-espresso mb-1.5">สีประจำตัวบนปฏิทิน</p>
        <div className="flex flex-wrap gap-2">
          {PACKAGE_THEME_KEYS.map((key) => {
            const { label, dot, badge } = PACKAGE_THEMES[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={theme === key}
                onClick={() => setTheme(key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  theme === key
                    ? `${badge} ring-2 ring-espresso/25`
                    : "bg-white text-taupe border-sand hover:bg-ivory"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-[11px] text-taupe bg-ivory/80 border border-sand/70 rounded-xl p-2.5 leading-relaxed">
        เรทใหม่มีผลกับดีลที่บันทึกครั้งถัดไป ดีลเดิมใช้เรทที่บันทึกไว้แล้ว
      </p>
      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {person && (
          <button
            type="button"
            onClick={() => onDelete(person)}
            className="px-3 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terraSoft transition-colors"
          >
            ลบรายชื่อนี้
          </button>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onClear}
            className="px-3.5 py-2 rounded-xl border border-sand text-xs font-medium text-taupe hover:bg-cream"
          >
            ล้างฟอร์ม
          </button>
          <button
            type="submit"
            disabled={saving}
            className="disabled:opacity-60 px-5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs font-medium shadow-sm"
          >
            {person ? "บันทึกการแก้ไข" : "เพิ่มรายชื่อเซลล์"}
          </button>
        </div>
      </div>
    </form>
  );
}
