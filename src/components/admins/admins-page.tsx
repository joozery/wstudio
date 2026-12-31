"use client";

import { useCallback, useEffect, useState } from "react";
import { AddButton, AppBar } from "@/components/shell/app-bar";
import { PageHeader } from "@/components/shell/page-header";
import { useAdmin } from "@/components/shell/admin-context";
import { useLogout } from "@/components/shell/use-logout";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icons";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/ui/styles";
import { useToast } from "@/components/ui/toast";
import type { Admin } from "@/lib/admins";
import { errorMessage, request } from "@/lib/api";
import { AdminDialog, type AdminDialogMode } from "./admin-dialog";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });

export function AdminsPage() {
  const me = useAdmin();
  const logout = useLogout();
  const showToast = useToast();
  const [admins, setAdmins] = useState<Admin[] | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<AdminDialogMode | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const load = useCallback(
    () =>
      request<Admin[]>("GET", "/admins").then(
        (list) => {
          setAdmins(list);
          setError("");
        },
        (err) => setError(errorMessage(err)),
      ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  function askDelete(admin: Admin) {
    setConfirm({
      title: "ลบผู้ดูแล",
      message: `${admin.name} (${admin.username}) จะเข้าใช้ระบบไม่ได้ทันที ต้องการลบหรือไม่?`,
      onConfirm: async () => {
        try {
          await request("DELETE", `/admins/${encodeURIComponent(admin.username)}`);
          showToast("ลบผู้ดูแลเรียบร้อยแล้ว");
          await load();
        } catch (err) {
          showToast(errorMessage(err));
        }
      },
    });
  }

  return (
    <>
      <AppBar title="ผู้ดูแลระบบ" />
      <AddButton label="เพิ่มผู้ดูแล" onClick={() => setDialog({ type: "add" })} />
      <PageHeader title="ผู้ดูแลระบบ" description="บัญชีที่เข้าใช้และแก้ไขปฏิทินได้">
        <button type="button" onClick={() => setDialog({ type: "add" })} className={PRIMARY_BUTTON}>
          <Icon name="plus" className="w-4 h-4 text-champagne" strokeWidth={2.2} />
          เพิ่มผู้ดูแล
        </button>
      </PageHeader>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-terracotta/30 bg-terraSoft px-4 py-3 text-sm text-terracotta"
          >
            <span>{error}</span>
            <button type="button" onClick={load} className="font-medium underline">
              ลองใหม่
            </button>
          </div>
        )}
        {admins && (
          <ul className="bg-white rounded-2xl border border-sand shadow-sm divide-y divide-cream">
            {admins.map((admin) => {
              const isSelf = admin.username === me.username;
              return (
                <li
                  key={admin.username}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-espresso break-words">
                      {admin.name}
                      {isSelf && (
                        <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-cream text-goldDark">
                          คุณ
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-taupe mt-0.5 break-all">
                      {`${admin.username} · เพิ่มเมื่อ ${formatDate(admin.createdAt)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDialog({ type: "password", admin, isSelf })}
                      className={SECONDARY_BUTTON}
                    >
                      เปลี่ยนรหัสผ่าน
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => askDelete(admin)}
                        className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-terracotta hover:bg-terraSoft transition-colors"
                      >
                        ลบ
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          onClick={logout}
          className="lg:hidden mt-5 w-full h-12 rounded-2xl border border-sand bg-white shadow-sm flex items-center justify-center gap-2 text-sm font-medium text-terracotta active:bg-terraSoft"
        >
          <Icon name="logout" className="w-5 h-5" />
          ออกจากระบบ
        </button>
      </main>

      <AdminDialog
        mode={dialog}
        onClose={() => setDialog(null)}
        onDone={(message) => {
          setDialog(null);
          showToast(message);
          void load();
        }}
      />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
