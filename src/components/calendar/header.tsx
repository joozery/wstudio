import { Tabs } from "radix-ui";
import { Icon } from "./icons";

const TABS = [
  { value: "month", label: "รายเดือน" },
  { value: "year", label: "ภาพรวมทั้งปี" },
  { value: "roadmap", label: "แผนบริหาร & เช็กลิสต์" },
];

interface HeaderProps {
  onAdd: () => void;
  onOpenData: () => void;
}

export function Header({ onAdd, onOpenData }: HeaderProps) {
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-sand sticky top-0 z-30 no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-champagne to-goldDark text-white flex items-center justify-center shadow-sm shrink-0">
                <span className="font-editorial text-2xl font-bold tracking-wider">W</span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-editorial text-xl sm:text-2xl font-bold tracking-wide text-espresso leading-tight">
                    W STUDIO WEDDING
                  </h1>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-cream text-goldDark border border-sand">
                    MANAGER EDITION · 2027 (พ.ศ. 2570)
                  </span>
                </div>
                <p className="text-xs text-taupe mt-0.5">
                  ระบบปฏิทินวางแผนงานบริหาร สตูดิโอ คิวถ่ายพรีเวดดิ้ง และกลยุทธ์ประจำปี
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tabs.List
              aria-label="มุมมองปฏิทิน"
              className="inline-flex bg-cream p-1 rounded-xl border border-sand"
            >
              {TABS.map((tab) => (
                <Tabs.Trigger
                  key={tab.value}
                  value={tab.value}
                  className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-espresso data-[state=inactive]:text-taupe data-[state=inactive]:hover:text-espresso"
                >
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-medium shadow-sm transition-all active:scale-[0.98]"
            >
              <Icon name="plus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
              <span>เพิ่มตารางงาน</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              title="พิมพ์ปฏิทินหรือบันทึกเป็น PDF"
              aria-label="พิมพ์ / PDF"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-cream border border-sand text-espresso text-xs sm:text-sm font-medium transition-all"
            >
              <Icon name="print" className="w-4 h-4 text-taupe" />
              <span className="hidden sm:inline">พิมพ์ / PDF</span>
            </button>

            <button
              type="button"
              onClick={onOpenData}
              title="สำรองข้อมูล / นำเข้าข้อมูล / รีเซ็ต"
              aria-label="สำรองข้อมูล / นำเข้าข้อมูล / รีเซ็ต"
              className="inline-flex items-center justify-center p-2 rounded-xl bg-white hover:bg-cream border border-sand text-taupe hover:text-espresso transition-all"
            >
              <Icon name="sliders" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
