// Account registry in .waada/accounts.json (or users/<ownerId>/accounts.json when user-scoped).
import { z } from "zod";
import { scopedPath, slugify } from "./config.ts";
import { AuthorizationError, WaadaError } from "./errors.ts";
import { readJson, writeJson } from "./store.ts";

const FILE = "accounts.json";

export const Account = z.object({
  slug: z.string(),
  name: z.string(),
  createdAt: z.string().datetime(),
});
export type Account = z.infer<typeof Account>;

const Accounts = z.array(Account);

export function listAccounts(ownerId?: string): Promise<Account[]> {
  return readJson(scopedPath(FILE, ownerId), Accounts, []);
}

export async function requireAccountAccess(slug: string, ownerId: string): Promise<Account> {
  const accounts = await listAccounts(ownerId);
  const match = accounts.find((account) => account.slug === slug);
  if (!match) {
    throw new AuthorizationError("Account not found or access denied.");
  }
  return match;
}

// Serialise read-modify-write within this process so concurrent upserts don't lose each other.
let queue: Promise<unknown> = Promise.resolve();

/** Creates the account, or renames it if the slug exists (createdAt is kept). Slug defaults to slugify(name). */
export function upsertAccount(
  a: { name: string; slug?: string },
  ownerId?: string,
): Promise<Account> {
  const run = async (): Promise<Account> => {
    const name = a.name.trim();
    if (name === "") throw new WaadaError("Account name can't be empty.");
    const slug = slugify(a.slug ?? name);
    const file = scopedPath(FILE, ownerId);
    const accounts = await listAccounts(ownerId);
    const existing = accounts.find((x) => x.slug === slug);
    const account: Account = existing
      ? { ...existing, name }
      : { slug, name, createdAt: new Date().toISOString() };
    const next = existing
      ? accounts.map((x) => (x.slug === slug ? account : x))
      : [...accounts, account];
    await writeJson(file, next);
    return account;
  };
  const result = queue.then(run, run);
  queue = result.catch(() => {});
  return result;
}
