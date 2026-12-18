import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  AccountInput,
  AccountSlug,
  AskInput,
  ImportInput,
  IntegrationInput,
  IntegrationName,
  LoginInput,
  RegisterInput,
  SettingsInput,
} from "./server-handlers";

export const getAuthContext = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetAuthContext } = await import("./server-handlers");
  return handleGetAuthContext();
});

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetSession } = await import("./server-handlers");
  return handleGetSession();
});

export const register = createServerFn({ method: "POST" })
  .validator(RegisterInput)
  .handler(async ({ data }) => {
    const { handleRegister } = await import("./server-handlers");
    return handleRegister(data);
  });

export const login = createServerFn({ method: "POST" })
  .validator(LoginInput)
  .handler(async ({ data }) => {
    const { handleLogin } = await import("./server-handlers");
    return handleLogin(data);
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  const { handleLogout } = await import("./server-handlers");
  return handleLogout();
});

export const getAccounts = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetAccounts } = await import("./server-handlers");
  return handleGetAccounts();
});

export const createAccount = createServerFn({ method: "POST" })
  .validator(AccountInput)
  .handler(async ({ data }) => {
    const { handleCreateAccount } = await import("./server-handlers");
    return handleCreateAccount(data);
  });

export const getBrief = createServerFn({ method: "GET" })
  .validator(AccountSlug)
  .handler(async ({ data }) => {
    const { handleGetBrief } = await import("./server-handlers");
    return handleGetBrief(data);
  });

export const getAnswer = createServerFn({ method: "POST" })
  .validator(AskInput)
  .handler(async ({ data }) => {
    const { handleGetAnswer } = await import("./server-handlers");
    return handleGetAnswer(data);
  });

export const getCompare = createServerFn({ method: "GET" })
  .validator(AccountSlug)
  .handler(async ({ data }) => {
    const { handleGetCompare } = await import("./server-handlers");
    return handleGetCompare(data);
  });

export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetSettings } = await import("./server-handlers");
  return handleGetSettings();
});

export const saveSettings = createServerFn({ method: "POST" })
  .validator(SettingsInput)
  .handler(async ({ data }) => {
    const { handleSaveSettings } = await import("./server-handlers");
    return handleSaveSettings(data);
  });

export const testSettings = createServerFn({ method: "POST" }).handler(async () => {
  const { handleTestSettings } = await import("./server-handlers");
  return handleTestSettings();
});

export const previewImport = createServerFn({ method: "POST" })
  .validator(ImportInput)
  .handler(async ({ data }) => {
    const { handlePreviewImport } = await import("./server-handlers");
    return handlePreviewImport(data);
  });

export const runImport = createServerFn({ method: "POST" })
  .validator(ImportInput)
  .handler(async ({ data }) => {
    const { handleRunImport } = await import("./server-handlers");
    return handleRunImport(data);
  });

export const getAppMode = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetAppMode } = await import("./server-handlers");
  return handleGetAppMode();
});

export const getIntegrations = createServerFn({ method: "GET" }).handler(async () => {
  const { handleGetIntegrations } = await import("./server-handlers");
  return handleGetIntegrations();
});

export const connectIntegration = createServerFn({ method: "POST" })
  .validator(IntegrationInput)
  .handler(async ({ data }) => {
    const { handleConnectIntegration } = await import("./server-handlers");
    return handleConnectIntegration(data);
  });

export const disconnectIntegration = createServerFn({ method: "POST" })
  .validator(z.object({ name: IntegrationName }))
  .handler(async ({ data }) => {
    const { handleDisconnectIntegration } = await import("./server-handlers");
    return handleDisconnectIntegration(data);
  });

export const getPipelineStats = createServerFn({ method: "GET" })
  .validator(AccountSlug)
  .handler(async ({ data }) => {
    const { handleGetPipelineStats } = await import("./server-handlers");
    return handleGetPipelineStats(data);
  });

export const getImportedInteractions = createServerFn({ method: "GET" })
  .validator(AccountSlug)
  .handler(async ({ data }) => {
    const { handleGetImportedInteractions } = await import("./server-handlers");
    return handleGetImportedInteractions(data);
  });
