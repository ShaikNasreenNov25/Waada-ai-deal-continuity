import { z } from "zod";
import { fakeAnswer, fakeBrief, fakeCompare } from "./fake-agent";

const MAX_IMPORT_FILES = 200;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_IMPORT_BYTES = 50 * 1024 * 1024;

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

export const AccountInput = z.object({
  name: z.string().trim().min(1, "Account name is required.").max(120, "Account name is too long."),
});
export const AccountSlug = z.object({
  account: z.string().trim().min(1).max(120),
});
export const AskInput = AccountSlug.extend({
  question: z.string().trim().min(1, "Question is required.").max(2000, "Question is too long."),
});
export const SettingsInput = z.object({
  model: z.string().trim().min(1, "Model is required.").max(120),
  fallbackModel: z.string().trim().max(120),
  apiKey: z.string().max(500),
});
export const ImportInput = AccountSlug.extend({
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(260),
        data: z
          .instanceof(Uint8Array)
          .refine(
            (bytes) => bytes.byteLength <= MAX_FILE_BYTES,
            "Each file must be 25 MB or smaller.",
          ),
      }),
    )
    .min(1, "Select at least one file.")
    .max(MAX_IMPORT_FILES, `Import at most ${MAX_IMPORT_FILES} files at once.`)
    .refine(
      (files) =>
        files.reduce((sum, file) => sum + file.data.byteLength, 0) <= MAX_TOTAL_IMPORT_BYTES,
      "Total import size must be 50 MB or smaller.",
    ),
});
export const IntegrationName = z.enum(["gmail", "slack", "hubspot", "meet", "mcp"]);
export const IntegrationInput = z.object({
  name: IntegrationName,
  label: z.string().min(1).max(120),
});
const IntegrationRecord = z.object({
  connected: z.boolean(),
  connectedAt: z.string().datetime().optional(),
  label: z.string().optional(),
});
const Integrations = z.partialRecord(IntegrationName, IntegrationRecord);
const fakeCore = () => process.env.WAADA_FAKE_CORE === "1";

async function invoke<T>(run: (core: typeof import("@waada/core")) => Promise<T>): Promise<T> {
  try {
    return await run(await import("@waada/core"));
  } catch (error) {
    return safe(error);
  }
}

async function safe(error: unknown): Promise<never> {
  const { AuthenticationError, AuthorizationError, WaadaError } = await import("@waada/core");
  const { setResponseStatus } = await import("@tanstack/react-start/server");
  if (error instanceof AuthenticationError) {
    setResponseStatus(401);
    throw new Error(error.message);
  }
  if (error instanceof AuthorizationError) {
    setResponseStatus(403);
    throw new Error(error.message);
  }
  if (error instanceof WaadaError) throw new Error(error.message);
  throw new Error("Something went wrong. Check the server log.");
}

async function sessionCookieOptions() {
  const { getRequestProtocol } = await import("@tanstack/react-start/server");
  const { SESSION_TTL_MS } = await import("@waada/core");
  const secure = getRequestProtocol({ xForwardedProto: true }) === "https";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure,
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

async function currentSessionUser(core: typeof import("@waada/core")) {
  const { getCookie } = await import("@tanstack/react-start/server");
  const token = getCookie(core.SESSION_COOKIE_NAME);
  return core.verifySession(token);
}

async function requireSessionUser(core: typeof import("@waada/core")) {
  const user = await currentSessionUser(core);
  if (!user) {
    throw new core.AuthenticationError("Authentication required. Please sign in.");
  }
  return user;
}

export async function handleGetAuthContext() {
  return invoke(async (core) => {
    const user = await currentSessionUser(core);
    if (!user) return { user: null, accounts: [] };
    return { user, accounts: await core.listAccounts(user.id) };
  });
}

export async function handleGetSession() {
  return invoke(async (core) => ({ user: await currentSessionUser(core) }));
}

export async function handleRegister(data: z.infer<typeof RegisterInput>) {
  return invoke(async (core) => {
    const parsed = RegisterInput.parse(data);
    const user = await core.registerUser(parsed);
    const session = await core.createSession(user.id);
    const { setCookie } = await import("@tanstack/react-start/server");
    setCookie(core.SESSION_COOKIE_NAME, session.token, await sessionCookieOptions());
    return { user };
  });
}

export async function handleLogin(data: z.infer<typeof LoginInput>) {
  return invoke(async (core) => {
    const parsed = LoginInput.parse(data);
    const user = await core.authenticateUser(parsed);
    const session = await core.createSession(user.id);
    const { setCookie } = await import("@tanstack/react-start/server");
    setCookie(core.SESSION_COOKIE_NAME, session.token, await sessionCookieOptions());
    return { user };
  });
}

export async function handleLogout() {
  return invoke(async (core) => {
    const { deleteCookie, getCookie } = await import("@tanstack/react-start/server");
    const token = getCookie(core.SESSION_COOKIE_NAME);
    await core.revokeSession(token);
    deleteCookie(core.SESSION_COOKIE_NAME, { path: "/" });
    return { ok: true };
  });
}

export async function handleGetAccounts() {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    return core.listAccounts(user.id);
  });
}

export async function handleCreateAccount(data: z.infer<typeof AccountInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AccountInput.parse(data);
    const slug = core.slugify(parsed.name);
    const existing = (await core.listAccounts(user.id)).find((account) => account.slug === slug);
    if (existing) {
      throw new core.WaadaError(
        `An account named "${existing.name}" already exists. Open it from the account list.`,
      );
    }
    return core.upsertAccount(parsed, user.id);
  });
}

export async function handleGetBrief(data: z.infer<typeof AccountSlug>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AccountSlug.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    return fakeCore()
      ? fakeBrief(parsed.account)
      : core.brief(parsed.account, { ownerId: user.id });
  });
}

export async function handleGetAnswer(data: z.infer<typeof AskInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AskInput.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    return fakeCore()
      ? fakeAnswer(parsed.account, parsed.question)
      : core.ask(parsed.account, parsed.question, { ownerId: user.id });
  });
}

export async function handleGetCompare(data: z.infer<typeof AccountSlug>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AccountSlug.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    return fakeCore() ? fakeCompare() : core.compare(parsed.account, { ownerId: user.id });
  });
}

export async function handleGetSettings() {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const settings = await core.getLlmSettings(user.id);
    const value = core.redactedSettings(settings);
    const groqKeySource = settings.credentials.groq
      ? "settings"
      : core.getEnv().groqApiKey
        ? "env"
        : "none";
    return {
      model: value.model,
      fallbackModel: value.fallbackModel ?? "",
      groqConfigured: Boolean(value.credentials.groq || core.getEnv().groqApiKey),
      groqKeySource,
    };
  });
}

export async function handleSaveSettings(data: z.infer<typeof SettingsInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = SettingsInput.parse(data);
    const current = await core.getLlmSettings(user.id);
    const credentials = { ...current.credentials };
    if (parsed.apiKey.trim()) credentials.groq = { apiKey: parsed.apiKey.trim() };
    await core.saveLlmSettings(
      {
        ...current,
        provider: "groq",
        model: parsed.model,
        fallbackModel: parsed.fallbackModel || undefined,
        credentials,
      },
      user.id,
    );
    return { ok: true };
  });
}

export async function handleTestSettings() {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const llm = await core.createLLM(user.id);
    return { text: await llm.chat({ system: "Reply with OK.", user: "Test connection." }) };
  });
}

export async function handlePreviewImport(data: z.infer<typeof ImportInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = ImportInput.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    return core.parseFiles(parsed.files, parsed.account, { llm: await core.createLLM(user.id) });
  });
}

export async function handleRunImport(data: z.infer<typeof ImportInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = ImportInput.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    const crmFiles = parsed.files.filter(
      (file) => file.name.replace(/\\/g, "/").split("/").pop()?.toLowerCase() === "crm.json",
    );
    for (const file of crmFiles) await core.saveCrmRecord(parsed.account, file, user.id);
    const parsedFiles = await core.parseFiles(parsed.files, parsed.account, {
      llm: await core.createLLM(user.id),
    });
    return {
      parsed: parsedFiles,
      report: await core.ingest(parsedFiles.interactions, { ownerId: user.id }),
      crmSaved: crmFiles.length > 0,
    };
  });
}

export async function handleGetAppMode() {
  return invoke(async (core) => {
    await requireSessionUser(core);
    return { fakeCore: fakeCore() };
  });
}

export async function handleGetIntegrations() {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const [saved, settings] = await Promise.all([
      core.readJson(core.scopedPath("integrations.json", user.id), Integrations, {}),
      core.getLlmSettings(user.id),
    ]);
    return {
      saved,
      hindsightConfigured: Boolean(core.getEnv().hindsightBaseUrl),
      groqConfigured: Boolean(settings.credentials.groq || core.getEnv().groqApiKey),
    };
  });
}

export async function handleConnectIntegration(data: z.infer<typeof IntegrationInput>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = IntegrationInput.parse(data);
    const file = core.scopedPath("integrations.json", user.id);
    const saved = await core.readJson(file, Integrations, {});
    const next = {
      ...saved,
      [parsed.name]: {
        connected: true,
        connectedAt: new Date().toISOString(),
        label: parsed.label,
      },
    };
    await core.writeJson(file, next);
    return next;
  });
}

export async function handleDisconnectIntegration(data: { name: z.infer<typeof IntegrationName> }) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = z.object({ name: IntegrationName }).parse(data);
    const file = core.scopedPath("integrations.json", user.id);
    const saved = await core.readJson(file, Integrations, {});
    const next = { ...saved, [parsed.name]: { connected: false } };
    await core.writeJson(file, next);
    return next;
  });
}

export async function handleGetPipelineStats(data: z.infer<typeof AccountSlug>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AccountSlug.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    const interactions = await core.readJson(
      core.scopedPath(`interactions/${parsed.account}.json`, user.id),
      z.array(core.Interaction),
      [],
    );
    const latestInteraction = interactions.reduce<string | undefined>(
      (latest, item) => (!latest || item.date > latest ? item.date : latest),
      undefined,
    );
    return {
      interactions: interactions.length,
      latestInteraction,
      sources: Object.fromEntries(
        ["email", "slack", "call", "meeting", "note"].map((type) => [
          type,
          interactions.filter((item) => item.type === type).length,
        ]),
      ),
    };
  });
}

export async function handleGetImportedInteractions(data: z.infer<typeof AccountSlug>) {
  return invoke(async (core) => {
    const user = await requireSessionUser(core);
    const parsed = AccountSlug.parse(data);
    await core.requireAccountAccess(parsed.account, user.id);
    return core.readJson(
      core.scopedPath(`interactions/${parsed.account}.json`, user.id),
      z.array(core.Interaction),
      [],
    );
  });
}
