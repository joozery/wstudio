import type { ChangeEvent } from "react";

const ROW =
  "w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-sand hover:bg-ivory transition-colors text-left";

interface RowProps {
  title: string;
  description: string;
  tag: string;
  tagClass: string;
}

function RowContent({ title, description, tag, tagClass }: RowProps) {
  return (
    <>
      <span className="block">
        <span className="block text-sm font-medium text-espresso">{title}</span>
        <span className="block text-xs text-taupe">{description}</span>
      </span>
      <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg ${tagClass}`}>{tag}</span>
    </>
  );
}

export function ActionRow({ onClick, ...row }: RowProps & { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={ROW}>
      <RowContent {...row} />
    </button>
  );
}

export function ImportRow({ onFile, ...row }: RowProps & { onFile: (file: File) => void }) {
  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onFile(file);
  }
  return (
    <label className={`${ROW} cursor-pointer`}>
      <RowContent {...row} />
      <input type="file" accept=".json" onChange={handleFile} className="hidden" />
    </label>
  );
}

export function ResetRow({ description, onClick }: { description: string; onClick: () => void }) {
  return (
    <div className="pt-2 border-t border-cream">
      <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-terracotta/30 bg-terraSoft/40 hover:bg-terraSoft transition-colors text-left"
      >
        <span className="block">
          <span className="block text-sm font-medium text-terracotta">
            รีเซ็ตกลับเป็นข้อมูลตัวอย่างเริ่มต้น
          </span>
          <span className="block text-xs text-taupe">{description}</span>
        </span>
        <span className="text-xs font-semibold text-terracotta">Reset</span>
      </button>
    </div>
  );
}
