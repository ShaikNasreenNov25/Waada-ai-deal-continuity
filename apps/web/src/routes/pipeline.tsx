import { Archive, Brain, FileArrowUp, MagicWand, MonitorPlay } from "@phosphor-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { requireAuthBeforeLoad } from "../lib/auth-guard";
import { formatDate } from "../lib/format";
import { getAccounts, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/pipeline")({
  head: () => ({ meta: [{ title: "Pipeline — Waada" }] }),
  beforeLoad: ({ location }) => requireAuthBeforeLoad({ location }),
  validateSearch: z.object({ account: z.string().optional() }),
  loaderDeps: ({ search }) => ({ account: search.account }),
  loader: async ({ deps }) => {
    const accounts = await getAccounts();
    const account = accounts.find((item) => item.slug === deps.account) ?? accounts[0];
    return {
      accounts,
      stats: account ? await getPipelineStats({ data: { account: account.slug } }) : undefined,
    };
  },
  component: Pipeline,
  errorComponent: ({ error }) => (
    <p role="alert" className="alert-error">
      {error instanceof Error ? error.message : "Something went wrong. Check the server log."}
    </p>
  ),
});

function Pipeline() {
  const { accounts, stats } = Route.useLoaderData();
  const selectedSlug = Route.useSearch().account ?? accounts[0]?.slug;
  const stages = [
    [Archive, "Sources", "Email, Slack and transcript uploads"],
    [FileArrowUp, "Ingest", "Parse · dates · people · dedupe"],
    [Brain, "Memory", "One bank per account"],
    [MagicWand, "Agent", "Commitments · landmines · brief · ask"],
    [MonitorPlay, "Surfaces", "Web app · MCP"],
  ] as const;

  return (
    <>
      <p className="page-eyebrow">WORKSPACE / PIPELINE</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f7ff]">Pipeline</h1>
      <p className="mt-2 max-w-2xl text-[#a5b3cc]">
        A clear path from account history to the next conversation.
      </p>

      {accounts.length > 1 ? (
        <label className="mt-5 block max-w-xs text-sm font-medium text-[#f5f7ff]">
          Account
          <select
            value={selectedSlug}
            onChange={(event) => window.location.assign(`/pipeline?account=${event.target.value}`)}
            className="mt-2 w-full px-3 py-2 text-sm"
          >
            {accounts.map((account) => (
              <option key={account.slug} value={account.slug}>
                {account.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <section className="surface mt-8 p-6">
        <div className="timeline-track">
          {stages.map(([Icon, label, description], index) => (
            <div key={label} className="timeline-step">
              <div className="timeline-node-row">
                <div className="timeline-icon-circle" aria-hidden="true">
                  <Icon size={22} weight="duotone" />
                </div>
                <span className="timeline-number">0{index + 1}</span>
              </div>
              {index < stages.length - 1 ? (
                <span className="timeline-connector" aria-hidden="true" />
              ) : null}
              <h3>{label}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      {stats?.interactions ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat value={stats.interactions} label="Interactions stored" />
          <Stat value={formatDate(stats.latestInteraction ?? null)} label="Latest interaction" />
          <Stat
            value={Object.entries(stats.sources)
              .filter(([, count]) => count)
              .map(([type, count]) => `${count} ${type}`)
              .join(" · ")}
            label="Imported sources"
          />
        </div>
      ) : accounts.length ? (
        <p className="surface mt-6 border-dashed p-5 text-sm text-[#a5b3cc]">
          Import files to see this account&apos;s pipeline.{" "}
          <Link
            to="/accounts/$slug/import"
            params={{ slug: selectedSlug ?? accounts[0].slug }}
            className="font-semibold text-[#00d5ff] underline underline-offset-4 hover:text-white"
          >
            Import files
          </Link>
        </p>
      ) : (
        <p className="surface mt-6 border-dashed p-5 text-sm text-[#a5b3cc]">
          Create an account to see its pipeline.
        </p>
      )}

      {accounts.length ? (
        <p className="mt-6 text-sm text-[#7787a6]">
          Showing workspace context for{" "}
          <span className="text-[#a5b3cc]">
            {accounts.find((account) => account.slug === selectedSlug)?.name ?? accounts[0]?.name}
          </span>
          .
        </p>
      ) : null}
    </>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="surface p-5">
      <p className="font-display text-3xl font-bold text-[#f5f7ff]">{value}</p>
      <p className="mt-1.5 text-sm text-[#a5b3cc]">{label}</p>
    </div>
  );
}
