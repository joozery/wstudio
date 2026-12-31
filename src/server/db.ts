import "server-only";
import { MongoClient, type Db } from "mongodb";
import type { CalendarEvent } from "@/data/calendar";

export interface EventDoc extends Omit<CalendarEvent, "id"> {
  _id: string;
  updatedAt: Date;
}

export interface ChecklistDoc {
  /** Month index, "0" (January) to "11" (December). */
  _id: string;
  checks: Record<string, boolean>;
}

export interface MetaDoc {
  _id: string;
  at: Date;
}

export interface BackupDoc {
  createdAt: Date;
  reason: "import" | "reset";
  events: EventDoc[];
  checklists: ChecklistDoc[];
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
    meta: db.collection<MetaDoc>("meta"),
    backups: db.collection<BackupDoc>("backups"),
  };
};
