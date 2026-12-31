import { useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import type { Booking } from "@/data/bookings";
import { formatBaht, getPayment } from "@/lib/bookings";
import { FORM_LABEL } from "@/components/studio/styles";
import { Modal } from "@/components/ui/modal";

const QUICK_AMOUNTS = [10000, 20000];

interface PaymentDialogProps {
  /** The booking being paid; null keeps the dialog closed. */
  booking: Booking | null;
  onClose: () => void;
  /** Resolves once saved, or once the failure has been reported. */
  onSubmit: (booking: Booking, amount: number) => Promise<void>;
}

export function PaymentDialog({ booking, onClose, onSubmit }: PaymentDialogProps) {
  return (
    <Modal
      studio
      open={booking !== null}
      onClose={onClose}
      title="บันทึกรับชำระเงิน / มัดจำเพิ่ม"
      description={booking ? `${booking.coupleName} (${booking.bookingCode})` : ""}
    >
      {booking && <PaymentForm booking={booking} onSubmit={onSubmit} />}
    </Modal>
  );
}

function PaymentForm({
  booking,
  onSubmit,
}: {
  booking: Booking;
  onSubmit: PaymentDialogProps["onSubmit"];
}) {
  const { price, paid, balance } = getPayment(booking);
  const [amount, setAmount] = useState(balance > 0 ? String(balance) : "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving || !(Number(amount) > 0)) return;
    setSaving(true);
    await onSubmit(booking, Number(amount));
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-9 space-y-4 overflow-y-auto">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-ivory border border-sand">
          <div className="text-[10px] text-taupe">ราคาแพ็กเกจ</div>
          <div className="text-xs sm:text-sm font-bold text-espresso mt-0.5">
            {formatBaht(price)}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-sageSoft border border-sage/20">
          <div className="text-[10px] text-sage">ชำระแล้ว</div>
          <div className="text-xs sm:text-sm font-bold text-sage mt-0.5">{formatBaht(paid)}</div>
        </div>
        <div className="p-2.5 rounded-xl bg-amberSoft border border-amberTone/25">
          <div className="text-[10px] text-amberTone">คงเหลือ</div>
          <div className="text-xs sm:text-sm font-bold text-amberTone mt-0.5">
            {formatBaht(balance)}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="pay-amount" className={FORM_LABEL}>
          จำนวนเงินที่รับชำระเพิ่มครั้งนี้ (บาท)
        </label>
        <input
          id="pay-amount"
          type="number"
          min="1"
          step="1"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-sage/40 text-base font-bold text-sage"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {QUICK_AMOUNTS.map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => setAmount(String(quick))}
              className="px-2.5 py-1 rounded-lg bg-cream hover:bg-sand/70 text-[11px] font-medium text-espresso"
            >
              {`+ ${formatBaht(quick)}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAmount(String(balance))}
            className="px-2.5 py-1 rounded-lg bg-sageSoft hover:bg-sage hover:text-white text-[11px] font-medium text-sage transition-colors"
          >
            ชำระปิดยอดทั้งหมด
          </button>
        </div>
      </div>

      <div className="pt-2 border-t border-cream flex items-center justify-end gap-2">
        <Dialog.Close className="px-4 py-2 rounded-xl border border-sand text-xs font-medium text-taupe hover:bg-cream">
          ยกเลิก
        </Dialog.Close>
        <button
          type="submit"
          disabled={saving}
          className="disabled:opacity-60 px-5 py-2 rounded-xl bg-sage hover:bg-sage/90 text-white text-xs font-medium shadow-sm"
        >
          ยืนยันรับชำระเงิน
        </button>
      </div>
    </form>
  );
}
