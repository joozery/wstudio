import type { TeamData } from "@/data/team";
import { getDepartments, getJobTypes } from "@/lib/team";
import type { LabelKind } from "@/lib/team-store";
import {
  NameDialog,
  type NameDialogProps,
  type NameDraft,
  type NameText,
} from "@/components/studio/name-dialog";

interface LabelText extends NameText {
  /** All names in use, built-in ones included. */
  existing: (data: TeamData) => { id: string; label: string }[];
}

export const LABEL_TEXT: Record<LabelKind, LabelText> = {
  departments: {
    noun: "แผนก",
    description: "ใช้จัดกลุ่มรายชื่อทีมงานและตารางคิว",
    placeholder: "เช่น ทีมตัดต่อ, ทีมจัดดอกไม้",
    existing: getDepartments,
  },
  jobTypes: {
    noun: "ประเภทงาน",
    description: "ใช้เลือกตอนจองคิวงานทีม",
    placeholder: "เช่น งานหมั้น, ส่งมอบอัลบั้ม",
    existing: getJobTypes,
  },
};

export interface LabelDraft extends NameDraft {
  kind: LabelKind;
}

export function LabelDialog(props: Omit<NameDialogProps<LabelDraft>, "text" | "studio">) {
  return <NameDialog studio text={LABEL_TEXT[props.draft?.kind ?? "departments"]} {...props} />;
}
