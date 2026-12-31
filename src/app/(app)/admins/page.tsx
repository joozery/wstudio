import type { Metadata } from "next";
import { AdminsPage } from "@/components/admins/admins-page";

export const metadata: Metadata = { title: "ผู้ดูแลระบบ — W Studio Wedding" };

export default function Admins() {
  return <AdminsPage />;
}
