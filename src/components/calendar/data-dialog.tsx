import type { ChangeEvent } from "react";
import { Dialog } from "radix-ui";
import { Icon } from "./icons";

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
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 no-print">
          <Dialog.Content
            onOpenAutoFocus={(e) => {
              // Focus the dialog itself so no button shows a focus ring on open.
              e.preventDefault();
              (e.currentTarget as HTMLElement).focus();
            }}
            onInteractOutside={(e) => e.preventDefault()}
            className="bg-white rounded-2xl border border-sand shadow-2xl w-full max-w-md max-h-full overflow-y-auto focus:outline-none"
          >
            <div className="px-5 py-4 bg-ivory border-b border-sand flex items-center justify-between">
              <div>
                <Dialog.Title className="text-base font-semibold text-espresso">
                  จัดการข้อมูลปฏิทิน 2027
                </Dialog.Title>
                <Dialog.Description className="text-xs text-taupe">
                  สำรองไฟล์ นำเข้าข้อมูล หรือรีเซ็ตเป็นเทมเพลตเริ่มต้น
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="ปิด"
                className="w-8 h-8 rounded-xl hover:bg-cream flex items-center justify-center text-taupe hover:text-espresso"
              >
                <Icon name="close" className="w-5 h-5" strokeWidth={2} />
              </Dialog.Close>
            </div>
            <div className="p-5 space-y-3">
              <button
                type="button"
                onClick={onExport}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-sand hover:bg-ivory transition-colors text-left"
              >
                <div>
                  <div className="text-sm font-medium text-espresso">
                    ดาวน์โหลดไฟล์สำรอง (.JSON)
                  </div>
                  <div className="text-xs text-taupe">
                    เก็บตารางงานและเช็กลิสต์ทั้งหมดไว้ใช้งานข้ามอุปกรณ์
                  </div>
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
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
