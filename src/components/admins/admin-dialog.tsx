import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "radix-ui";
import { Modal } from "@/components/ui/modal";
import { FIELD, LABEL, PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/ui/styles";
import { MIN_PASSWORD_LENGTH, type Admin } from "@/lib/admins";
import { errorMessage, request } from "@/lib/api";

export type AdminDialogMode = { type: "add" } | { type: "password"; admin: Admin; isSelf: boolean };

interface AdminDialogProps {
  mode: AdminDialogMode | null;
  onClose: () => void;
  onDone: (message: string) => void;
}

export function AdminDialog({ mode, onClose, onDone }: AdminDialogProps) {
  const firstFieldRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      open={mode !== null}
      onClose={onClose}
      title={mode?.type === "add" ? "เพิ่มผู้ดูแล" : "เปลี่ยนรหัสผ่าน"}
      description={
        mode?.type === "password"
          ? `บัญชี ${mode.admin.username} จะต้องเข้าสู่ระบบใหม่ในอุปกรณ์อื่น`
          : "ผู้ดูแลทุกคนแก้ปฏิทินและจัดการบัญชีได้เท่ากัน"
      }
      initialFocus={firstFieldRef}
    >
      {mode && <AdminForm mode={mode} firstFieldRef={firstFieldRef} onDone={onDone} />}
    </Modal>
  );
}

interface AdminFormProps {
  mode: AdminDialogMode;
  firstFieldRef: RefObject<HTMLInputElement | null>;
  onDone: (message: string) => void;
}

function AdminForm({ mode, firstFieldRef, onDone }: AdminFormProps) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const adding = mode.type === "add";
  const askCurrent = mode.type === "password" && mode.isSelf;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (form.password !== form.confirm) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (mode.type === "add") {
        await request("POST", "/admins", form);
        onDone("เพิ่มผู้ดูแลเรียบร้อยแล้ว");
      } else {
        const username = encodeURIComponent(mode.admin.username);
        await request("PUT", `/admins/${username}/password`, form);
        onDone("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
      }
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
      {adding && (
        <>
          <div>
            <label htmlFor="admin-name" className={LABEL}>
              ชื่อที่แสดง
            </label>
            <input
              ref={firstFieldRef}
              id="admin-name"
              name="name"
              required
              maxLength={100}
              autoComplete="off"
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="admin-username" className={LABEL}>
              ชื่อผู้ใช้ (a-z, 0-9 หรือ . _ -)
            </label>
            <input
              id="admin-username"
              name="username"
              required
              minLength={3}
              maxLength={60}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={FIELD}
            />
          </div>
        </>
      )}
      {askCurrent && (
        <div>
          <label htmlFor="admin-current" className={LABEL}>
            รหัสผ่านปัจจุบัน
          </label>
          <input
            ref={firstFieldRef}
            id="admin-current"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className={FIELD}
          />
        </div>
      )}
      <div>
        <label htmlFor="admin-password" className={LABEL}>
          {`${adding ? "รหัสผ่าน" : "รหัสผ่านใหม่"} (อย่างน้อย ${MIN_PASSWORD_LENGTH} ตัว)`}
        </label>
        <input
          ref={adding || askCurrent ? undefined : firstFieldRef}
          id="admin-password"
          name="password"
          type="password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          className={FIELD}
        />
      </div>
      <div>
        <label htmlFor="admin-confirm" className={LABEL}>
          ยืนยันรหัสผ่าน
        </label>
        <input
          id="admin-confirm"
          name="confirm"
          type="password"
          required
          autoComplete="new-password"
          className={FIELD}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-terracotta">
          {error}
        </p>
      )}
      <div className="pt-3 flex justify-end gap-2 border-t border-cream">
        <Dialog.Close className={SECONDARY_BUTTON}>ยกเลิก</Dialog.Close>
        <button type="submit" disabled={busy} className={PRIMARY_BUTTON}>
          {adding ? "เพิ่มผู้ดูแล" : "บันทึกรหัสผ่าน"}
        </button>
      </div>
    </form>
  );
}
