import { DEFAULT_SALES_SETTINGS } from "@/data/sales";
import { ActionRow, ImportRow } from "@/components/studio/data-rows";
import { Modal } from "@/components/ui/modal";

interface SettingsDialogProps {
  open: boolean;
  cutoffDay: number;
  onClose: () => void;
  onCutoffDayChange: (day: number) => void;
  onExport: () => void;
  onExportCsv: () => void;
  onImport: (file: File) => void;
  onClear: () => void;
}

export function SettingsDialog({
  open,
  cutoffDay,
  onClose,
  onCutoffDayChange,
  onExport,
  onExportCsv,
  onImport,
  onClear,
}: SettingsDialogProps) {
  /** Saves when leaving the field or pressing Enter, like a normal number field. */
  function commit(input: HTMLInputElement) {
    const day = Math.min(
      31,
      Math.max(1, Math.trunc(Number(input.value)) || DEFAULT_SALES_SETTINGS.cutoffDay),
    );
    input.value = String(day);
    if (day !== cutoffDay) onCutoffDayChange(day);
  }

  return (
    <Modal
      studio
      open={open}
      onClose={onClose}
      title="ตั้งค่าค่าคอมฯ & สำรองข้อมูล"
      description="ปรับรอบตัดยอด และสำรองหรือนำเข้าข้อมูลยอดขาย"
    >
      <div className="p-5 space-y-3 overflow-y-auto">
        <div className="p-3.5 rounded-xl bg-ivory border border-sand flex items-center justify-between gap-3">
          <label htmlFor="cutoff-day">
            <span className="block text-sm font-medium text-espresso">
              วันที่ตัดรอบค่าคอมฯ ประจำเดือน
            </span>
            <span className="block text-xs text-taupe">
              เดือนที่ไม่มีวันที่นี้จะตัดรอบวันสุดท้ายของเดือน
            </span>
          </label>
          <input
            key={cutoffDay}
            id="cutoff-day"
            type="number"
            min="1"
            max="31"
            defaultValue={cutoffDay}
            onBlur={(e) => commit(e.currentTarget)}
            onKeyDown={(e) => e.key === "Enter" && commit(e.currentTarget)}
            className="w-16 px-2.5 py-1.5 rounded-xl border border-sand bg-white text-center font-bold text-espresso"
          />
        </div>
        <ActionRow
          title="สำรองข้อมูลทั้งหมด (.JSON)"
          description="เก็บทีมเซลล์ เรทคอมฯ และรายการขายทั้งปี"
          tag="JSON"
          tagClass="text-goldDark bg-cream"
          onClick={onExport}
        />
        <ActionRow
          title="ส่งออกเป็น Excel (.CSV)"
          description="รายการขายทั้งปีพร้อมค่าคอมฯ สำหรับฝ่ายบัญชี"
          tag="CSV"
          tagClass="text-sage bg-sageSoft"
          onClick={onExportCsv}
        />
        <ImportRow
          title="นำเข้าไฟล์สำรอง (.JSON)"
          description="ใช้ไฟล์จากหน้านี้หรือจากเว็บปฏิทินยอดขายเดิมได้ ข้อมูลปัจจุบันจะถูกแทนที่"
          tag="Import"
          tagClass="text-slateBlue bg-slateSoft"
          onFile={onImport}
        />
        <ActionRow
          title="ล้างรายการขายทั้งหมด"
          description="ลบดีลตัวอย่างเพื่อเริ่มใช้งานจริง ทีมเซลล์และเรทคอมฯ ยังอยู่"
          tag="ล้าง"
          tagClass="text-terracotta bg-terraSoft"
          onClick={onClear}
        />
      </div>
    </Modal>
  );
}
