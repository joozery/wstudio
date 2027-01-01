import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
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
    <div className="relative overflow-hidden bg-brand flex flex-col items-center justify-center text-center px-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-16 md:py-12">
      <svg
        viewBox="0 0 400 400"
        fill="none"
        stroke="#ffffff"
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] max-w-none opacity-15"
      >
        <circle cx="155" cy="200" r="125" />
        <circle cx="245" cy="200" r="125" />
      </svg>
      <Image
        src="/logo.svg"
        alt="W Studio Wedding"
        width={1104}
        height={604}
        priority
        className="relative w-56 md:w-72 h-auto"
      />
      <p className="relative mt-5 text-xs md:text-sm text-white">
        ปฏิทินงาน คิวทีม และจองแพ็กเกจ ในที่เดียว
      </p>
    </div>
  );
}

async function LoginArea() {
  if (await getCurrentAdmin()) redirect("/");
  return <LoginForm setup={!(await hasAdmins())} />;
}
