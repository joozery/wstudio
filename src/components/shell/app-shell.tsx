"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { ToastProvider } from "@/components/ui/toast";
import type { Admin } from "@/lib/admins";
import { SIDEBAR_COOKIE } from "@/lib/sidebar";
import { AdminContext } from "./admin-context";
import { Sidebar } from "./sidebar";
import { TabBar } from "./tab-bar";

interface AppShellProps {
  admin: Admin;
  defaultCollapsed: boolean;
  children: ReactNode;
}

export function AppShell({ admin, defaultCollapsed, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    // A cookie lets the server render the right width straight away.
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <ToastProvider>
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-[width] duration-200 no-print ${collapsed ? "w-[76px]" : "w-64"}`}
      >
        <Sidebar admin={admin} collapsed={collapsed} />
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "ขยายเมนู" : "พับเมนู"}
          title={collapsed ? "ขยายเมนู" : "พับเมนู"}
          className="absolute top-[61px] -right-3.5 w-7 h-7 rounded-full border border-sand bg-white text-goldDark shadow-sm flex items-center justify-center hover:bg-cream transition-colors"
        >
          <Icon
            name="left"
            strokeWidth={2.2}
            className={`${collapsed ? "rotate-180 " : ""}w-3.5 h-3.5 transition-transform duration-200`}
          />
        </button>
      </aside>

      <div
        className={`app-content min-h-dvh flex flex-col max-lg:pb-[calc(9rem+env(safe-area-inset-bottom))] transition-[padding] duration-200 ${collapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}
      >
        <AdminContext value={admin}>{children}</AdminContext>
      </div>
      <TabBar />
    </ToastProvider>
  );
}
