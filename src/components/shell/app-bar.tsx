import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";

export interface ViewTab {
  href: string;
  label: string;
  /** Fits a third of a phone screen. */
  short: string;
  active: boolean;
}

interface AppBarProps {
  title: string;
  tabs?: ViewTab[];
  /** Buttons on the right. */
  children?: ReactNode;
}

/** Page title bar on phones and tablets; larger screens have their own page headers. */
export function AppBar({ title, tabs, children }: AppBarProps) {
  return (
    <header className="lg:hidden sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-sand pt-[env(safe-area-inset-top)] no-print">
      <div className="h-14 pl-4 pr-2 sm:pl-6 sm:pr-4 flex items-center gap-2">
        <h1 className="text-lg sm:text-xl font-semibold text-espresso whitespace-nowrap mr-auto">
          {title}
        </h1>
        {children}
      </div>
      {tabs && (
        <nav aria-label="มุมมอง" className="px-4 sm:px-6 pb-2.5">
          <div className="flex bg-cream p-1 rounded-xl">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={tab.active ? "page" : undefined}
                className={`flex-1 py-2 rounded-lg text-[13px] sm:text-sm font-medium text-center whitespace-nowrap transition-colors ${
                  tab.active ? "bg-white text-espresso shadow-sm" : "text-taupe"
                }`}
              >
                {tab.short}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

interface AppBarActionProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}

export function AppBarAction({ icon, label, onClick }: AppBarActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-taupe active:bg-cream transition-colors [&_svg]:w-[22px] [&_svg]:h-[22px]"
    >
      {icon}
    </button>
  );
}

/** Floating "add" button above the tab bar. */
export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="lg:hidden fixed right-4 sm:right-6 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 h-14 min-w-14 sm:px-5 rounded-full bg-espresso text-white shadow-lg flex items-center justify-center gap-2 text-sm font-medium active:scale-95 transition-transform no-print"
    >
      <Icon name="plus" className="w-6 h-6 text-champagne" strokeWidth={2.2} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
