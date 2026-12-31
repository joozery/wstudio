import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { MongoServerError } from "mongodb";
import type { Admin } from "@/lib/admins";
import { collections, type AdminDoc } from "./db";

export const SESSION_COOKIE = "wstudio_session";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

const MAX_FAILURES = 10;
const LOCK_MS = 15 * 60 * 1000;
const FIRST_ADMIN = "first-admin";

const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFC"), salt, 32, SCRYPT, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password, salt)).toString("base64")}`;
}

// Checked when the username is unknown, so both cases take the same time.
const DUMMY_HASH = `${Buffer.alloc(16).toString("base64")}:${Buffer.alloc(32).toString("base64")}`;

async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(await derive(password, salt), hash);
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const toAdmin = (doc: AdminDoc): Admin => ({
  username: doc._id,
  name: doc.name,
  createdAt: doc.createdAt.toISOString(),
});

const isDuplicate = (err: unknown) => err instanceof MongoServerError && err.code === 11000;

export interface NewAdmin {
  username: string;
  name: string;
  password: string;
}

export const hasAdmins = async () => (await collections().admins.findOne()) !== null;

export async function listAdmins() {
  return (await collections().admins.find().sort({ createdAt: 1 }).toArray()).map(toAdmin);
}

/** Returns false when the username is taken. */
export async function createAdmin({ username, name, password }: NewAdmin) {
  const passwordHash = await hashPassword(password);
  try {
    await collections().admins.insertOne({
      _id: username,
      name,
      passwordHash,
      createdAt: new Date(),
    });
    return true;
  } catch (err) {
    if (isDuplicate(err)) return false;
    throw err;
  }
}

/** Creates the first account. Returns false once any account exists. */
export async function createFirstAdmin(admin: NewAdmin) {
  if (await hasAdmins()) return false;
  const { meta } = collections();
  try {
    // The unique _id lets only one of several simultaneous requests through.
    await meta.insertOne({ _id: FIRST_ADMIN, at: new Date() });
  } catch (err) {
    if (isDuplicate(err)) return false;
    throw err;
  }
  try {
    return await createAdmin(admin);
  } catch (err) {
    await meta.deleteOne({ _id: FIRST_ADMIN });
    throw err;
  }
}

export async function checkPassword(username: string, password: string) {
  const admin = await collections().admins.findOne({ _id: username });
  const valid = await verifyPassword(password, admin?.passwordHash ?? DUMMY_HASH);
  return admin !== null && valid;
}

/** Counts the attempt before checking, so parallel guesses cannot slip past the limit. */
export async function login(username: string, password: string) {
  const { loginAttempts } = collections();
  const now = new Date();
  await loginAttempts.deleteOne({ _id: username, expiresAt: { $lte: now } });
  const attempt = await loginAttempts.findOneAndUpdate(
    { _id: username },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + LOCK_MS) } },
    { upsert: true, returnDocument: "after" },
  );
  if (attempt && attempt.count > MAX_FAILURES) return "locked";
  if (!(await checkPassword(username, password))) return "invalid";
  await loginAttempts.deleteOne({ _id: username });
  return "ok";
}

let indexes: Promise<unknown> | undefined;

/** Lets MongoDB remove expired documents by itself. Asked for once per server process. */
function ensureIndexes() {
  const { sessions, loginAttempts } = collections();
  indexes ??= Promise.all([
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    loginAttempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]).catch((err) => {
    indexes = undefined;
    throw err;
  });
  return indexes;
}

/** Starts a session and returns the token for the browser; only its hash is stored. */
export async function createSession(username: string) {
  await ensureIndexes();
  const token = randomBytes(32).toString("base64url");
  await collections().sessions.insertOne({
    _id: hashToken(token),
    username,
    expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000),
  });
  return token;
}

export async function getSessionAdmin(token: string | undefined): Promise<Admin | null> {
  if (!token) return null;
  const [admin] = await collections()
    .sessions.aggregate<AdminDoc>([
      { $match: { _id: hashToken(token), expiresAt: { $gt: new Date() } } },
      { $lookup: { from: "admins", localField: "username", foreignField: "_id", as: "admin" } },
      { $unwind: "$admin" },
      { $replaceRoot: { newRoot: "$admin" } },
    ])
    .toArray();
  return admin ? toAdmin(admin) : null;
}

export async function endSession(token: string | undefined) {
  if (token) await collections().sessions.deleteOne({ _id: hashToken(token) });
}

/** Changes a password and signs that admin out everywhere except `keepToken`. */
export async function setPassword(username: string, password: string, keepToken?: string) {
  const { admins, sessions } = collections();
  const passwordHash = await hashPassword(password);
  const result = await admins.updateOne({ _id: username }, { $set: { passwordHash } });
  if (result.matchedCount === 0) return false;
  await sessions.deleteMany({
    username,
    ...(keepToken && { _id: { $ne: hashToken(keepToken) } }),
  });
  return true;
}

export async function deleteAdmin(username: string) {
  const { admins, sessions } = collections();
  await admins.deleteOne({ _id: username });
  await sessions.deleteMany({ username });
}

/** The signed-in admin, for server components. */
export async function getCurrentAdmin() {
  // Sessions depend on the current time, so never check them while prerendering.
  await connection();
  return getSessionAdmin((await cookies()).get(SESSION_COOKIE)?.value);
}
