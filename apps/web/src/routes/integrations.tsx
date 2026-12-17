
import {
  Brain,
  Code,
  GoogleLogo,
  type Icon,
  Microphone,
  Plug,
  SlackLogo,
  SquaresFour,
} from "@phosphor-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  connectIntegration,
  disconnectIntegration,
  getIntegrations,
} from "../lib/server";

type Connection = "gmail" | "slack" | "hubspot" | "meet" | "mcp";

type DialogState =
  | {
      name: Connection;
      title: string;
      prompt: string;
      label: string;
    }
  | undefined;

const connectorCards: Array<{
  name: Connection;
  title: string;
  description: string;
  Icon: Icon;
  prompt: string;
  label: string;
}> = [
  {
    name: "gmail",
    title: "Gmail",
    description: "Bring selected account conversations into one handoff.",
    Icon: GoogleLogo,
    prompt: "Save this Gmail connection in your Waada workspace.",
    label: "Google workspace",
  },
  {
    name: "slack",
    title: "Slack",
    description: "Keep the decisions made between messages in view.",
    Icon: SlackLogo,
    prompt: "Save this Slack connection in your Waada workspace.",
    label: "Slack workspace",
  },
  {
    name: "hubspot",
    title: "HubSpot CRM",
    description: "Keep CRM context beside the account record.",
    Icon: SquaresFour,
    prompt: "Save this HubSpot connection in your Waada workspace.",
    label: "HubSpot portal",
  },
  {
    name: "meet",
    title: "Google Meet",
    description: "Capture meeting context through the Chrome extension.",
    Icon: Microphone,
    prompt: "Save this Google Meet connection in your Waada workspace.",
    label: "Chrome extension",
  },
  {
    name: "mcp",
    title: "MCP server",
    description: "Make account context available inside Claude and Cursor.",
    Icon: Code,
    prompt: "Copy this MCP configuration into your client.",
    label: "MCP client",
  },
];

export const Route = createFileRoute("/integrations")({
  head: () => ({ meta: [{ title: "Integrations — Waada" }] }),
  loader: () => getIntegrations(),
  component: Integrations,
  errorComponent: ({ error }) => <ErrorPanel error={error} />,
});

function ErrorPanel({ error }: { error: unknown }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
    >
      {error instanceof Error
        ? error.message
        : "Something went wrong. Check the server log."}
    </p>
  );
}

function Integrations() {
  const initial = Route.useLoaderData();
  const [data, setData] = useState(initial);
  const [dialog, setDialog] = useState<DialogState>();
  const [label, setLabel] = useState("");
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const saved = data.saved;

  useEffect(() => {
    if (!dialog) return;

    dialogRef.current
      ?.querySelector<HTMLElement>("input, button")
      ?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(undefined);
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dialog]);

  async function connect() {
    if (!dialog) return;

    setBusy(true);
    setError("");

    try {
      const saved = await connectIntegration({
        data: {
          name: dialog.name,
          label: label.trim() || dialog.label,
        },
      });

      setData((current) => ({ ...current, saved }));
      setDialog(undefined);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function disconnect(name: Connection) {
    setBusy(true);
    setError("");

    try {
      const saved = await disconnectIntegration({ data: { name } });
      setData((current) => ({ ...current, saved }));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="max-w-3xl">
        <p className="page-eyebrow">WORKSPACE / CONNECTIONS</p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Integrations
        </h1>

        <p className="mt-3 text-[#a1a1aa]">
          Connect the tools your team already uses. Bring conversations,
          decisions, and customer context into one continuous account history.
        </p>
      </div>

      {error ? (
        <div className="mt-5">
          <ErrorPanel error={new Error(error)} />
        </div>
      ) : null}

      <IntegrationGroup
        title="CONNECTED SOURCES"
        cards={connectorCards}
        saved={saved}
        onConnect={(item) => {
          setLabel(item.label);
          setCopied(false);
          setError("");
          setDialog(item);
        }}
        onDisconnect={disconnect}
        busy={busy}
      />

      <section className="mt-12">
        <GroupTitle>MEMORY</GroupTitle>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <StaticCard
            Icon={Brain}
            title="Hindsight"
            description="A memory bank for every account, built for recall."
            status={data.hindsightConfigured ? "Configured" : "Not configured"}
          />
        </div>
      </section>

      <section className="mt-12">
        <GroupTitle>AI MODEL</GroupTitle>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <StaticCard
            Icon={Plug}
            title="Groq"
            description="Turns account history into an actionable handoff."
            status={data.groqConfigured ? "Configured" : "Not configured"}
            action="Open settings"
            to="/settings/llm"
          />
        </div>
      </section>

      {dialog ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: backdrop click-to-close; Escape and Cancel cover keyboard users
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDialog(undefined);
            }
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-title"
            className="w-full max-w-md rounded-xl border border-[#363945] bg-[#191b21] p-6 shadow-2xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#9297a4]">
              WAADA CONNECTION
            </p>

            <h2
              id="connect-title"
              className="mt-2 text-xl font-semibold text-white"
            >
              Connect {dialog.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#a1a1aa]">
              {dialog.prompt}
            </p>

            {dialog.name === "mcp" ? (
              <div className="mt-4">
                <pre className="overflow-auto rounded-lg border border-[#30323a] bg-[#0d0f14] p-3 text-xs text-[#d4d4d8]">
                  {`{ "mcpServers": { "waada": { "command": "waada-mcp" } } }`}
                </pre>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        '{ "mcpServers": { "waada": { "command": "waada-mcp" } } }',
                      );
                      setCopied(true);
                    } catch {
                      setError(
                        "Copy failed. Select the config text and copy it manually.",
                      );
                    }
                  }}
                  className="mt-3 rounded-lg border border-[#414452] px-3 py-2 text-sm font-semibold text-[#e4e4e7] transition hover:bg-white/5"
                >
                  {copied ? "Copied" : "Copy config"}
                </button>
              </div>
            ) : null}

            <label className="mt-5 block text-sm font-medium text-[#e4e4e7]">
              Connection label

              <input
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                className="mt-2 w-full rounded-lg border border-[#3b3e49] bg-[#111318] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-[#707582] focus:border-[#818cf8] focus:ring-2 focus:ring-[#818cf8]/20"
              />
            </label>

            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-400">
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDialog(undefined)}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-[#c4c7d0] transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={connect}
                className="rounded-lg bg-[#6366f1] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5558e8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save connection"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9297a4]">
      {children}
    </h2>
  );
}

function Status({ value }: { value: string }) {
  const connected =
    value.startsWith("Connected") || value === "Configured";

  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
        connected
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-[#414452] bg-[#242630] text-[#a1a1aa]"
      }`}
    >
      {value}
    </span>
  );
}

function StaticCard({
  Icon,
  title,
  description,
  status,
  action,
  to,
}: {
  Icon: Icon;
  title: string;
  description: string;
  status: string;
  action?: string;
  to?: "/settings/llm";
}) {
  return (
    <article className="rounded-xl border border-[#30323a] bg-[#191b21] p-5 transition-colors hover:border-[#505466]">
      <div className="flex items-start gap-3">
        <Mark>
          <Icon size={20} weight="duotone" aria-hidden="true" />
        </Mark>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-white">{title}</h3>
            <Status value={status} />
          </div>

          <p className="mt-2 text-sm leading-5 text-[#a1a1aa]">
            {description}
          </p>

          {action && to ? (
            <Link
              to={to}
              className="mt-4 inline-block py-1 text-sm font-semibold text-[#a5b4fc] transition hover:text-white"
            >
              {action} →
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function Mark({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#414452] bg-[#252833] text-[#a5b4fc]">
      {children}
    </span>
  );
}

function IntegrationGroup({
  title,
  cards,
  saved,
  onConnect,
  onDisconnect,
  busy,
}: {
  title: string;
  cards: typeof connectorCards;
  saved: Record<string, { connected: boolean; label?: string }>;
  onConnect: (item: (typeof connectorCards)[number]) => void;
  onDisconnect: (name: Connection) => void;
  busy: boolean;
}) {
  return (
    <section className="mt-10">
      <GroupTitle>{title}</GroupTitle>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {cards.map((item) => {
          const connection = saved[item.name];
          const connected = connection?.connected;

          return (
            <article
              key={item.name}
              className="rounded-xl border border-[#30323a] bg-[#191b21] p-5 transition-colors hover:border-[#505466]"
            >
              <div className="flex items-start gap-3">
                <Mark>
                  <item.Icon size={21} weight="duotone" aria-hidden="true" />
                </Mark>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">
                      {item.title}
                    </h3>

                    {connected ? (
                      <Status
                        value={`Connected · ${connection.label ?? item.label}`}
                      />
                    ) : (
                      <Status value="Ready" />
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-5 text-[#a1a1aa]">
                    {item.description}
                  </p>

                  {connected ? (
                    <div className="mt-4 flex items-center gap-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDisconnect(item.name)}
                        className="text-sm font-semibold text-red-400 transition hover:text-red-300 disabled:opacity-60"
                      >
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onConnect(item)}
                      className="mt-4 rounded-lg bg-[#6366f1] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5558e8] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
