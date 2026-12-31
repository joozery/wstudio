"use client";

import { createContext, useContext } from "react";
import type { Admin } from "@/lib/admins";

export const AdminContext = createContext<Admin | null>(null);

/** The signed-in admin. Only usable inside AppShell. */
export function useAdmin() {
  const admin = useContext(AdminContext);
  if (!admin) throw new Error("useAdmin must be used inside AppShell");
  return admin;
}
