import Link from "next/link";
import { SALES_TABS, type SalesView } from "@/components/bookings/tabs";

export function SalesNav({ view }: { view: SalesView }) {
  return (
    <nav
      aria-label="มุมมองยอดขาย"
      className="flex @sm:inline-flex bg-white p-1 rounded-xl border border-sand shadow-sm no-print"
    >
      {SALES_TABS.map((tab) => (
        <Link
          key={tab.view}
          href={tab.href}
          aria-current={tab.view === view ? "page" : undefined}
          className={`flex-1 whitespace-nowrap px-3 @sm:px-4 py-2 rounded-lg text-xs @sm:text-sm font-medium text-center transition-colors ${
            tab.view === view ? "bg-espresso text-white" : "text-taupe hover:text-espresso"
          }`}
        >
          <span className="sm:hidden">{tab.short}</span>
          <span className="max-sm:hidden">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
