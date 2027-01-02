import "server-only";
import { MongoClient, type Db } from "mongodb";
import type { CalendarEvent } from "@/data/calendar";
import type { Plan } from "@/data/plans";
import type { SalesSettings } from "@/data/sales";
import type { ListDoc } from "./list";

export interface EventDoc extends Omit<CalendarEvent, "id"> {
  _id: string;
  updatedAt: Date;
}

export interface ChecklistDoc {
  /** Month index, "0" (January) to "11" (December). */
  _id: string;
  checks: Record<string, boolean>;
}

export interface PlanDoc extends Plan {
  _id: string;
}

export interface MetaDoc {
  _id: string;
  at: Date;
}

export interface AdminDoc {
  /** Username, lowercase. */
  _id: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
}

export interface SessionDoc {
  /** SHA-256 of the token held in the browser cookie. */
  _id: string;
  username: string;
  expiresAt: Date;
}

export interface LoginAttemptDoc {
  /** Username the attempts were made for. */
  _id: string;
  count: number;
  expiresAt: Date;
}

export interface SettingDoc {
  _id: string;
  value: number;
}

export interface SalesSettingsDoc extends SalesSettings {
  _id: string;
}

/** Copy of the calendar page. */
export interface BackupDoc {
  createdAt: Date;
  reason: "import" | "reset";
  events: EventDoc[];
  checklists: ChecklistDoc[];
  plans: PlanDoc[];
  /** Missing in copies made before categories could be added. */
  categories?: ListDoc[];
}

/** Copy of one of the other pages. */
export interface PageBackupDoc {
  createdAt: Date;
  reason: "import" | "reset";
  page: "bookings" | "team" | "sales";
  data: Record<string, unknown>;
}

// Kept on globalThis so dev-server reloads reuse the connection pool.
const cache = globalThis as typeof globalThis & { __mongo?: MongoClient };

function getDb(): Db {
  const { MONGODB_URL, MONGODB_DB } = process.env;
  if (!MONGODB_URL || !MONGODB_DB) {
    throw new Error("MONGODB_URL and MONGODB_DB must be set in .env.local");
  }
  cache.__mongo ??= new MongoClient(MONGODB_URL, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
    retryWrites: false, // the server is a standalone mongod
  });
  return cache.__mongo.db(MONGODB_DB);
}

export const collections = () => {
  const db = getDb();
  return {
    events: db.collection<EventDoc>("events"),
    checklists: db.collection<ChecklistDoc>("checklists"),
    plans: db.collection<PlanDoc>("plans"),
    categories: db.collection<ListDoc>("event_categories"),
    meta: db.collection<MetaDoc>("meta"),
    backups: db.collection<BackupDoc | PageBackupDoc>("backups"),
    settings: db.collection<SettingDoc>("settings"),
    packages: db.collection<ListDoc>("packages"),
    bookings: db.collection<ListDoc>("bookings"),
    staff: db.collection<ListDoc>("staff"),
    jobs: db.collection<ListDoc>("jobs"),
    leaves: db.collection<ListDoc>("leaves"),
    departments: db.collection<ListDoc>("departments"),
    jobTypes: db.collection<ListDoc>("job_types"),
    salespeople: db.collection<ListDoc>("salespeople"),
    deals: db.collection<ListDoc>("deals"),
    salesSettings: db.collection<SalesSettingsDoc>("sales_settings"),
    admins: db.collection<AdminDoc>("admins"),
    sessions: db.collection<SessionDoc>("sessions"),
    loginAttempts: db.collection<LoginAttemptDoc>("login_attempts"),
  };
};
