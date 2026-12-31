import "server-only";
import {
  DEFAULT_QUOTA,
  type Booking,
  type BookingData,
  type BookingPackage,
} from "@/data/bookings";
import { DEFAULT_PACKAGES, STARTER_BOOKINGS } from "@/data/default-bookings";
import { collections, type PageBackupDoc } from "./db";
import { createList } from "./list";

const SEEDED = "seeded-bookings";
const QUOTA = "daily-shoot-quota";

export const packages = createList<BookingPackage>(() => collections().packages);
export const bookings = createList<Booking>(() => collections().bookings);

const markSeeded = () =>
  collections().meta.updateOne(
    { _id: SEEDED },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );

async function getQuota() {
  return (await collections().settings.findOne({ _id: QUOTA }))?.value ?? DEFAULT_QUOTA;
}

export async function setQuota(value: number) {
  await collections().settings.updateOne({ _id: QUOTA }, { $set: { value } }, { upsert: true });
}

export async function getBookingData(): Promise<BookingData> {
  const [seeded, dailyShootQuota, packageList, bookingList] = await Promise.all([
    collections().meta.findOne({ _id: SEEDED }),
    getQuota(),
    packages.all(),
    bookings.all(),
  ]);
  if (!seeded) {
    await Promise.all([packages.seed(DEFAULT_PACKAGES), bookings.seed(STARTER_BOOKINGS)]);
    await markSeeded();
    return getBookingData();
  }
  return { dailyShootQuota, packages: packageList, bookings: bookingList };
}

/** Adds to the amount in the database, so payments saved at the same moment are all counted. */
export function addPayment(id: string, amount: number) {
  return bookings.change(id, [
    {
      $set: {
        depositPaid: { $add: ["$depositPaid", amount] },
        status: { $cond: [{ $eq: ["$status", "รอมัดจำ"] }, "ยืนยันคิวแล้ว", "$status"] },
        updatedAt: "$$NOW",
      },
    },
  ]);
}

/** Returns false when it is the only package left. */
export async function deletePackage(id: string) {
  if (!(await collections().packages.findOne({ _id: { $ne: id } }))) return false;
  await packages.remove(id);
  return true;
}

/** Replaces everything given, after saving a copy to `backups`. */
export async function replaceBookingData(
  next: { dailyShootQuota?: number; packages?: BookingPackage[]; bookings: Booking[] },
  reason: PageBackupDoc["reason"],
) {
  const [quota, oldPackages, oldBookings] = await Promise.all([
    getQuota(),
    packages.docs(),
    bookings.docs(),
  ]);
  await collections().backups.insertOne({
    createdAt: new Date(),
    reason,
    page: "bookings",
    data: { dailyShootQuota: quota, packages: oldPackages, bookings: oldBookings },
  });
  await Promise.all([
    next.dailyShootQuota && setQuota(next.dailyShootQuota),
    next.packages?.length && packages.replace(next.packages, oldPackages),
    bookings.replace(next.bookings, oldBookings),
  ]);
  await markSeeded();
  return getBookingData();
}

export const resetBookingData = () =>
  replaceBookingData(
    {
      dailyShootQuota: DEFAULT_QUOTA,
      packages: DEFAULT_PACKAGES,
      bookings: STARTER_BOOKINGS,
    },
    "reset",
  );
