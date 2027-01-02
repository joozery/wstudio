import { YEAR } from "@/data/calendar";
import {
  DEFAULT_SALES_SETTINGS,
  type Deal,
  type PayoutStatus,
  type SalesData,
  type Salesperson,
  type SalesSettings,
} from "@/data/sales";
import { downloadJson, parseBackup } from "./files";
import { createRemoteStore, removeById, upsertById } from "./remote-store";
import { downloadDealsCsv } from "./sales";

const store = createRemoteStore<SalesData>("/sales-data", {
  ...DEFAULT_SALES_SETTINGS,
  salespeople: [],
  deals: [],
});
const { update, write } = store;

export const { subscribe, getSnapshot, getServerSnapshot, retry } = store;

export type Draft<T extends { id: string }> = Omit<T, "id"> & { id?: string };

/** Adds the item when it has no id yet, otherwise saves the changes. */
const save = <T extends { id: string }>(path: string, idPrefix: string, draft: Draft<T>) =>
  draft.id
    ? write<T>("PUT", `${path}/${encodeURIComponent(draft.id)}`, draft)
    : write<T>("POST", path, { ...draft, id: `${idPrefix}-${crypto.randomUUID()}` });

export async function saveDeal(draft: Draft<Deal>) {
  const saved = await save<Deal>("/deals", "dl", draft);
  update(({ deals }) => ({ deals: upsertById(deals, saved) }));
}

export async function deleteDeal(id: string) {
  await write("DELETE", `/deals/${encodeURIComponent(id)}`);
  update(({ deals }) => ({ deals: removeById(deals, id) }));
}

/** Changes only the status, so other changes to these deals are kept. */
export async function setPayoutStatus(ids: string[], payoutStatus: PayoutStatus) {
  await write("PUT", "/deal-payouts", { ids, payoutStatus });
  update(({ deals }) => ({
    deals: deals.map((deal) => (ids.includes(deal.id) ? { ...deal, payoutStatus } : deal)),
  }));
}

export async function saveSalesperson(draft: Draft<Salesperson>) {
  const saved = await save<Salesperson>("/salespeople", "sp", draft);
  update(({ salespeople }) => ({ salespeople: upsertById(salespeople, saved) }));
  return saved;
}

export async function deleteSalesperson(id: string) {
  await write("DELETE", `/salespeople/${encodeURIComponent(id)}`);
  update(({ salespeople }) => ({ salespeople: removeById(salespeople, id) }));
}

export async function saveSettings(settings: SalesSettings) {
  await write("PUT", "/sales-settings", settings);
  update(settings);
}

const replaceData = (data: Partial<SalesData>) =>
  write<{ data: SalesData; skipped: number }>("PUT", "/sales-data", data);

/** Removes every deal and keeps the team and the settings. */
export async function clearDeals() {
  const { commBasis, cutoffDay, salespeople } = getSnapshot();
  const { data } = await replaceData({ commBasis, cutoffDay, salespeople, deals: [] });
  update(data);
}

/** Also reads backup files of the earlier sales calendar. */
export async function importData(json: string) {
  const { commBasis, cutoffDay, salespeople, deals } = parseBackup<SalesData>(
    json,
    ["salespeople", "deals"],
    "รูปแบบไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจากปฏิทินยอดขาย",
  );
  const { data, skipped } = await replaceData({ commBasis, cutoffDay, salespeople, deals });
  update(data);
  return { ...data, skipped };
}

export const exportCsv = () => downloadDealsCsv(getSnapshot());

export function exportJson() {
  const { commBasis, cutoffDay, salespeople, deals } = getSnapshot();
  downloadJson("W-Studio-Sales-Commission-2027.json", {
    studio: "W Studio Wedding — Sales & Commission 2027",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    commBasis,
    cutoffDay,
    salespeople,
    deals,
  });
}
