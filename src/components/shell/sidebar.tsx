import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "radix-ui";
import { Icon } from "@/components/ui/icons";
import type { Admin } from "@/lib/admins";
import { BrandMark, BrandName } from "./brand";
import { MENU } from "./menu";
import { useLogout } from "./use-logout";

interface SidebarProps {
  admin: Admin;
  /** Shows icons only; labels move into tooltips. */
  collapsed: boolean;
}

export function Sidebar({ admin, collapsed }: SidebarProps) {
  const pathname = usePathname();
  const logout = useLogout();
  const labelClass = `whitespace-nowrap transition-opacity duration-200 ${collapsed ? "opacity-0" : ""}`;

  return (
    <Tooltip.Provider delayDuration={150}>
      <div className="h-full flex flex-col overflow-hidden bg-white text-espresso border-r border-sand">
        <div className="h-[75px] shrink-0 px-[18px] flex items-center gap-3 border-b border-sand">
          <BrandMark />
          <div className={labelClass} aria-hidden={collapsed}>
            <BrandName />
          </div>
        </div>

        <nav aria-label="เมนูหลัก" className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          <ul className="space-y-1.5">
            {MENU.map((item) => {
              const active = item.href === pathname;
              return (
                <li key={item.href}>
                  <Hint label={item.label} enabled={collapsed}>
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      className={`h-11 px-4 flex items-center gap-3.5 rounded-xl text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-champagne ${
                        active
                          ? "bg-cream text-espresso font-semibold"
                          : "text-taupe hover:bg-ivory hover:text-espresso"
                      }`}
                    >
                      <Icon
                        name={item.icon}
                        className={`w-5 h-5 shrink-0 ${active ? "text-goldDark" : ""}`}
                      />
                      <span className={labelClass}>{item.label}</span>
                    </Link>
                  </Hint>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 p-3 border-t border-sand space-y-1.5">
          <div className="h-12 px-1.5 flex items-center gap-3">
            <Hint label={`${admin.name} (${admin.username})`} enabled={collapsed}>
              <span className="w-10 h-10 shrink-0 rounded-full border border-champagne/60 bg-cream flex items-center justify-center text-sm font-semibold text-goldDark">
                {initial(admin.name)}
              </span>
            </Hint>
            <div className={`min-w-0 flex-1 ${labelClass}`} aria-hidden={collapsed}>
              <p className="text-sm font-medium text-espresso truncate">{admin.name}</p>
              <p className="text-xs text-taupe truncate">{admin.username}</p>
            </div>
          </div>
          <Hint label="ออกจากระบบ" enabled={collapsed}>
            <button
              type="button"
              onClick={logout}
              aria-label="ออกจากระบบ"
              className="w-full h-11 px-4 flex items-center gap-3.5 rounded-xl text-sm text-taupe hover:bg-terraSoft hover:text-terracotta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-champagne"
            >
              <Icon name="logout" className="w-5 h-5 shrink-0" />
              <span className={labelClass}>ออกจากระบบ</span>
            </button>
          </Hint>
        </div>
      </div>
    </Tooltip.Provider>
  );
}

/** First letter of a name, skipping Thai vowels that are written before their consonant. */
const initial = (name: string) => name.match(/[^\sเ-ไ]/u)?.[0].toUpperCase() ?? "?";

function Hint({
  label,
  enabled,
  children,
}: {
  label: string;
  enabled: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root open={enabled ? undefined : false}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={14}
          className="z-50 rounded-lg bg-espresso px-3 py-1.5 text-xs font-medium text-white shadow-lg border border-champagne/40 no-print"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
