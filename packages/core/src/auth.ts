// User accounts, scrypt password hashing, and server-side session management.
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { AuthenticationError, WaadaError } from "./errors.ts";
import { readJson, writeJson } from "./store.ts";

const USERS_FILE = "auth/users.json";
const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;

export const SESSION_COOKIE_NAME = "waada_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const TOKEN_FORMAT = /^[A-Za-z0-9_-]{32,128}$/;

export const RegisterInput = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(160, "Email must be 160 characters or fewer."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});
export type RegisterInput = z.infer<typeof RegisterInput>;

export const LoginInput = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(160, "Email must be 160 characters or fewer."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password must be 128 characters or fewer."),
});
export type LoginInput = z.infer<typeof LoginInput>;

export const PublicUser = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  createdAt: z.string().datetime(),
});
export type PublicUser = z.infer<typeof PublicUser>;

const StoredUser = PublicUser.extend({
  passwordHash: z.string(),
});
type StoredUser = z.infer<typeof StoredUser>;
const StoredUsers = z.array(StoredUser);

const SessionRecord = z.object({
  tokenHash: z.string(),
  userId: z.string(),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
  revoked: z.boolean().optional(),
});
type SessionRecord = z.infer<typeof SessionRecord>;

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  };
}

function scryptAsync(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P }, (err, derived) => {
      if (err) reject(err);
      else resolve(derived);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(hashHex, "hex");
  if (salt.length === 0 || expected.length !== KEY_LEN) return false;
  const derived = await scryptAsync(password, salt);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

const DUMMY_SALT = Buffer.from("00112233445566778899aabbccddeeff", "hex");

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sessionPath(tokenHash: string): string {
  return `auth/sessions/${tokenHash}.json`;
}

let userWriteQueue: Promise<unknown> = Promise.resolve();

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const parsed = RegisterInput.safeParse(input);
  if (!parsed.success) {
    throw new WaadaError(parsed.error.issues[0]?.message ?? "Invalid registration details.");
  }
  const run = async (): Promise<PublicUser> => {
    const users = await readJson(USERS_FILE, StoredUsers, []);
    if (users.some((u) => u.email === parsed.data.email)) {
      throw new WaadaError("An account with this email already exists.");
    }
    const passwordHash = await hashPassword(parsed.data.password);
    const user: StoredUser = {
      id: randomUUID(),
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    await writeJson(USERS_FILE, [...users, user]);
    return toPublicUser(user);
  };
  const result = userWriteQueue.then(run, run);
  userWriteQueue = result.catch(() => {});
  return result;
}

export async function authenticateUser(input: LoginInput): Promise<PublicUser> {
  const parsed = LoginInput.safeParse(input);
  if (!parsed.success) {
    throw new AuthenticationError(parsed.error.issues[0]?.message ?? "Invalid email or password.");
  }
  const users = await readJson(USERS_FILE, StoredUsers, []);
  const user = users.find((u) => u.email === parsed.data.email);
  if (!user) {
    // Burn comparable scrypt time so missing-email checks don't expose account existence via timing.
    await scryptAsync(parsed.data.password, DUMMY_SALT);
    throw new AuthenticationError("Invalid email or password.");
  }
  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    throw new AuthenticationError("Invalid email or password.");
  }
  return toPublicUser(user);
}

export async function createSession(
  userId: string,
  ttlMs: number = SESSION_TTL_MS,
): Promise<{ token: string; expiresAt: string }> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const now = Date.now();
  const record: SessionRecord = {
    tokenHash,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs).toISOString(),
  };
  await writeJson(sessionPath(tokenHash), record);
  return { token, expiresAt: record.expiresAt };
}

export async function verifySession(token: string | undefined): Promise<PublicUser | null> {
  if (!token || !TOKEN_FORMAT.test(token)) return null;
  const tokenHash = hashToken(token);
  const session = await readJson<SessionRecord | null>(
    sessionPath(tokenHash),
    SessionRecord.nullable(),
    null,
  );
  if (!session || session.revoked) return null;
  const expiresMs = Date.parse(session.expiresAt);
  if (Number.isNaN(expiresMs) || expiresMs <= Date.now()) return null;

  const users = await readJson(USERS_FILE, StoredUsers, []);
  const user = users.find((u) => u.id === session.userId);
  return user ? toPublicUser(user) : null;
}

export async function revokeSession(token: string | undefined): Promise<void> {
  if (!token || !TOKEN_FORMAT.test(token)) return;
  const tokenHash = hashToken(token);
  const session = await readJson<SessionRecord | null>(
    sessionPath(tokenHash),
    SessionRecord.nullable(),
    null,
  );
  if (!session) return;
  await writeJson(sessionPath(tokenHash), {
    ...session,
    revoked: true,
    expiresAt: new Date(0).toISOString(),
  });
}
