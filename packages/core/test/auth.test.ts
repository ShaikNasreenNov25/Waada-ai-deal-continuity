import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listAccounts, requireAccountAccess, upsertAccount } from "../src/accounts.ts";
import {
  authenticateUser,
  createSession,
  hashPassword,
  registerUser,
  revokeSession,
  verifyPassword,
  verifySession,
} from "../src/auth.ts";
import { bankIdFor, scopedPath } from "../src/config.ts";
import { AuthenticationError, AuthorizationError, WaadaError } from "../src/errors.ts";
import { ingest } from "../src/ingest/pipeline.ts";
import { getLlmSettings, redactedSettings, saveLlmSettings } from "../src/llm/settings.ts";
import { HindsightMemory } from "../src/memory/hindsight.ts";
import { FakeMemory } from "./fakes.ts";

describe("authentication, sessions, and tenant isolation", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "waada-auth-"));
    vi.stubEnv("WAADA_DATA_DIR", dir);
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(dir, { recursive: true, force: true });
  });

  it("hashes passwords with per-user scrypt salts and verifies in constant time", async () => {
    const h1 = await hashPassword("correct-horse-battery-staple");
    const h2 = await hashPassword("correct-horse-battery-staple");
    expect(h1).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(h1).not.toBe(h2);
    expect(await verifyPassword("correct-horse-battery-staple", h1)).toBe(true);
    expect(await verifyPassword("wrong-password", h1)).toBe(false);
    expect(await verifyPassword("anything", "invalid-format")).toBe(false);
  });

  it("registers users securely, rejects duplicates, and never stores plaintext passwords", async () => {
    const user = await registerUser({
      name: "Alice Rep",
      email: "Alice@Example.com",
      password: "super-secret-password",
    });
    expect(user.email).toBe("alice@example.com");
    expect("passwordHash" in user).toBe(false);

    const rawUsers = await readFile(join(dir, "auth", "users.json"), "utf8");
    expect(rawUsers).not.toContain("super-secret-password");
    expect(rawUsers).toContain("scrypt$");

    await expect(
      registerUser({
        name: "Alice Duplicate",
        email: "alice@example.com",
        password: "another-password-123",
      }),
    ).rejects.toThrow(WaadaError);
  });

  it("authenticates valid credentials and rejects wrong password or unknown email generically", async () => {
    await registerUser({
      name: "Bob Rep",
      email: "bob@example.com",
      password: "bob-password-123",
    });

    const authed = await authenticateUser({
      email: "BOB@example.com",
      password: "bob-password-123",
    });
    expect(authed.email).toBe("bob@example.com");

    await expect(authenticateUser({ email: "bob@example.com", password: "wrong" })).rejects.toThrow(
      AuthenticationError,
    );
    await expect(
      authenticateUser({ email: "missing@example.com", password: "bob-password-123" }),
    ).rejects.toThrow("Invalid email or password.");
  });

  it("creates hashed server-side sessions, rejects expired/malformed tokens, and supports revocation", async () => {
    const user = await registerUser({
      name: "Cara Rep",
      email: "cara@example.com",
      password: "cara-password-123",
    });

    const { token } = await createSession(user.id);
    expect(token.length).toBeGreaterThanOrEqual(32);

    const verified = await verifySession(token);
    expect(verified?.id).toBe(user.id);

    // Malformed / unknown tokens fail safely
    expect(await verifySession(undefined)).toBeNull();
    expect(await verifySession("not-a-valid-token")).toBeNull();
    expect(await verifySession("A".repeat(43))).toBeNull();

    // Revoking invalidates the token
    await revokeSession(token);
    expect(await verifySession(token)).toBeNull();

    // Expired session is rejected
    const expired = await createSession(user.id, -1_000);
    expect(await verifySession(expired.token)).toBeNull();
  });

  it("isolates customer accounts, authorization, interactions, LLM settings, and Hindsight bank IDs per user", async () => {
    const alice = await registerUser({
      name: "Alice",
      email: "alice@co.test",
      password: "password-alice-1",
    });
    const bob = await registerUser({
      name: "Bob",
      email: "bob@co.test",
      password: "password-bob-2",
    });

    // Alice creates an account; Bob cannot access it
    const aliceAcme = await upsertAccount({ name: "Acme Corp" }, alice.id);
    expect(await listAccounts(alice.id)).toHaveLength(1);
    expect(await listAccounts(bob.id)).toEqual([]);
    await expect(requireAccountAccess(aliceAcme.slug, alice.id)).resolves.toEqual(aliceAcme);
    await expect(requireAccountAccess(aliceAcme.slug, bob.id)).rejects.toThrow(AuthorizationError);

    // Bob can create his own "Acme Corp" without colliding with Alice's data or Hindsight bank
    const bobAcme = await upsertAccount({ name: "Acme Corp" }, bob.id);
    expect(bobAcme.slug).toBe("acme-corp");
    expect(bankIdFor("acme-corp", alice.id)).not.toBe(bankIdFor("acme-corp", bob.id));

    const createBank = vi.fn(async () => ({}));
    const memAlice = new HindsightMemory({
      api: {
        createBank,
        retain: vi.fn(async () => ({})),
        recall: vi.fn(async () => ({ results: [] })),
        reflect: vi.fn(async () => ({ text: "" })),
        deleteBank: vi.fn(async () => {}),
      },
      baseUrl: "https://hindsight.example",
      retryDelayMs: 0,
      ownerId: alice.id,
    });
    await memAlice.ensureBank("acme-corp");
    expect(createBank).toHaveBeenCalledWith(bankIdFor("acme-corp", alice.id), expect.any(Object));

    // Scoped ingest keeps interactions separate per user
    await ingest(
      [
        {
          account: "acme-corp",
          sourceId: "a-1",
          type: "note",
          date: "2026-09-01T10:00:00.000Z",
          title: "Alice private note",
          participants: ["Alice"],
          content: "Secret Alice deal terms.",
          source: "transcript",
        },
      ],
      { memory: new FakeMemory(), ownerId: alice.id },
    );
    const aliceStored = await readFile(
      join(dir, scopedPath("interactions/acme-corp.json", alice.id)),
      "utf8",
    );
    expect(aliceStored).toContain("Secret Alice deal terms.");
    await expect(
      readFile(join(dir, scopedPath("interactions/acme-corp.json", bob.id)), "utf8"),
    ).rejects.toThrow();

    // Scoped LLM settings keep keys isolated and redacted
    await saveLlmSettings(
      {
        provider: "groq",
        model: "openai/gpt-oss-120b",
        credentials: { groq: { apiKey: "gsk_alice_secret" } },
      },
      alice.id,
    );
    const bobSettings = await getLlmSettings(bob.id);
    expect(bobSettings.credentials.groq).toBeUndefined();
    const aliceRedacted = redactedSettings(await getLlmSettings(alice.id));
    expect(JSON.stringify(aliceRedacted)).not.toContain("gsk_alice_secret");
  });
});
