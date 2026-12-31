import type { Booking } from "@/data/bookings";
import { formatShortDate } from "@/lib/bookings";

/** Tells whether the day still has room for this shoot. */
export function QuotaNotice({ date, others, quota }: { date: string; others: Booking[]; quota: number }) {
  const count = others.length;
  const box = "px-3.5 py-2.5 rounded-xl border text-xs";
  const day = `วันที่ ${formatShortDate(date)}`;
  if (count >= quota) {
    return (
      <div className={`${box} border-terracotta/35 bg-terraSoft text-terracotta`}>
        <strong>แจ้งเตือนคิวถ่ายเต็ม!</strong>
        {` ${day} มีคิวถ่ายแล้ว ${count}/${quota} คิว (${others.map((b) => b.coupleName).join(", ")}) — คุณยังสามารถบันทึกเป็นคิวเสริมพิเศษได้`}
      </div>
    );
  }
  if (count > 0) {
    return (
      <div className={`${box} border-amberTone/30 bg-amberSoft text-amberTone`}>
        {`${day} มีคิวถ่ายอยู่แล้ว ${count}/${quota} คิว — ยังสามารถรับคิวนี้เพิ่มได้ (เหลือว่าง ${quota - count} คิว)`}
      </div>
    );
  }
  return (
    <div className={`${box} border-sage/30 bg-sageSoft text-sage`}>
      {`${day} ว่างเต็มโควตา (0/${quota} คิว) พร้อมรับจองทันที`}
    </div>
  );
}
