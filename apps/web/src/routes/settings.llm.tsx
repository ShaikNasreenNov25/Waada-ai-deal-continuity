import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { requireAuthBeforeLoad } from "../lib/auth-guard";
import { getSettings, saveSettings, testSettings } from "../lib/server";

export const Route = createFileRoute("/settings/llm")({
  head: () => ({ meta: [{ title: "Settings — Waada" }] }),
  beforeLoad: ({ location }) => requireAuthBeforeLoad({ location }),
  loader: () => getSettings(),
  component: Settings,
});

function Settings() {
  const settings = Route.useLoaderData();
  const [model, setModel] = useState(settings.model);
  const [fallbackModel, setFallback] = useState(settings.fallbackModel ?? "");
  const [apiKey, setApiKey] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedModel, setSavedModel] = useState(settings.model);
  const [savedFallback, setSavedFallback] = useState(settings.fallbackModel ?? "");
  const dirty = model !== savedModel || fallbackModel !== savedFallback || apiKey !== "";

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await saveSettings({ data: { model, fallbackModel, apiKey } });
      setSavedModel(model.trim());
      setSavedFallback(fallbackModel.trim());
      setMessage(
        apiKey.trim()
          ? "Saved. Your key is stored in local Waada settings and remains masked here."
          : "Saved. Your existing key was kept.",
      );
      setApiKey("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    setError("");
    try {
      const result = await testSettings();
      setMessage(result.text.trim() ? "Connection OK." : "Connection returned an empty reply.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <p className="page-eyebrow">WORKSPACE / SETTINGS</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f7ff]">LLM connection</h1>
      <p className="mt-2 text-[#a5b3cc]">
        Groq is the MVP provider. The API key is saved only in local Waada settings.
      </p>
      {settings.groqKeySource === "env" ? (
        <p role="status" className="alert-success mt-4 text-sm">
          Groq key from .env is configured. Save a key here to override it.
        </p>
      ) : null}

      <form onSubmit={save} className="surface mt-7 space-y-5 p-6">
        <div>
          <p className="font-semibold text-[#f5f7ff]">Provider</p>
          <p className="mt-1 text-sm text-[#a5b3cc]">
            Groq — the provider supported in this version.
          </p>
          <p className="mt-2 text-sm text-[#00d5ff]" role="status">
            {settings.groqConfigured
              ? settings.groqKeySource === "env"
                ? "Key status: configured from .env."
                : "Key status: configured in Settings."
              : "Key status: not configured yet."}
          </p>
        </div>

        <label className="block font-medium text-[#f5f7ff]" htmlFor="model">
          Model
          <input
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            list="groq-models"
            aria-describedby="model-help"
            className="mt-2 w-full px-3.5 py-2.5 text-sm"
            required
          />
          <datalist id="groq-models">
            <option value="openai/gpt-oss-120b" />
            <option value="openai/gpt-oss-20b" />
          </datalist>
          <span id="model-help" className="mt-1.5 block text-sm font-normal text-[#a5b3cc]">
            Used for briefs, promises, and answers.
          </span>
        </label>

        <label className="block font-medium text-[#f5f7ff]" htmlFor="fallback">
          Fallback model
          <span className="mt-1 block text-sm font-normal text-[#a5b3cc]">
            Used only if the main model fails or hits a rate limit. Leave blank for none.
          </span>
          <input
            id="fallback"
            value={fallbackModel}
            onChange={(e) => setFallback(e.target.value)}
            className="mt-2 w-full px-3.5 py-2.5 text-sm"
          />
        </label>

        <label className="block font-medium text-[#f5f7ff]" htmlFor="api-key">
          Groq API key
          <input
            id="api-key"
            type="password"
            autoComplete="new-password"
            placeholder="Enter API key"
            aria-describedby="api-key-help"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="mt-2 w-full px-3.5 py-2.5 text-sm"
          />
          <span id="api-key-help" className="mt-1.5 block text-sm font-normal text-[#a5b3cc]">
            Leave blank to keep the current key.
          </span>
        </label>

        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" disabled={busy} className="action-primary px-4 py-2.5 text-sm">
            {busy ? "Working…" : "Save settings"}
          </button>
          <button
            type="button"
            disabled={busy || dirty}
            title={dirty ? "Save your changes first; Test checks the saved settings." : undefined}
            onClick={test}
            className="action-secondary px-4 py-2.5 text-sm"
          >
            Test saved settings
          </button>
        </div>

        {message ? (
          <p role="status" className="alert-success text-sm">
            {message}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="alert-error text-sm">
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}
