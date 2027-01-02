"use client";

import { useSearchParams } from "next/navigation";
import { SalesApp } from "@/components/sales/sales-app";
import { BookingsApp } from "./bookings-app";
import { getSalesView, getView } from "./tabs";

export function BookingsPage() {
  const param = useSearchParams().get("view");
  const salesView = getSalesView(param);
  return salesView ? <SalesApp view={salesView} /> : <BookingsApp view={getView(param)} />;
}
