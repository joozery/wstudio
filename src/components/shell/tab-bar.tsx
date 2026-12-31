import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { MENU } from "./menu";

/** Main menu along the bottom edge, on phones and tablets. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="เมนูหลัก"
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-sand pb-[env(safe-area-inset-bottom)] no-print"
    >
      <ul className="mx-auto max-w-xl h-16 flex">
        {MENU.map((item) => {
          const active = item.href === pathname;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`h-full flex flex-col items-center justify-center gap-1 text-[11px] transition-colors active:opacity-60 ${
                  active ? "text-espresso font-semibold" : "text-taupe"
                }`}
              >
                <span
                  className={`w-14 h-7 rounded-full flex items-center justify-center transition-colors ${
                    active ? "bg-cream text-goldDark" : ""
                  }`}
                >
                  <Icon name={item.icon} className="w-[22px] h-[22px]" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
