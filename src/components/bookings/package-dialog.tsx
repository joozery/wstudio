import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  PACKAGE_THEMES,
  PACKAGE_THEME_KEYS,
  type Booking,
  type BookingPackage,
} from "@/data/bookings";
import { formatBaht } from "@/lib/bookings";
import { FORM_FIELD, FORM_LABEL, SECTION_TITLE } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";

interface PackageFormProps {
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (item: Omit<BookingPackage, "id"> & { id?: string }) => Promise<void>;
  onDelete: (item: BookingPackage) => void;
}

interface PackageDialogProps extends PackageFormProps {
  /** The package in the form, "new" for an empty form, null keeps the dialog closed. */
  packageId: string | null;
  packages: BookingPackage[];
  bookings: Booking[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function PackageDialog({
  packageId,
  packages,
  bookings,
  onSelect,
  onClose,
  ...form
}: PackageDialogProps) {
  // Changes with every click on "new", so the form is emptied each time.
  const [formVersion, setFormVersion] = useState(0);
  const editing = packages.find((item) => item.id === packageId);

  function startNew() {
    setFormVersion(formVersion + 1);
    onSelect("new");
  }

  return (
    <Modal
      studio
      open={packageId !== null}
      onClose={onClose}
      title="จัดการแพ็กเกจ & ราคามาตรฐาน W Studio 2027"
      description="แก้ไขชื่อแพ็กเกจ ราคา รายละเอียด หรือเพิ่มแพ็กเกจใหม่ได้เองตามต้องการ"
      size="4xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-sand">
        <div className="lg:col-span-6 p-4 sm:p-5 space-y-3 bg-ivory/40">
          <div className="flex items-center justify-between">
            <h4 className={SECTION_TITLE}>{`รายการแพ็กเกจทั้งหมด (${packages.length})`}</h4>
            <button
              type="button"
              onClick={startNew}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs font-medium transition-colors"
            >
              + เพิ่มแพ็กเกจใหม่
            </button>
          </div>
          <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            {packages.map((item) => (
              <PackageCard
                key={item.id}
                item={item}
                usedCount={bookings.filter((b) => b.packageType === item.id).length}
                editing={item === editing}
                onSelect={() => onSelect(item.id)}
              />
            ))}
          </div>
        </div>
        <PackageForm
          key={editing?.id ?? `new-${formVersion}`}
          item={editing}
          onClear={startNew}
          {...form}
        />
      </div>
    </Modal>
  );
}

interface PackageCardProps {
  item: BookingPackage;
  usedCount: number;
  editing: boolean;
  onSelect: () => void;
}

function PackageCard({ item, usedCount, editing, onSelect }: PackageCardProps) {
  const theme = PACKAGE_THEMES[item.theme];
  return (
    <div
      onClick={onSelect}
      className={`p-3.5 rounded-xl border cursor-pointer transition-all bg-white ${
        editing
          ? "border-champagne ring-2 ring-champagne/25"
          : "hover:border-champagne/60 border-sand"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.dot}`} />
            <h5 className="text-sm font-semibold text-espresso truncate">{item.name}</h5>
          </div>
          <p className="text-[11px] text-taupe mt-1 leading-snug">
            {item.desc || "ยังไม่ได้ระบุรายละเอียดแพ็กเกจ"}
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-bold text-goldDark">{formatBaht(item.defaultPrice)}</div>
          <div className="text-[10px] text-taupe mt-0.5">{`ใช้แล้ว ${usedCount} คู่`}</div>
        </div>
      </div>
      <div className="mt-2 pt-2 border-t border-cream flex items-center justify-between text-[11px]">
        <span
          className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${theme.badge}`}
        >
          {`ชื่อย่อ: ${item.short || item.name}`}
        </span>
        <button type="button" className="text-goldDark font-medium">
          {editing ? "กำลังแก้ไข..." : "คลิกเพื่อแก้ไข"}
        </button>
      </div>
    </div>
  );
}

function PackageForm({
  item,
  onClear,
  onSave,
  onDelete,
}: PackageFormProps & { item: BookingPackage | undefined; onClear: () => void }) {
  const [theme, setTheme] = useState(item?.theme ?? "gold");
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // Deleting a package removes the focused button along with its form.
  useEffect(() => {
    if (document.activeElement === document.body) nameRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const name = value("name");
    if (saving || !name) return;
    setSaving(true);
    await onSave({
      id: item?.id,
      name,
      short: value("short") || (name.length > 18 ? `${name.slice(0, 18)}…` : name),
      defaultPrice: Number(value("defaultPrice")),
      desc: value("desc"),
      theme,
    });
    setSaving(false);
  }

  return (
    <div className="lg:col-span-6 p-4 sm:p-5 bg-white">
      <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-cream">
        <h4 className="text-sm font-semibold text-espresso">
          {item ? `แก้ไขแพ็กเกจ: ${item.short || item.name}` : "เพิ่มแพ็กเกจใหม่"}
        </h4>
        <span
          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${item ? "bg-cream text-goldDark" : "bg-sageSoft text-sage"}`}
        >
          {item ? "กำลังแก้ไข" : "สร้างใหม่"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="pkg-name" className={FORM_LABEL}>
            ชื่อแพ็กเกจเต็ม <span className="text-terracotta">*</span>
          </label>
          <input
            ref={nameRef}
            id="pkg-name"
            name="name"
            type="text"
            required
            defaultValue={item?.name}
            placeholder="เช่น All-Inclusive Luxury / Pre-Wedding Minimal"
            className={FORM_FIELD}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="pkg-short" className={FORM_LABEL}>
              ชื่อย่อ (แสดงในตัวกรอง)
            </label>
            <input
              id="pkg-short"
              name="short"
              type="text"
              defaultValue={item?.short}
              placeholder="เช่น Pre Minimal"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="pkg-price" className={FORM_LABEL}>
              ราคามาตรฐาน (บาท) <span className="text-terracotta">*</span>
            </label>
            <input
              id="pkg-price"
              name="defaultPrice"
              type="number"
              min="0"
              step="1"
              required
              defaultValue={item?.defaultPrice}
              placeholder="เช่น 39900"
              className={`${FORM_FIELD} font-semibold text-goldDark`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="pkg-desc" className={FORM_LABEL}>
            รายละเอียดแพ็กเกจ (สิ่งที่รวมในแพ็กเกจ)
          </label>
          <textarea
            id="pkg-desc"
            name="desc"
            rows={3}
            defaultValue={item?.desc}
            placeholder="เช่น ถ่ายในสตูดิโอ 4 ชุด + แต่งหน้าทำผม + ไฟล์ภาพทั้งหมด + อัลบั้ม 1 เล่ม..."
            className={`${FORM_FIELD} resize-none`}
          />
        </div>
        <div>
          <p className="block text-xs font-medium text-espresso mb-1.5">โทนสีป้ายแพ็กเกจ</p>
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
          หมายเหตุ: การแก้ไขราคามาตรฐานจะมีผลกับการจองใหม่ครั้งถัดไป
          โดยไม่เปลี่ยนแปลงราคาสุทธิของบ่าวสาวที่ตกลงจองไว้ก่อนหน้าแล้ว
        </p>
        <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
          {item && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              className="px-3 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terraSoft transition-colors"
            >
              ลบแพ็กเกจนี้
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
              {item ? "บันทึกการแก้ไข" : "เพิ่มแพ็กเกจ"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
