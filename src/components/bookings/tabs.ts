/** Views under "จองแพ็กเกจ". The sales views have their own data and their own component. */
const TABS = [
  { view: "calendar", href: "/bookings", label: "ปฏิทินคิวลูกค้า", short: "ปฏิทินคิว" },
  { view: "sales", href: "/bookings?view=sales", label: "ยอดขาย & ค่าคอมฯ", short: "ยอดขาย" },
  { view: "availability", href: "/bookings?view=availability", label: "เช็กวันว่างทั้งปี 2027", short: "เช็กวันว่าง" },
];

/** Shown inside the "sales" tab, whose own view is the first of these. */
export const SALES_TABS = [
  { view: "sales", href: "/bookings?view=sales", label: "ปฏิทินยอดขาย", short: "ปฏิทิน" },
  { view: "commission", href: "/bookings?view=commission", label: "ค่าคอมฯ รายเซลล์", short: "ค่าคอมฯ" },
  { view: "sales-year", href: "/bookings?view=sales-year", label: "ภาพรวมทั้งปี 2027", short: "ทั้งปี 2027" },
] as const;
export type SalesView = (typeof SALES_TABS)[number]["view"];

export const getSalesView = (param: string | null) =>
  SALES_TABS.find((tab) => tab.view === param)?.view;

export const getView = (param: string | null) =>
  TABS.find((tab) => tab.view === param)?.view ?? "calendar";

export const getTabs = (view: string) =>
  TABS.map((tab) => ({ ...tab, active: tab.view === view }));
