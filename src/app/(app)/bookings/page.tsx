import type { Metadata } from "next";
import { BookingsApp } from "@/components/bookings/bookings-app";

export const metadata: Metadata = { title: "ปฏิทินจองแพ็กเกจ & คิวถ่ายงาน — W Studio Wedding" };

export default function Bookings() {
  return <BookingsApp />;
}
