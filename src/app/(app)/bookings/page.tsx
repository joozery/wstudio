import type { Metadata } from "next";
import { BookingsPage } from "@/components/bookings/bookings-page";

export const metadata: Metadata = { title: "ปฏิทินจองแพ็กเกจ & คิวถ่ายงาน — W Studio Wedding" };

export default function Bookings() {
  return <BookingsPage />;
}
