import "server-only";
import { DEFAULT_DEALS, DEFAULT_SALESPEOPLE } from "@/data/default-sales";
import {
  DEFAULT_SALES_SETTINGS,
  type Deal,
  type PayoutStatus,
  type SalesData,
  type Salesperson,
  type SalesSettings,
} from "@/data/sales";
import { collections, type PageBackupDoc } from "./db";
import { createList } from "./list";

const SEEDED = "seeded-sales";
const SETTINGS = "settings";

export const salespeople = createList<Salesperson>(() => collections().salespeople);
export const deals = createList<Deal>(() => collections().deals);

const markSeeded = () =>
  collections().meta.updateOne(
    { _id: SEEDED },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );

async function getSettings(): Promise<SalesSettings> {
  const { commBasis, cutoffDay } =
    (await collections().salesSettings.findOne({ _id: SETTINGS })) ?? DEFAULT_SALES_SETTINGS;
  return { commBasis, cutoffDay };
}

export async function saveSettings({ commBasis, cutoffDay }: SalesSettings) {
  await collections().salesSettings.updateOne(
    { _id: SETTINGS },
    { $set: { commBasis, cutoffDay } },
    { upsert: true },
  );
}

export async function getSalesData(): Promise<SalesData> {
  const [seeded, settings, people, dealList] = await Promise.all([
    collections().meta.findOne({ _id: SEEDED }),
    getSettings(),
    salespeople.all(),
    deals.all(),
  ]);
  if (!seeded) {
    await Promise.all([salespeople.seed(DEFAULT_SALESPEOPLE), deals.seed(DEFAULT_DEALS)]);
    await markSeeded();
    return getSalesData();
  }
  return { ...settings, salespeople: people, deals: dealList };
}

/** Returns false when none of these deals exist any more. */
export async function setPayoutStatus(ids: string[], payoutStatus: PayoutStatus) {
  const result = await collections().deals.updateMany(
    { _id: { $in: ids } },
    { $set: { payoutStatus, updatedAt: new Date() } },
  );
  return result.matchedCount > 0;
}

/** Keeps the person's deals. Returns false when it is the only person left. */
export async function deleteSalesperson(id: string) {
  if (!(await collections().salespeople.findOne({ _id: { $ne: id } }))) return false;
  await salespeople.remove(id);
  return true;
}

/** Replaces everything, after saving a copy to `backups`. */
export async function replaceSalesData(next: SalesData, reason: PageBackupDoc["reason"]) {
  const [settings, oldPeople, oldDeals] = await Promise.all([
    getSettings(),
    salespeople.docs(),
    deals.docs(),
  ]);
  await collections().backups.insertOne({
    createdAt: new Date(),
    reason,
    page: "sales",
    data: { ...settings, salespeople: oldPeople, deals: oldDeals },
  });
  await Promise.all([
    saveSettings(next),
    salespeople.replace(next.salespeople, oldPeople),
    deals.replace(next.deals, oldDeals),
  ]);
  await markSeeded();
  return getSalesData();
}
