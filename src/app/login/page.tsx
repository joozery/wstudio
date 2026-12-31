import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentAdmin, hasAdmins } from "@/server/auth";

export const metadata: Metadata = { title: "เข้าสู่ระบบ — W Studio Wedding" };

export default function LoginPage() {
  return (
    <main className="min-h-dvh flex md:items-center md:justify-center md:p-8">
      <div className="w-full flex flex-col md:max-w-4xl md:min-h-[560px] md:grid md:grid-cols-2 md:rounded-3xl md:border md:border-sand md:shadow-xl md:overflow-hidden">
        <BrandPanel />
        <div className="flex-1 bg-white rounded-t-3xl md:rounded-none -mt-6 md:mt-0 relative px-6 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-10 md:flex md:flex-col md:justify-center">
          <div className="w-full max-w-sm mx-auto">
            <Suspense fallback={<div className="h-80" />}>
              <LoginArea />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}

function BrandPanel() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-cream via-ivory to-sand flex flex-col items-center justify-center text-center px-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-16 md:py-12">
      <svg
        viewBox="0 0 400 400"
        fill="none"
        stroke="#C5A059"
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] max-w-none opacity-30"
      >
        <circle cx="155" cy="200" r="125" />
        <circle cx="245" cy="200" r="125" />
      </svg>
      <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br from-champagne to-goldDark text-white flex items-center justify-center shadow-md">
        <span className="font-editorial text-4xl md:text-5xl font-bold">W</span>
      </div>
      <p className="relative mt-4 font-editorial text-2xl md:text-3xl font-bold tracking-wide text-espresso">
        W STUDIO WEDDING
      </p>
      <p className="relative mt-1 text-xs md:text-sm text-taupe">
        ปฏิทินงาน คิวทีม และจองแพ็กเกจ ในที่เดียว
      </p>
    </div>
  );
}

async function LoginArea() {
  if (await getCurrentAdmin()) redirect("/");
  return <LoginForm setup={!(await hasAdmins())} />;
}
