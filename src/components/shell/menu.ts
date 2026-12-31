import type { IconName } from "@/components/ui/icons";

/** The app's pages, in the sidebar and in the tab bar on phones and tablets. */
export const MENU: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "บริหารงาน", icon: "calendar" },
  { href: "/team", label: "คิวทีมงาน", icon: "team" },
  { href: "/bookings", label: "จองแพ็กเกจ", icon: "camera" },
  { href: "/admins", label: "ผู้ดูแลระบบ", icon: "user" },
];
