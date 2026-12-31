"use client";

import { useState, type ComponentProps, type FormEvent } from "react";
import { Icon, type IconName } from "@/components/ui/icons";
import { LABEL } from "@/components/ui/styles";
import { MIN_PASSWORD_LENGTH } from "@/lib/admins";
import { errorMessage, reloadTo, request } from "@/lib/api";

/** Signs in, or creates the first admin account when `setup` is true. */
export function LoginForm({ setup }: { setup: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (setup && form.password !== form.confirm) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await request("POST", setup ? "/auth/setup" : "/auth/login", form);
      reloadTo("/");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-espresso">
          {setup ? "สร้างผู้ดูแลคนแรก" : "เข้าสู่ระบบ"}
        </h1>
        <p className="text-sm text-taupe mt-1">
          {setup
            ? "ยังไม่มีบัญชีในระบบ บัญชีนี้ใช้เพิ่มผู้ดูแลคนอื่นได้ภายหลัง"
            : "กรอกชื่อผู้ใช้และรหัสผ่านของคุณ"}
        </p>
      </div>
      {setup && (
        <LoginField
          id="name"
          label="ชื่อที่แสดง"
          icon="user"
          maxLength={100}
          autoComplete="name"
        />
      )}
      <LoginField
        id="username"
        label="ชื่อผู้ใช้ (User)"
        icon="user"
        maxLength={60}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <LoginField
        id="password"
        label={setup ? `รหัสผ่าน (อย่างน้อย ${MIN_PASSWORD_LENGTH} ตัว)` : "รหัสผ่าน (Password)"}
        icon="lock"
        type={showPassword ? "text" : "password"}
        minLength={setup ? MIN_PASSWORD_LENGTH : undefined}
        autoComplete={setup ? "new-password" : "current-password"}
        autoCapitalize="none"
      >
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          className="absolute right-0.5 top-0.5 w-11 h-11 rounded-xl flex items-center justify-center text-taupe hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          <Icon name={showPassword ? "eyeOff" : "eye"} className="w-5 h-5" />
        </button>
      </LoginField>
      {setup && (
        <LoginField
          id="confirm"
          label="ยืนยันรหัสผ่าน"
          icon="lock"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
        />
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-terraSoft px-3.5 py-2.5 text-sm text-terracotta">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="w-full h-12 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98] disabled:opacity-60"
      >
        {busy ? "กำลังเข้าสู่ระบบ..." : setup ? "สร้างบัญชี" : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}

interface LoginFieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
  icon: IconName;
}

function LoginField({ id, label, icon, children, ...input }: LoginFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <Icon
          name={icon}
          className="w-5 h-5 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          id={id}
          name={id}
          required
          className="w-full h-12 pl-11 pr-12 rounded-xl border border-sand bg-ivory/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne text-base"
          {...input}
        />
        {children}
      </div>
    </div>
  );
}
