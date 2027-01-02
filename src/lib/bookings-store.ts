import {
  DEFAULT_QUOTA,
  type Booking,
  type BookingData,
  type BookingPackage,
} from "@/data/bookings";
import { YEAR } from "@/data/calendar";
import { downloadBookingsCsv } from "./bookings";
import { downloadJson, parseBackup } from "./files";
import { createRemoteStore, removeById, upsertById } from "./remote-store";

const store = createRemoteStore<BookingData>("/booking-data", {
  dailyShootQuota: DEFAULT_QUOTA,
  packages: [],
  bookings: [],
});
const { update, write } = store;

export const { subscribe, getSnapshot, getServerSnapshot, retry } = store;

export async function createBooking(booking: Omit<Booking, "id">) {
  const saved = await write<Booking>("POST", "/bookings", {
    ...booking,
    id: `bk-${crypto.randomUUID()}`,
  });
  update(({ bookings }) => ({ bookings: upsertById(bookings, saved) }));
}

/** `previousDeposit` is the deposit the form started from. */
export async function updateBooking(booking: Booking, previousDeposit: number) {
  const saved = await write<Booking>("PUT", `/bookings/${encodeURIComponent(booking.id)}`, {
    ...booking,
    previousDeposit,
  });
  update(({ bookings }) => ({ bookings: upsertById(bookings, saved) }));
}

export async function deleteBooking(id: string) {
  await write("DELETE", `/bookings/${encodeURIComponent(id)}`);
  update(({ bookings }) => ({ bookings: removeById(bookings, id) }));
}

export async function addPayment(id: string, amount: number) {
  const saved = await write<Booking>("POST", `/bookings/${encodeURIComponent(id)}/payments`, {
    amount,
  });
  update(({ bookings }) => ({ bookings: upsertById(bookings, saved) }));
}

export async function savePackage(draft: Omit<BookingPackage, "id"> & { id?: string }) {
  const saved = draft.id
    ? await write<BookingPackage>("PUT", `/packages/${encodeURIComponent(draft.id)}`, draft)
    : await write<BookingPackage>("POST", "/packages", {
        ...draft,
        id: `pkg-${crypto.randomUUID()}`,
      });
  update(({ packages }) => ({ packages: upsertById(packages, saved) }));
  return saved;
}

export async function deletePackage(id: string) {
  await write("DELETE", `/packages/${encodeURIComponent(id)}`);
  update(({ packages }) => ({ packages: removeById(packages, id) }));
}

export async function setQuota(dailyShootQuota: number) {
  await write("PUT", "/quota", { dailyShootQuota });
  update({ dailyShootQuota });
}

export async function resetData() {
  update(await write<BookingData>("PUT", "/booking-data/reset", {}));
}

export async function importData(json: string) {
  const { dailyShootQuota, packages, bookings } = parseBackup<BookingData>(
    json,
    ["bookings"],
    "รูปแบบไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจากระบบนี้",
  );
  const { data, skipped } = await write<{ data: BookingData; skipped: number }>(
    "PUT",
    "/booking-data",
    { dailyShootQuota, packages, bookings },
  );
  update(data);
  return { ...data, skipped };
}

export function exportJson() {
  const { dailyShootQuota, packages, bookings } = getSnapshot();
  downloadJson("W-Studio-Client-Bookings-2027.json", {
    studio: "W Studio Wedding — Client Package Bookings",
    year: YEAR,
    exportedAt: new Date().toISOString(),
    dailyShootQuota,
    packages,
    bookings,
  });
}

export function exportCsv() {
  const { bookings, packages } = getSnapshot();
  downloadBookingsCsv(bookings, packages);
}
