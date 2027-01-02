/** Views under "จองแพ็กเกจ". The sales views have their own data and their own component. */
const TABS = [
  { view: "calendar", href: "/bookings", label: "ปฏิทินคิวลูกค้า", short: "ปฏิทินคิว" },
  { view: "sales", href: "/bookings?view=sales", label: "ปฏิทินยอดขาย", short: "ยอดขาย" },
  { view: "sales-year", href: "/bookings?view=sales-year", label: "ภาพรวมทั้งปี 2027", short: "ทั้งปี 2027" },
] as const;

export type BookingsView = (typeof TABS)[number]["view"];
export type SalesView = Exclude<BookingsView, "calendar">;

export const getView = (param: string | null): BookingsView =>
  TABS.find((tab) => tab.view === param)?.view ?? "calendar";

export const getTabs = (view: BookingsView) =>
  TABS.map((tab) => ({ ...tab, active: tab.view === view }));
