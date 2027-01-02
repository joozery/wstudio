import { ActionRow, ImportRow } from "@/components/studio/data-rows";
import { Modal } from "@/components/ui/modal";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
  onExportCsv: () => void;
  onImport: (file: File) => void;
  onClear: () => void;
}

export function SettingsDialog({
  open,
  onClose,
  onExport,
  onExportCsv,
  onImport,
  onClear,
}: SettingsDialogProps) {
  return (
    <Modal
      studio
      open={open}
      onClose={onClose}
      title="จัดการข้อมูลยอดขาย"
      description="สำรอง นำเข้า หรือล้างรายการขาย"
    >
      <div className="p-5 space-y-3 overflow-y-auto">
        <ActionRow
          title="สำรองข้อมูลทั้งหมด (.JSON)"
          description="เก็บทีมเซลล์และรายการขายทั้งปี"
          tag="JSON"
          tagClass="text-goldDark bg-cream"
          onClick={onExport}
        />
        <ActionRow
          title="ส่งออกเป็น Excel (.CSV)"
          description="รายการขายทั้งปีสำหรับฝ่ายบัญชี"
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
          description="ลบดีลตัวอย่างเพื่อเริ่มใช้งานจริง ทีมเซลล์ยังอยู่"
          tag="ล้าง"
          tagClass="text-terracotta bg-terraSoft"
          onClick={onClear}
        />
      </div>
    </Modal>
  );
}
