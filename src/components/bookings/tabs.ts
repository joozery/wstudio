/** Views under "จองแพ็กเกจ". The sales calendar has its own data and its own component. */
const TABS = [
  { view: "calendar", href: "/bookings", label: "ปฏิทินคิวลูกค้า", short: "ปฏิทินคิว" },
  { view: "sales", href: "/bookings?view=sales", label: "ปฏิทินยอดขาย", short: "ยอดขาย" },
  { view: "availability", href: "/bookings?view=availability", label: "เช็กวันว่างทั้งปี 2027", short: "เช็กวันว่าง" },
];

export const getView = (param: string | null) =>
  TABS.find((tab) => tab.view === param)?.view ?? "calendar";

export const getTabs = (view: string) =>
  TABS.map((tab) => ({ ...tab, active: tab.view === view }));
