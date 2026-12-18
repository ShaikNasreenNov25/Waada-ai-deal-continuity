import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const cookies = new Map<string, string>();
  const cookieOptions = new Map<string, Record<string, unknown>>();
  let responseStatus = 200;
  let protocol: "http" | "https" = "https";

  return {
    cookies,
    cookieOptions,
    getStatus: () => responseStatus,
    reset() {
      cookies.clear();
      cookieOptions.clear();
      responseStatus = 200;
      protocol = "https";
    },
    setProtocol(next: "http" | "https") {
      protocol = next;
    },
    getCookie: vi.fn((name: string) => cookies.get(name)),
    setCookie: vi.fn((name: string, value: string, options?: Record<string, unknown>) => {
      cookies.set(name, value);
      if (options) cookieOptions.set(name, options);
    }),
    deleteCookie: vi.fn((name: string) => {
      cookies.delete(name);
      cookieOptions.delete(name);
    }),
    getRequestProtocol: vi.fn(() => protocol),
    setResponseStatus: vi.fn((code?: number) => {
      if (code !== undefined) responseStatus = code;
    }),
  };
});

vi.mock("@tanstack/react-start/server", () => ({
  getCookie: mocks.getCookie,
  setCookie: mocks.setCookie,
  deleteCookie: mocks.deleteCookie,
  getRequestProtocol: mocks.getRequestProtocol,
  setResponseStatus: mocks.setResponseStatus,
}));

import { safeRedirectPath } from "./auth-guard";
import {
  handleConnectIntegration,
  handleCreateAccount,
  handleDisconnectIntegration,
  handleGetAccounts,
  handleGetAnswer,
  handleGetAppMode,
  handleGetAuthContext,
  handleGetBrief,
  handleGetCompare,
  handleGetImportedInteractions,
  handleGetIntegrations,
  handleGetPipelineStats,
  handleGetSession,
  handleGetSettings,
  handleLogin,
  handleLogout,
  handlePreviewImport,
  handleRegister,
  handleRunImport,
  handleSaveSettings,
  handleTestSettings,
} from "./server-handlers";

describe("web auth, session cookies, and server function authorization", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "waada-web-auth-"));
    vi.stubEnv("WAADA_DATA_DIR", dir);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("GROQ_API_KEY", "gsk_env_secret_should_never_leak");
    mocks.reset();
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(dir, { recursive: true, force: true });
  });

  it("sanitizes redirect targets to prevent open redirects", () => {
    expect(safeRedirectPath("/app")).toBe("/app");
    expect(safeRedirectPath("/accounts/acme")).toBe("/accounts/acme");
    expect(safeRedirectPath("//evil.example")).toBe("/app");
    expect(safeRedirectPath("https://evil.example")).toBe("/app");
    expect(safeRedirectPath(undefined)).toBe("/app");
  });

  it("blocks every protected server function when unauthenticated with HTTP 401", async () => {
    expect(await handleGetSession()).toEqual({ user: null });
    expect(await handleGetAuthContext()).toEqual({ user: null, accounts: [] });

    const calls: Array<() => Promise<unknown>> = [
      () => handleGetAccounts(),
      () => handleCreateAccount({ name: "Acme Corp" }),
      () => handleGetBrief({ account: "acme-corp" }),
      () => handleGetAnswer({ account: "acme-corp", question: "What changed?" }),
      () => handleGetCompare({ account: "acme-corp" }),
      () => handleGetSettings(),
      () => handleSaveSettings({ model: "openai/gpt-oss-120b", fallbackModel: "", apiKey: "" }),
      () => handleTestSettings(),
      () =>
        handlePreviewImport({
          account: "acme-corp",
          files: [{ name: "a.txt", data: new Uint8Array([65]) }],
        }),
      () =>
        handleRunImport({
          account: "acme-corp",
          files: [{ name: "a.txt", data: new Uint8Array([65]) }],
        }),
      () => handleGetAppMode(),
      () => handleGetIntegrations(),
      () => handleConnectIntegration({ name: "slack", label: "Slack" }),
      () => handleDisconnectIntegration({ name: "slack" }),
      () => handleGetPipelineStats({ account: "acme-corp" }),
      () => handleGetImportedInteractions({ account: "acme-corp" }),
    ];

    for (const call of calls) {
      mocks.setResponseStatus(200);
      await expect(call()).rejects.toThrow("Authentication required. Please sign in.");
      expect(mocks.getStatus()).toBe(401);
    }
  });

  it("sets HttpOnly SameSite=Lax cookies on register/login, hides API keys, enforces per-user authorization, and revokes on logout", async () => {
    const reg = await handleRegister({
      name: "Alice",
      email: "alice@example.com",
      password: "password-1234",
    });
    expect(reg.user.email).toBe("alice@example.com");

    const aliceToken = mocks.cookies.get("waada_session");
    expect(aliceToken).toBeTruthy();
    expect(mocks.cookieOptions.get("waada_session")).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: true,
    });

    const account = await handleCreateAccount({ name: "Acme Corp" });
    expect(account.slug).toBe("acme-corp");

    await handleSaveSettings({
      model: "openai/gpt-oss-120b",
      fallbackModel: "openai/gpt-oss-20b",
      apiKey: "gsk_alice_private_key",
    });
    const settingsResponse = await handleGetSettings();
    expect(settingsResponse.groqConfigured).toBe(true);
    expect(settingsResponse.groqKeySource).toBe("settings");
    expect(JSON.stringify(settingsResponse)).not.toContain("gsk_alice_private_key");
    expect(JSON.stringify(settingsResponse)).not.toContain("gsk_env_secret_should_never_leak");

    // Bob registers in a separate session and cannot access Alice's customer account
    mocks.reset();
    await handleRegister({
      name: "Bob",
      email: "bob@example.com",
      password: "password-5678",
    });
    const bobToken = mocks.cookies.get("waada_session");
    expect(bobToken).toBeTruthy();
    expect(bobToken).not.toBe(aliceToken);
    expect(await handleGetAccounts()).toEqual([]);

    const crossTenantCalls: Array<() => Promise<unknown>> = [
      () => handleGetBrief({ account: "acme-corp" }),
      () => handleGetAnswer({ account: "acme-corp", question: "Promises?" }),
      () => handleGetCompare({ account: "acme-corp" }),
      () => handleGetPipelineStats({ account: "acme-corp" }),
      () => handleGetImportedInteractions({ account: "acme-corp" }),
      () =>
        handlePreviewImport({
          account: "acme-corp",
          files: [{ name: "a.txt", data: new Uint8Array([65]) }],
        }),
      () =>
        handleRunImport({
          account: "acme-corp",
          files: [{ name: "a.txt", data: new Uint8Array([65]) }],
        }),
    ];

    for (const call of crossTenantCalls) {
      mocks.setResponseStatus(200);
      await expect(call()).rejects.toThrow("Account not found or access denied.");
      expect(mocks.getStatus()).toBe(403);
    }

    // Bob logging out revokes his session so replaying the old cookie fails with 401
    await handleLogout();
    expect(mocks.cookies.get("waada_session")).toBeUndefined();
    mocks.cookies.set("waada_session", bobToken as string);
    await expect(handleGetAccounts()).rejects.toThrow("Authentication required. Please sign in.");
    expect(mocks.getStatus()).toBe(401);

    // Alice can log back in and still see her own account
    mocks.setProtocol("http");
    await handleLogin({ email: "alice@example.com", password: "password-1234" });
    expect(mocks.cookieOptions.get("waada_session")).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });
    const aliceAccounts = await handleGetAccounts();
    expect(aliceAccounts.map((a) => a.slug)).toEqual(["acme-corp"]);
  });
});
