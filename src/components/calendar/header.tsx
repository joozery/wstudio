import Link from "next/link";
import { AddButton, AppBar, AppBarAction } from "@/components/shell/app-bar";
import { PageHeader } from "@/components/shell/page-header";
import { Icon } from "@/components/ui/icons";
import { PRIMARY_BUTTON } from "@/components/ui/styles";

export type View = "month" | "year" | "roadmap";

const TABS: { view: View; href: string; label: string; short: string }[] = [
  { view: "month", href: "/", label: "รายเดือน", short: "รายเดือน" },
  { view: "year", href: "/?view=year", label: "ภาพรวมทั้งปี", short: "ทั้งปี" },
  { view: "roadmap", href: "/?view=roadmap", label: "แผนบริหาร & เช็กลิสต์", short: "แผนบริหาร" },
];

interface HeaderProps {
  view: View;
  onAdd: () => void;
  onPrint: () => void;
  onOpenData: () => void;
}

export function Header({ view, onAdd, onPrint, onOpenData }: HeaderProps) {
  return (
    <>
      <AppBar
        title="บริหารงาน"
        tabs={TABS.map((tab) => ({ ...tab, active: tab.view === view }))}
      >
        <AppBarAction
          icon={<Icon name="print" />}
          label="พิมพ์ / PDF"
          onClick={onPrint}
        />
        <AppBarAction
          icon={<Icon name="sliders" />}
          label="สำรองข้อมูล / นำเข้าข้อมูล / รีเซ็ต"
          onClick={onOpenData}
        />
      </AppBar>
      <AddButton label="เพิ่มตารางงาน" onClick={onAdd} />
      <PageHeader title="ปฏิทินงาน" description="วางแผนงานบริหาร คิวถ่าย และกลยุทธ์ประจำปี">
        <nav
          aria-label="มุมมองปฏิทิน"
          className="inline-flex bg-cream p-1 rounded-xl border border-sand"
        >
          {TABS.map((tab) => (
            <Link
              key={tab.view}
              href={tab.href}
              aria-current={tab.view === view ? "page" : undefined}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                tab.view === view ? "bg-white text-espresso" : "text-taupe hover:text-espresso"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <button type="button" onClick={onAdd} className={PRIMARY_BUTTON}>
          <Icon name="plus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
          เพิ่มตารางงาน
        </button>
        <button
          type="button"
          onClick={onPrint}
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
      </PageHeader>
    </>
  );
}
