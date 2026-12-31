import type { ChangeEvent } from "react";
import { Modal } from "@/components/ui/modal";

interface DataDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
}

export function DataDialog({ open, onClose, onExport, onImport, onReset }: DataDialogProps) {
  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onImport(file);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="จัดการข้อมูลปฏิทิน 2027"
      description="สำรองไฟล์ นำเข้าข้อมูล หรือรีเซ็ตเป็นเทมเพลตเริ่มต้น"
    >
      <div className="p-5 space-y-3 overflow-y-auto">
        <button
          type="button"
          onClick={onExport}
          className="w-full flex items-center justify-between p-3.5 rounded-xl border border-sand hover:bg-ivory transition-colors text-left"
        >
          <div>
            <div className="text-sm font-medium text-espresso">ดาวน์โหลดไฟล์สำรอง (.JSON)</div>
            <div className="text-xs text-taupe">เก็บตารางงานและเช็กลิสต์ทั้งหมดไว้ใช้งานข้ามอุปกรณ์</div>
          </div>
          <span className="text-xs font-semibold text-goldDark px-2.5 py-1 rounded-lg bg-cream">
            Export
          </span>
        </button>

        <label className="w-full flex items-center justify-between p-3.5 rounded-xl border border-sand hover:bg-ivory transition-colors cursor-pointer">
          <div>
            <div className="text-sm font-medium text-espresso">นำเข้าไฟล์สำรอง (.JSON)</div>
            <div className="text-xs text-taupe">อัปโหลดไฟล์ที่เคย Export ไว้ก่อนหน้า</div>
          </div>
          <span className="text-xs font-semibold text-sage px-2.5 py-1 rounded-lg bg-sageSoft">
            Import
          </span>
          <input type="file" accept=".json" onChange={handleFile} className="hidden" />
        </label>

        <div className="pt-2 border-t border-cream">
          <button
            type="button"
            onClick={onReset}
            className="w-full flex items-center justify-between p-3.5 rounded-xl border border-terracotta/30 bg-terraSoft/40 hover:bg-terraSoft transition-colors text-left"
          >
            <div>
              <div className="text-sm font-medium text-terracotta">
                รีเซ็ตกลับเป็นเทมเพลตเริ่มต้น
              </div>
              <div className="text-xs text-taupe">
                ล้างการแก้ไขทั้งหมดและโหลดตารางมาตรฐาน W Studio 2027 ใหม่
              </div>
            </div>
            <span className="text-xs font-semibold text-terracotta">Reset</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
