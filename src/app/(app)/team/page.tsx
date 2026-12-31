import type { Metadata } from "next";
import { TeamApp } from "@/components/team/team-app";

export const metadata: Metadata = { title: "ปฏิทินบริหารคิวทีมงาน — W Studio Wedding" };

export default function Team() {
  return <TeamApp />;
}
