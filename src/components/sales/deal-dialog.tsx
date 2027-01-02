import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { YEAR } from "@/data/calendar";
import type { BookingPackage } from "@/data/bookings";
import { SALES_CHANNELS, type Deal, type SalesData } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { findDealPackage, nextDealCode } from "@/lib/sales";
import type { Draft } from "@/lib/sales-store";
import { FORM_FIELD, FORM_LABEL, SECTION_TITLE } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

/** Chosen when what was sold is not one of the packages. */
const OTHER = "other";
const SELECT = "w-full h-[41px] px-3.5 text-sm";

interface DealFormProps {
  data: SalesData;
  packages: BookingPackage[];
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (deal: Draft<Deal>) => Promise<void>;
  onDelete: (id: string, couple: string) => void;
}

interface DealDialogProps extends DealFormProps {
  /** The deal being added or edited; null keeps the dialog closed. */
  draft: Draft<Deal> | null;
  onClose: () => void;
}

export function DealDialog({ draft, onClose, ...form }: DealDialogProps) {
  const coupleRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? `แก้ไขรายการขาย (${draft.code})` : "บันทึกยอดขาย"}
      description="บันทึกแล้วขึ้นปฏิทินยอดขาย และดึงข้อมูลไปใช้ตอนจองคิวได้เลย"
      size="2xl"
      initialFocus={coupleRef}
    >
      {draft && <DealForm draft={draft} coupleRef={coupleRef} {...form} />}
    </Modal>
  );
}

function DealForm({
  draft,
  coupleRef,
  data: { salespeople, deals },
  packages,
  onSave,
  onDelete,
}: DealFormProps & { draft: Draft<Deal>; coupleRef: RefObject<HTMLInputElement | null> }) {
  const [spId, setSpId] = useState(draft.spId);
  const [value, setValue] = useState(String(draft.dealValue));
  const [paid, setPaid] = useState(draft.id ? String(draft.paidAmount) : "");
  const [packageType, setPackageType] = useState(findDealPackage(packages, draft)?.id ?? OTHER);
  const [saving, setSaving] = useState(false);
  const chosenPackage = packages.find((item) => item.id === packageType);
  const balance = Math.max(0, Number(value) - Number(paid));
  const packageOptions = [
    ...packages.map((item) => ({
      value: item.id,
      label: `${item.name} (${formatBaht(item.defaultPrice)})`,
    })),
    { value: OTHER, label: "อื่นๆ (พิมพ์เอง)" },
  ];

  const seller = salespeople.find((person) => person.id === spId);
  const sellerOptions = salespeople.map((person) => ({
    value: person.id,
    label: person.name,
  }));
  if (!seller) {
    sellerOptions.push({ value: spId, label: "เซลล์เดิม (ถูกลบแล้ว)" });
  }

  function changePackage(id: string) {
    setPackageType(id);
    const chosen = packages.find((item) => item.id === id);
    if (chosen) setValue(String(chosen.defaultPrice));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !text("couple")) return;
    setSaving(true);
    await onSave({
      id: draft.id,
      code: text("code") || nextDealCode(deals),
      date: text("date"),
      spId,
      couple: text("couple"),
      phone: text("phone"),
      lineId: text("lineId"),
      pkg: chosenPackage?.name ?? text("pkg"),
      packageType: chosenPackage?.id ?? "",
      channel: text("channel") as Deal["channel"],
      note: text("note"),
      dealValue: Number(value),
      paidAmount: Number(paid),
      // Not shown, but kept with the deal as the earlier sales calendar did.
      rate: spId === draft.spId ? draft.rate : (seller?.baseRate ?? draft.rate),
      payoutStatus: draft.payoutStatus,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-6 space-y-4 overflow-y-auto flex-1">
      <div className="space-y-3">
        <h4 className={SECTION_TITLE}>1. ข้อมูลคู่บ่าวสาว &amp; ฝ่ายขายผู้ดูแล</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="deal-couple" className={FORM_LABEL}>
              ชื่อคู่บ่าวสาว <span className="text-terracotta">*</span>
            </label>
            <input
              ref={coupleRef}
              id="deal-couple"
              name="couple"
              type="text"
              required
              defaultValue={draft.couple}
              placeholder="เช่น คุณณิชา - คุณภีม"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="deal-code" className={FORM_LABEL}>
              รหัสดีล
            </label>
            <input
              id="deal-code"
              name="code"
              type="text"
              defaultValue={draft.code}
              placeholder="SL27-001"
              className={`${FORM_FIELD} bg-ivory/60 focus:bg-white font-medium`}
            />
          </div>
          <div>
            <label htmlFor="deal-phone" className={FORM_LABEL}>
              เบอร์โทรศัพท์
            </label>
            <input
              id="deal-phone"
              name="phone"
              type="text"
              defaultValue={draft.phone}
              placeholder="08x-xxx-xxxx"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="deal-line" className={FORM_LABEL}>
              LINE ID / ช่องทางติดต่อ
            </label>
            <input
              id="deal-line"
              name="lineId"
              type="text"
              defaultValue={draft.lineId}
              placeholder="@line_id หรือ FB"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="deal-seller" className={FORM_LABEL}>
              เซลล์ / AE ผู้ดูแล
            </label>
            <Select
              id="deal-seller"
              value={spId}
              onValueChange={setSpId}
              options={sellerOptions}
              className={SELECT}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-cream">
        <h4 className={SECTION_TITLE}>2. แพ็กเกจ &amp; การชำระเงิน</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="deal-package" className={FORM_LABEL}>
              แพ็กเกจที่เลือก <span className="text-terracotta">*</span>
            </label>
            <Select
              id="deal-package"
              value={packageType}
              onValueChange={changePackage}
              options={packageOptions}
              className={SELECT}
            />
          </div>
          <div>
            <label htmlFor="deal-channel" className={FORM_LABEL}>
              ช่องทางลูกค้า
            </label>
            <Select
              id="deal-channel"
              name="channel"
              defaultValue={draft.channel}
              options={[...SALES_CHANNELS]}
              className={SELECT}
            />
          </div>
          {!chosenPackage && (
            <div className="sm:col-span-3">
              <label htmlFor="deal-other" className={FORM_LABEL}>
                รายการที่ขาย
              </label>
              <input
                id="deal-other"
                name="pkg"
                type="text"
                defaultValue={findDealPackage(packages, draft) ? "" : draft.pkg}
                placeholder="เช่น เช่าชุดเจ้าสาว"
                className={FORM_FIELD}
              />
            </div>
          )}
          <div>
            <label htmlFor="deal-value" className={FORM_LABEL}>
              ราคาแพ็กเกจสุทธิ (บาท) <span className="text-terracotta">*</span>
            </label>
            <input
              id="deal-value"
              type="number"
              min="0"
              step="any"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={`${FORM_FIELD} font-semibold`}
            />
          </div>
          <div>
            <label htmlFor="deal-paid" className={FORM_LABEL}>
              ยอดชำระ / มัดจำแล้ว (บาท)
            </label>
            <input
              id="deal-paid"
              type="number"
              min="0"
              step="any"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              placeholder="0"
              className={`${FORM_FIELD} font-semibold text-sage`}
            />
            <button
              type="button"
              onClick={() => setPaid(value)}
              className="mt-1 text-[11px] font-medium text-goldDark hover:underline"
            >
              ชำระเต็มจำนวน
            </button>
          </div>
          <div className="sm:pt-5">
            <div className="px-3.5 py-2 rounded-xl bg-ivory border border-sand text-xs">
              <span className="text-taupe">คงเหลือค้างชำระ:</span>
              <div
                className={`text-sm font-bold mt-0.5 ${balance === 0 ? "text-sage" : "text-amberTone"}`}
              >
                {formatBaht(balance)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-cream">
        <h4 className={SECTION_TITLE}>3. วันที่ปิดการขาย &amp; หมายเหตุ</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="deal-date" className={FORM_LABEL}>
              วันที่ปิดการขาย <span className="text-terracotta">*</span>
            </label>
            <input
              id="deal-date"
              name="date"
              type="date"
              min={`${YEAR}-01-01`}
              max={`${YEAR}-12-31`}
              required
              defaultValue={draft.date}
              className={FORM_FIELD}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="deal-note" className={FORM_LABEL}>
              หมายเหตุ (เช่น ส่วนลดพิเศษ, ของแถม)
            </label>
            <textarea
              id="deal-note"
              name="note"
              rows={2}
              defaultValue={draft.note}
              className={`${FORM_FIELD} resize-none`}
            />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => draft.id && onDelete(draft.id, draft.couple)}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
          >
            ลบรายการขายนี้
          </button>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <Dialog.Close className="px-4 py-2 rounded-xl border border-sand text-xs sm:text-sm font-medium text-taupe hover:bg-cream">
            ยกเลิก
          </Dialog.Close>
          <button
            type="submit"
            disabled={saving}
            className="disabled:opacity-60 px-5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-medium shadow-sm"
          >
            บันทึกรายการขาย
          </button>
        </div>
      </div>
    </form>
  );
}
