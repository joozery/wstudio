import { DEFAULT_QUOTA, MAX_QUOTA } from "@/data/bookings";
import { ActionRow, ImportRow, ResetRow } from "@/components/studio/data-rows";
import { Modal } from "@/components/ui/modal";

interface DataDialogProps {
  open: boolean;
  quota: number;
  onClose: () => void;
  onQuotaChange: (quota: number) => void;
  onManagePackages: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
}

export function DataDialog({
  open,
  quota,
  onClose,
  onQuotaChange,
  onManagePackages,
  onExportCsv,
  onExportJson,
  onImport,
  onReset,
}: DataDialogProps) {
  /** Saves when leaving the field or pressing Enter, like a normal number field. */
  function commitQuota(input: HTMLInputElement) {
    const value = Math.min(
      MAX_QUOTA,
      Math.max(1, Math.trunc(Number(input.value)) || DEFAULT_QUOTA),
    );
    input.value = String(value);
    if (value !== quota) onQuotaChange(value);
  }

  return (
    <Modal
      studio
      open={open}
      onClose={onClose}
      title="ตั้งค่าโควตาสตูดิโอ & สำรองข้อมูล"
      description="ปรับจำนวนคิวถ่ายสูงสุดต่อวัน และส่งออกข้อมูลลูกค้า"
    >
      <div className="p-5 space-y-3 overflow-y-auto">
        <div className="p-3.5 rounded-xl bg-ivory border border-sand flex items-center justify-between gap-3">
          <label htmlFor="daily-quota">
            <span className="block text-sm font-medium text-espresso">
              โควตาคิวถ่ายสูงสุดต่อวัน
            </span>
            <span className="block text-xs text-taupe">แจ้งเตือนเมื่อรับคิวถ่ายลูกค้าครบโควตา</span>
          </label>
          <input
            key={quota}
            id="daily-quota"
            type="number"
            min="1"
            max={MAX_QUOTA}
            defaultValue={quota}
            onBlur={(e) => commitQuota(e.currentTarget)}
            onKeyDown={(e) => e.key === "Enter" && commitQuota(e.currentTarget)}
            className="w-16 px-2.5 py-1.5 rounded-xl border border-sand bg-white text-center font-bold text-espresso"
          />
        </div>
        <ActionRow
          title="จัดการรายชื่อแพ็กเกจ & ราคามาตรฐาน"
          description="แก้ไขชื่อแพ็กเกจ ราคา รายละเอียด หรือเพิ่มแพ็กเกจใหม่"
          tag="แก้ไข"
          tagClass="text-goldDark bg-cream"
          onClick={onManagePackages}
        />
        <ActionRow
          title="ส่งออกตารางลูกค้าเป็น Excel (.CSV)"
          description="เปิดใน Microsoft Excel / Google Sheets เพื่อสรุปยอดขาย"
          tag="CSV"
          tagClass="text-sage bg-sageSoft"
          onClick={onExportCsv}
        />
        <ActionRow
          title="สำรองข้อมูลทั้งหมด (.JSON)"
          description="เก็บบันทึกแพ็กเกจและการจองลูกค้าทั้งหมดไว้ย้ายเครื่อง"
          tag="JSON"
          tagClass="text-goldDark bg-cream"
          onClick={onExportJson}
        />
        <ImportRow
          title="นำเข้าไฟล์สำรอง (.JSON)"
          description="กู้คืนข้อมูลจากไฟล์ .JSON ที่สำรองไว้ก่อนหน้า"
          tag="Import"
          tagClass="text-slateBlue bg-slateSoft"
          onFile={onImport}
        />
        <ResetRow
          description="ล้างการแก้ไขและโหลดข้อมูลตัวอย่าง W Studio 2027 ใหม่"
          onClick={onReset}
        />
      </div>
    </Modal>
  );
}
