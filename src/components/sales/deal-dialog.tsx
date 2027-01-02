import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { YEAR } from "@/data/calendar";
import {
  MAX_RATE,
  PAYOUT_STATUSES,
  SALES_CHANNELS,
  type Deal,
  type SalesData,
} from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { commissionBase, getCommission, nextDealCode } from "@/lib/sales";
import type { Draft } from "@/lib/sales-store";
import { FORM_FIELD, FORM_LABEL, SECTION_TITLE } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

const SELECT = "w-full h-[38px] px-3.5 text-sm";

interface DealFormProps {
  data: SalesData;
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
      title={draft?.id ? `แก้ไขรายการขาย (${draft.code})` : "บันทึกยอดขาย & คำนวณค่าคอมมิชชัน"}
      description="ระบบคำนวณค่าคอมมิชชันของเซลล์ให้อัตโนมัติตามฐานที่เลือกไว้"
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
  data: { salespeople, deals, commBasis },
  onSave,
  onDelete,
}: DealFormProps & { draft: Draft<Deal>; coupleRef: RefObject<HTMLInputElement | null> }) {
  const [spId, setSpId] = useState(draft.spId);
  const [value, setValue] = useState(draft.id ? String(draft.dealValue) : "");
  const [paid, setPaid] = useState(draft.id ? String(draft.paidAmount) : "");
  const [rate, setRate] = useState(String(draft.rate));
  const [saving, setSaving] = useState(false);

  const amounts = { dealValue: Number(value), paidAmount: Number(paid), rate: Number(rate) };

  const sellerOptions = salespeople.map((person) => ({
    value: person.id,
    label: `${person.name} (คอมฯ ${person.baseRate}%)`,
  }));
  if (!salespeople.some((person) => person.id === spId)) {
    sellerOptions.push({ value: spId, label: "เซลล์เดิม (ถูกลบแล้ว)" });
  }

  function changeSeller(id: string) {
    setSpId(id);
    const person = salespeople.find((other) => other.id === id);
    if (person) setRate(String(person.baseRate));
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
      pkg: text("pkg"),
      channel: text("channel") as Deal["channel"],
      payoutStatus: text("payoutStatus") as Deal["payoutStatus"],
      note: text("note"),
      ...amounts,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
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
        <div>
          <label htmlFor="deal-seller" className={FORM_LABEL}>
            เซลล์ผู้ปิดการขาย
          </label>
          <Select
            id="deal-seller"
            value={spId}
            onValueChange={changeSeller}
            options={sellerOptions}
            className={SELECT}
          />
        </div>
        <div>
          <label htmlFor="deal-code" className={FORM_LABEL}>
            รหัสดีล / ใบจอง
          </label>
          <input
            id="deal-code"
            name="code"
            type="text"
            defaultValue={draft.code}
            placeholder="SL27-001"
            className={FORM_FIELD}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="deal-couple" className={FORM_LABEL}>
            ชื่อคู่บ่าวสาว / ลูกค้า <span className="text-terracotta">*</span>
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
        <div className="sm:col-span-2">
          <label htmlFor="deal-package" className={FORM_LABEL}>
            แพ็กเกจ / รายการที่ขายได้
          </label>
          <input
            id="deal-package"
            name="pkg"
            type="text"
            defaultValue={draft.pkg}
            placeholder="เช่น All-Inclusive Royal"
            className={FORM_FIELD}
          />
        </div>
        <div>
          <label htmlFor="deal-payout" className={FORM_LABEL}>
            สถานะจ่ายค่าคอมฯ
          </label>
          <Select
            id="deal-payout"
            name="payoutStatus"
            defaultValue={draft.payoutStatus}
            options={[...PAYOUT_STATUSES]}
            className={SELECT}
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-ivory border border-sand space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className={SECTION_TITLE}>มูลค่าการขาย &amp; ค่าคอมมิชชัน</h4>
          <span className="text-[11px] text-taupe">
            {commBasis === "collected" ? "คำนวณจากยอดรับเงินจริง" : "คำนวณจากยอดขายสุทธิ"}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
          <div>
            <label htmlFor="deal-value" className={FORM_LABEL}>
              ยอดขายสุทธิ (บาท) <span className="text-terracotta">*</span>
            </label>
            <input
              id="deal-value"
              type="number"
              min="0"
              step="any"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="เช่น 45000"
              className={`${FORM_FIELD} font-semibold`}
            />
          </div>
          <div>
            <label htmlFor="deal-paid" className={FORM_LABEL}>
              รับเงินจริง / มัดจำ (บาท)
            </label>
            <input
              id="deal-paid"
              type="number"
              min="0"
              step="any"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              placeholder="เช่น 20000"
              className={`${FORM_FIELD} font-semibold text-sage`}
            />
            <button
              type="button"
              onClick={() => setPaid(value)}
              className="mt-1 text-[11px] font-medium text-goldDark hover:underline"
            >
              ชำระเต็มเท่ายอดขาย
            </button>
          </div>
          <div>
            <label htmlFor="deal-rate" className={FORM_LABEL}>
              เรทคอมฯ ดีลนี้ (%)
            </label>
            <input
              id="deal-rate"
              type="number"
              min="0"
              max={MAX_RATE}
              step="any"
              required
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className={`${FORM_FIELD} font-semibold`}
            />
            <p className="mt-1 text-[11px] text-taupe">ดึงเรทของเซลล์มาให้ แก้เฉพาะดีลได้</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-sand text-xs">
          <span className="text-taupe">ค่าคอมมิชชันสำหรับดีลนี้</span>
          <strong className="text-sm text-sage">
            {`${formatBaht(getCommission(amounts, commBasis))} (${amounts.rate}% ของ ${formatBaht(commissionBase(amounts, commBasis))})`}
          </strong>
        </div>
      </div>

      <div>
        <label htmlFor="deal-note" className={FORM_LABEL}>
          หมายเหตุ (เช่น ส่วนลดพิเศษ, แชร์คอมฯ, ของแถม)
        </label>
        <textarea
          id="deal-note"
          name="note"
          rows={2}
          defaultValue={draft.note}
          className={`${FORM_FIELD} resize-none`}
        />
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
