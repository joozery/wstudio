"use client";

import { useSearchParams } from "next/navigation";
import { SalesApp } from "@/components/sales/sales-app";
import { BookingsApp } from "./bookings-app";
import { getView } from "./tabs";

export function BookingsPage() {
  const view = getView(useSearchParams().get("view"));
  return view === "calendar" ? <BookingsApp /> : <SalesApp view={view} />;
}
