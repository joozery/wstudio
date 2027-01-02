import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import {
  BOOKING_STATUSES,
  SHOOT_SLOTS,
  type Booking,
  type BookingData,
} from "@/data/bookings";
import { YEAR } from "@/data/calendar";
import type { Deal } from "@/data/sales";
import { formatBaht, getShoots, nextBookingCode } from "@/lib/bookings";
import { findDealPackage } from "@/lib/sales";
import { CouplePicker } from "@/components/sales/couple-picker";
import { FORM_FIELD, FORM_LABEL, SECTION_TITLE } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { QuotaNotice } from "./quota-notice";

export type BookingDraft = Omit<Booking, "id"> & { id?: string };

const YEAR_RANGE = { min: `${YEAR}-01-01`, max: `${YEAR}-12-31` };
const SELECT = "w-full h-[41px] px-3.5 text-sm";

interface BookingFormProps {
  data: BookingData;
  /** Resolves once saved, or once the failure has been reported. */
  onSave: (booking: BookingDraft) => Promise<void>;
  onDelete: (id: string, coupleName: string) => void;
  onManagePackages: () => void;
}

interface BookingDialogProps extends BookingFormProps {
  /** The booking being added or edited; null keeps the dialog closed. */
  draft: BookingDraft | null;
  onClose: () => void;
}

export function BookingDialog({ draft, onClose, ...form }: BookingDialogProps) {
  const coupleRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      studio
      open={draft !== null}
      onClose={onClose}
      title={draft?.id ? `แก้ไขการจองแพ็กเกจ (${draft.bookingCode})` : "จองคิวลูกค้า"}
      description="บันทึกครั้งเดียว ระบบลงปฏิทินให้อัตโนมัติครบทั้งฟิตติ้ง วันถ่าย วันส่งงาน และวันแต่งจริง"
      size="2xl"
      initialFocus={coupleRef}
    >
      {draft && <BookingForm draft={draft} coupleRef={coupleRef} {...form} />}
    </Modal>
  );
}

function BookingForm({
  draft,
  coupleRef,
  data: { bookings, packages, dailyShootQuota },
  onSave,
  onDelete,
  onManagePackages,
}: BookingFormProps & {
  draft: BookingDraft;
  coupleRef: RefObject<HTMLInputElement | null>;
}) {
  const [coupleName, setCoupleName] = useState(draft.coupleName);
  const [salesAE, setSalesAE] = useState(draft.salesAE);
  const [phone, setPhone] = useState(draft.phone);
  const [lineId, setLineId] = useState(draft.lineId);
  const [packageType, setPackageType] = useState(draft.packageType);
  const [price, setPrice] = useState(String(draft.packagePrice));
  const [deposit, setDeposit] = useState(String(draft.depositPaid));
  const [shootDate, setShootDate] = useState(draft.shootDate);
  const [saving, setSaving] = useState(false);
  const balance = Math.max(0, Number(price) - Number(deposit));

  const packageOptions = packages.map((item) => ({
    value: item.id,
    label: `${item.name} (${formatBaht(item.defaultPrice)})`,
  }));
  if (!packages.some((item) => item.id === packageType)) {
    packageOptions.push({ value: packageType, label: "แพ็กเกจเดิม (ถูกลบออกจากรายการแล้ว)" });
  }

  function changePackage(id: string) {
    setPackageType(id);
    const chosen = packages.find((item) => item.id === id);
    if (chosen) setPrice(String(chosen.defaultPrice));
  }

  function fillFromDeal(deal: Deal, seller?: string) {
    setCoupleName(deal.couple);
    if (seller) setSalesAE(seller);
    if (deal.phone) setPhone(deal.phone);
    if (deal.lineId) setLineId(deal.lineId);
    // A saved booking has its own payments by now, which the deal must not overwrite.
    if (draft.id) return;
    const sold = findDealPackage(packages, deal);
    if (sold) setPackageType(sold.id);
    setPrice(String(deal.dealValue));
    setDeposit(String(deal.paidAmount));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (saving || !coupleName.trim()) return;
    setSaving(true);
    await onSave({
      id: draft.id,
      coupleName: coupleName.trim(),
      bookingCode: value("bookingCode") || nextBookingCode(bookings),
      phone: phone.trim(),
      lineId: lineId.trim(),
      salesAE: salesAE.trim(),
      packageType,
      status: value("status") as Booking["status"],
      packagePrice: Number(price),
      depositPaid: Number(deposit),
      shootDate,
      shootSlot: value("shootSlot") as Booking["shootSlot"],
      studioSet: value("studioSet"),
      fittingDate: value("fittingDate"),
      deliveryDate: value("deliveryDate"),
      weddingDate: value("weddingDate"),
      venue: value("venue"),
      note: value("note"),
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-9 space-y-4 overflow-y-auto flex-1">
      <div className="space-y-3">
        <h4 className={SECTION_TITLE}>1. ข้อมูลคู่บ่าวสาว &amp; ฝ่ายขายผู้ดูแล</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="bk-couple" className={FORM_LABEL}>
                ชื่อคู่บ่าวสาว <span className="text-terracotta">*</span>
              </label>
              <CouplePicker
                onPick={fillFromDeal}
              />
            </div>
            <input
              ref={coupleRef}
              id="bk-couple"
              type="text"
              required
              value={coupleName}
              onChange={(e) => setCoupleName(e.target.value)}
              placeholder="เช่น คุณณิชา - คุณภีม"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="bk-code" className={FORM_LABEL}>
              รหัสใบจอง
            </label>
            <input
              id="bk-code"
              name="bookingCode"
              type="text"
              defaultValue={draft.bookingCode}
              placeholder="WS27-001"
              className={`${FORM_FIELD} bg-ivory/60 focus:bg-white font-medium`}
            />
          </div>
          <div>
            <label htmlFor="bk-phone" className={FORM_LABEL}>
              เบอร์โทรศัพท์
            </label>
            <input
              id="bk-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08x-xxx-xxxx"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="bk-line" className={FORM_LABEL}>
              LINE ID / ช่องทางติดต่อ
            </label>
            <input
              id="bk-line"
              type="text"
              value={lineId}
              onChange={(e) => setLineId(e.target.value)}
              placeholder="@line_id หรือ FB"
              className={FORM_FIELD}
            />
          </div>
          <div>
            <label htmlFor="bk-ae" className={FORM_LABEL}>
              เซลล์ / AE ผู้ดูแล
            </label>
            <input
              id="bk-ae"
              type="text"
              value={salesAE}
              onChange={(e) => setSalesAE(e.target.value)}
              placeholder="เช่น คุณแนน, น้องมายด์"
              className={FORM_FIELD}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-cream">
        <h4 className={SECTION_TITLE}>2. แพ็กเกจ &amp; การชำระเงิน</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="bk-package" className="block text-xs font-medium text-espresso">
                แพ็กเกจที่เลือก <span className="text-terracotta">*</span>
              </label>
              <button
                type="button"
                onClick={onManagePackages}
                className="text-[11px] font-medium text-goldDark hover:underline"
              >
                + แก้ไข/เพิ่มแพ็กเกจ
              </button>
            </div>
            <Select
              id="bk-package"
              value={packageType}
              onValueChange={changePackage}
              options={packageOptions}
              className={SELECT}
            />
          </div>
          <div>
            <label htmlFor="bk-status" className={FORM_LABEL}>
              สถานะการจอง
            </label>
            <Select
              id="bk-status"
              name="status"
              defaultValue={draft.status}
              options={[...BOOKING_STATUSES]}
              className={SELECT}
            />
          </div>
          <div>
            <label htmlFor="bk-price" className={FORM_LABEL}>
              ราคาแพ็กเกจสุทธิ (บาท)
            </label>
            <input
              id="bk-price"
              type="number"
              min="0"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`${FORM_FIELD} font-semibold`}
            />
          </div>
          <div>
            <label htmlFor="bk-deposit" className={FORM_LABEL}>
              ยอดชำระ / มัดจำแล้ว (บาท)
            </label>
            <input
              id="bk-deposit"
              type="number"
              min="0"
              step="1"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              className={`${FORM_FIELD} font-semibold text-sage`}
            />
          </div>
          <div className="flex flex-col justify-end">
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
        <h4 className={SECTION_TITLE}>3. กำหนดการสำคัญปี 2027 (ลงปฏิทินอัตโนมัติ)</h4>
        {shootDate && (
          <QuotaNotice
            date={shootDate}
            others={getShoots(bookings, shootDate).filter((b) => b.id !== draft.id)}
            quota={dailyShootQuota}
          />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="bk-shoot-date" className="block text-xs font-medium text-blush mb-1">
              วันถ่ายพรีเวดดิ้ง / สตูดิโอ (Shoot Date)
            </label>
            <input
              id="bk-shoot-date"
              type="date"
              {...YEAR_RANGE}
              value={shootDate}
              onChange={(e) => setShootDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-blush/40 bg-blushSoft/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blush/35 text-sm"
            />
          </div>
          <div>
            <label htmlFor="bk-shoot-slot" className={FORM_LABEL}>
              รอบเวลาถ่าย &amp; ห้อง/ฉาก
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Select
                id="bk-shoot-slot"
                name="shootSlot"
                defaultValue={draft.shootSlot}
                options={[...SHOOT_SLOTS]}
                className="w-full h-[38px] px-2.5 text-xs"
              />
              <input
                name="studioSet"
                type="text"
                aria-label="ห้อง/ฉาก"
                defaultValue={draft.studioSet}
                placeholder="Set A / เขาใหญ่"
                className="w-full px-2.5 py-2 rounded-xl border border-sand text-xs focus:outline-none focus:ring-2 focus:ring-champagne/40"
              />
            </div>
          </div>
          <div>
            <label htmlFor="bk-fitting-date" className="block text-xs font-medium text-mauve mb-1">
              วันนัดฟิตติ้ง / ลองชุด (Fitting)
            </label>
            <input
              id="bk-fitting-date"
              name="fittingDate"
              type="date"
              {...YEAR_RANGE}
              defaultValue={draft.fittingDate}
              className="w-full px-3.5 py-2 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-mauve/35 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="bk-delivery-date"
              className="block text-xs font-medium text-slateBlue mb-1"
            >
              วันกำหนดส่งไฟล์ / อัลบั้ม (Delivery)
            </label>
            <input
              id="bk-delivery-date"
              name="deliveryDate"
              type="date"
              {...YEAR_RANGE}
              defaultValue={draft.deliveryDate}
              className="w-full px-3.5 py-2 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-slateBlue/35 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="bk-wedding-date"
              className="block text-xs font-medium text-goldDark mb-1"
            >
              วันงานแต่งงานจริง (Wedding Day)
            </label>
            <input
              id="bk-wedding-date"
              name="weddingDate"
              type="date"
              {...YEAR_RANGE}
              defaultValue={draft.weddingDate}
              className="w-full px-3.5 py-2 rounded-xl border border-champagne/50 bg-cream/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 text-sm"
            />
          </div>
          <div>
            <label htmlFor="bk-venue" className={FORM_LABEL}>
              สถานที่จัดงานแต่ง / ธีมสี
            </label>
            <input
              id="bk-venue"
              name="venue"
              type="text"
              defaultValue={draft.venue}
              placeholder="เช่น Capella Bangkok, ธีมแชมเปญ-ขาว"
              className={FORM_FIELD}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="bk-note" className={FORM_LABEL}>
          รายละเอียดเพิ่มเติม / ชุดที่เลือก / ของแถมพิเศษ
        </label>
        <textarea
          id="bk-note"
          name="note"
          rows={2}
          defaultValue={draft.note}
          placeholder="ระบุจำนวนชุด รหัสชุดเจ้าสาว ของแถมกรอบหลุยส์ หรือความต้องการพิเศษของลูกค้า..."
          className={`${FORM_FIELD} resize-none`}
        />
      </div>

      <div className="pt-3 border-t border-cream flex items-center justify-between gap-2">
        {draft.id && (
          <button
            type="button"
            onClick={() => draft.id && onDelete(draft.id, draft.coupleName)}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
          >
            ลบการจองนี้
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
            บันทึกการจอง
          </button>
        </div>
      </div>
    </form>
  );
}
