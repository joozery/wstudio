import { useEffect, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { Icon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { PRIMARY_BUTTON } from "@/components/ui/styles";

/** Printable width of a landscape A4 page with 10 mm margins, in CSS pixels. */
const SHEET_WIDTH = 1047;

const PAGE_STYLE = `@page {
  size: A4 landscape;
  margin: 10mm;
  @bottom-right { content: counter(page) " / " counter(pages); font-size: 8pt; color: #6d635b; }
}`;

interface PrintDialogProps {
  open: boolean;
  onClose: () => void;
  /** Uses the tones of the bookings and team pages. */
  studio?: boolean;
  /** False while there is no data to print. */
  ready: boolean;
  options: SelectOption[];
  /** The option that matches what is on screen. */
  current: string;
  /** Renders the sheet of an option. */
  children: (option: string) => ReactNode;
}

/**
 * Preview of what will be printed. The browser's own print command (Ctrl/Cmd+P) prints the
 * current option without opening it.
 */
export function PrintDialog({
  open,
  onClose,
  studio = false,
  ready,
  options,
  current,
  children,
}: PrintDialogProps) {
  const [choice, setChoice] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);
  const option = choice ?? current;

  useEffect(() => {
    // The sheet must be on the page before the browser takes its copy.
    const start = () => flushSync(() => setPrinting(true));
    const end = () => setPrinting(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);

  const sheet = (open || printing) && ready ? children(option) : null;

  return (
    <>
      <Modal
        studio={studio}
        open={open}
        onClose={() => {
          setChoice(null);
          onClose();
        }}
        size="6xl"
        title="ตัวอย่างก่อนพิมพ์"
        description="กระดาษ A4 แนวนอน · เลือกปลายทางเป็น PDF เพื่อบันทึกเป็นไฟล์ได้"
      >
        <div className="px-5 py-3 border-b border-sand flex items-center gap-2 shrink-0">
          <Select
            value={option}
            onValueChange={setChoice}
            options={options}
            aria-label="ข้อมูลที่ต้องการพิมพ์"
            className="flex-1 min-w-0 sm:max-w-sm h-11 px-3 text-sm"
          />
          <button
            type="button"
            disabled={!sheet}
            onClick={() => window.print()}
            className={`${PRIMARY_BUTTON} h-11 shrink-0 ml-auto`}
          >
            <Icon name="print" />
            พิมพ์ / PDF
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto bg-cream p-3 sm:p-5">
          {sheet ? (
            <div ref={fitSheet}>
              <div className="print-sheet bg-white shadow-md p-9">{sheet}</div>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-taupe">ยังโหลดข้อมูลไม่เสร็จ</p>
          )}
        </div>
      </Modal>
      {sheet &&
        createPortal(
          <div className={studio ? "print-root studio-palette" : "print-root"}>
            <style>{PAGE_STYLE}</style>
            <div className="print-sheet">{sheet}</div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** Shrinks the preview to the width of the dialog, so it looks the same as on paper. */
function fitSheet(frame: HTMLDivElement | null) {
  if (!frame) return;
  const sheet = frame.firstElementChild as HTMLElement;
  const padding = 72;
  sheet.style.width = `${SHEET_WIDTH + padding}px`;
  const observer = new ResizeObserver(() => {
    sheet.style.zoom = String(Math.min(1, frame.clientWidth / (SHEET_WIDTH + padding)));
  });
  observer.observe(frame);
  return () => observer.disconnect();
}
