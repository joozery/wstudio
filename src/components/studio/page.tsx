import type { ReactNode } from "react";
import Link from "next/link";
import type { LoadStatus } from "@/lib/remote-store";
import { AddButton, AppBar, AppBarAction, type ViewTab } from "@/components/shell/app-bar";
import { Icon } from "@/components/ui/icons";

const HEADER_BUTTON =
  "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-cream border border-sand text-xs @sm:text-sm font-medium transition-all";

interface StudioPageProps {
  /** Title on phones and tablets, where the studio name is left out. */
  title: string;
  /** Background and text color of the W logo. */
  logoClass: string;
  badge: string;
  alert?: ReactNode;
  description: string;
  tabs: ViewTab[];
  addLabel: string;
  onAdd: () => void;
  /** The page's own button between "add" and "print". */
  action: HeaderActionProps;
  printTooltip: string;
  dataTooltip: string;
  onOpenData: () => void;
  print: { title: string; description: string; subtitle: string };
  footer: { formats: string; label: string };
  status: LoadStatus;
  onRetry: () => void;
  children: ReactNode;
}

/** Header, footer and print title shared by the bookings and team pages. */
export function StudioPage({
  title,
  logoClass,
  badge,
  alert,
  description,
  tabs,
  addLabel,
  onAdd,
  action,
  printTooltip,
  dataTooltip,
  onOpenData,
  print,
  footer,
  status,
  onRetry,
  children,
}: StudioPageProps) {
  return (
    <>
      {/* Outside .studio-page, whose container query would otherwise hold these in place. */}
      <div className="studio-palette contents">
        <AppBar title={title} tabs={tabs}>
          {alert}
          <AppBarAction icon={action.icon} label={action.label} onClick={action.onClick} />
          <AppBarAction
            icon={<Icon name="print" />}
            label="พิมพ์"
            onClick={() => window.print()}
          />
          <AppBarAction icon={<Icon name="sliders" />} label={dataTooltip} onClick={onOpenData} />
        </AppBar>
        <AddButton label={addLabel} onClick={onAdd} />
      </div>
      <div className="studio-page studio-palette flex-1 flex flex-col text-espresso">
        <header className="bg-white/95 backdrop-blur-md border-b border-sand max-lg:hidden sticky top-0 z-20 no-print">
          <div className="max-w-[1520px] mx-auto px-4 @sm:px-6 py-3">
            <div className="flex flex-col @xl:flex-row @xl:items-center @xl:justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-sm shrink-0 ${logoClass}`}
                >
                  <span className="font-editorial text-2xl font-bold tracking-wider">W</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-editorial text-xl @sm:text-2xl font-bold tracking-wide text-espresso leading-none">
                      W STUDIO WEDDING
                    </h1>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-cream text-goldDark border border-sand">
                      {badge}
                    </span>
                    {alert}
                  </div>
                  <p className="text-xs text-taupe mt-1">{description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <nav
                  aria-label="มุมมอง"
                  className="inline-flex bg-cream p-1 rounded-xl border border-sand"
                >
                  {tabs.map((tab) => (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      aria-current={tab.active ? "page" : undefined}
                      className={`px-3 py-1.5 rounded-lg text-xs @sm:text-sm font-medium text-center transition-all ${
                        tab.active ? "bg-white text-espresso" : "text-taupe hover:text-espresso"
                      }`}
                    >
                      {tab.label}
                    </Link>
                  ))}
                </nav>

                <button
                  type="button"
                  onClick={onAdd}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs @sm:text-sm font-medium shadow-sm transition-all active:scale-[0.98]"
                >
                  <Icon name="plus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
                  <span>{addLabel}</span>
                </button>
                <HeaderAction {...action} />
                <button
                  type="button"
                  onClick={() => window.print()}
                  title={printTooltip}
                  aria-label="พิมพ์"
                  className={`${HEADER_BUTTON} text-taupe hover:text-espresso`}
                >
                  <Icon name="print" />
                  <span className="hidden @md:inline">พิมพ์</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenData}
                  title={dataTooltip}
                  aria-label={dataTooltip}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-white hover:bg-cream border border-sand text-taupe hover:text-espresso transition-all"
                >
                  <Icon name="sliders" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="hidden print-only px-4 pb-3 mb-4 border-b-2 border-champagne">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-editorial text-3xl font-bold text-espresso">{print.title}</p>
              <p className="text-xs text-taupe">{print.description}</p>
            </div>
            <div className="text-sm font-semibold text-goldDark">{print.subtitle}</div>
          </div>
        </div>

        {status === "error" && (
          <div className="max-w-[1520px] w-full mx-auto px-4 @sm:px-6 pt-5 no-print">
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-terracotta/30 bg-terraSoft px-4 py-3 text-sm text-terracotta"
            >
              <span>โหลดข้อมูลจากฐานข้อมูลไม่สำเร็จ</span>
              <button type="button" onClick={onRetry} className="font-medium underline">
                ลองใหม่
              </button>
            </div>
          </div>
        )}

        {children}

        <footer className="border-t border-sand bg-white/75 py-4 mt-6 max-lg:hidden no-print">
          <div className="max-w-[1520px] mx-auto px-4 @sm:px-6 flex flex-col @sm:flex-row items-center justify-between gap-2 text-xs text-taupe">
            <div className="flex items-center gap-2">
              <span className="font-editorial font-bold text-espresso text-sm">W STUDIO WEDDING</span>
              <span>·</span>
              <span>{`บันทึกข้อมูลอัตโนมัติในฐานข้อมูล (รองรับ ${footer.formats})`}</span>
            </div>
            <div>{footer.label}</div>
          </div>
        </footer>
      </div>
    </>
  );
}

interface HeaderActionProps {
  icon: ReactNode;
  label: string;
  title?: string;
  onClick: () => void;
  /** Shows only the icon on narrow screens. */
  compact?: boolean;
}

function HeaderAction({ icon, label, title, onClick, compact }: HeaderActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={label}
      className={`${HEADER_BUTTON} text-espresso`}
    >
      {icon}
      <span className={compact ? "hidden @sm:inline" : ""}>{label}</span>
    </button>
  );
}
