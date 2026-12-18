import { ArrowsClockwise } from "@phosphor-icons/react";
import { createFileRoute, notFound, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { AccountHeader, AccountNav, SampleBanner, SourceChip } from "../components/account-nav";
import { routeErrorMessage } from "../lib/error";
import { briefSections, formatDate } from "../lib/format";
import { getAccounts, getAppMode, getBrief, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/accounts/$slug/")({
  head: () => ({ meta: [{ title: "Brief — Waada" }] }),
  loader: async ({ params }) => {
    const [accounts, stats, mode] = await Promise.all([
      getAccounts(),
      getPipelineStats({ data: { account: params.slug } }),
      getAppMode(),
    ]);
    if (!accounts.some((account) => account.slug === params.slug)) throw notFound();
    if (!stats.interactions) {
      throw redirect({ to: "/accounts/$slug/import", params: { slug: params.slug } });
    }
    return { brief: await getBrief({ data: { account: params.slug } }), mode, accounts, stats };
  },
  component: BriefPage,
  errorComponent: ({ error }) => <RouteError error={error} />,
});

function RouteError({ error }: { error: unknown }) {
  return (
    <p role="alert" className="alert-error">
      {routeErrorMessage(error)}
    </p>
  );
}

function BriefPage() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { brief, mode, accounts, stats } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const accountName = accounts.find((account) => account.slug === slug)?.name ?? slug;
  const sections = briefSections(brief.markdown);

  return (
    <>
      <SampleBanner active={mode.fakeCore} />
      <AccountHeader
        account={accountName}
        interactions={stats.interactions}
        latestInteraction={stats.latestInteraction}
        action={
          <button
            type="button"
            disabled={refreshing}
            aria-busy={refreshing}
            onClick={async () => {
              setRefreshing(true);
              try {
                await router.invalidate();
              } finally {
                setRefreshing(false);
              }
            }}
            className="action-primary px-4 py-2 text-sm"
          >
            <ArrowsClockwise
              size={16}
              weight="bold"
              className={refreshing ? "animate-spin" : undefined}
              aria-hidden="true"
            />
            {refreshing ? "Refreshing…" : "Refresh brief"}
          </button>
        }
      />
      <AccountNav account={slug} />

      <section className="mt-6">
        <h2 className="text-xl font-bold text-[#f5f7ff]">Open promises</h2>
        {brief.commitments.every((item) => item.status !== "open") ? (
          <p className="mt-3 text-sm text-[#a5b3cc]">
            No open promises found in the imported history.
          </p>
        ) : null}
        <div className="mt-4 grid gap-3.5">
          {brief.commitments
            .filter((item) => item.status === "open")
            .map((item) => {
              const overdue = Boolean(
                item.dueDate && new Date(item.dueDate).getTime() < Date.now(),
              );
              return (
                <article key={item.source} className="surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="max-w-3xl font-semibold text-[#f5f7ff]">{item.text}</h3>
                    {overdue ? (
                      <span className="rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300">
                        Overdue
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2.5 text-sm text-[#a5b3cc]">
                    {item.madeBy} <span aria-hidden="true">→</span> {item.madeTo} · Made{" "}
                    {formatDate(item.date)}
                    {item.dueDate ? ` · Due ${formatDate(item.dueDate)}` : ""}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">{item.evidence}</p>
                  <div className="mt-4">
                    <SourceChip source={item.source} />
                  </div>
                </article>
              );
            })}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold text-[#f5f7ff]">Don&apos;t reopen</h2>
        {brief.landmines.length === 0 ? (
          <p className="mt-3 text-sm text-[#a5b3cc]">
            No settled objections found in the imported history.
          </p>
        ) : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {brief.landmines.map((item) => (
            <article key={item.topic} className="surface-landmine p-5">
              <h3 className="font-semibold text-[#f5f7ff]">{item.topic}</h3>
              <p className="mt-2.5 text-sm font-semibold text-amber-300">{item.guidance}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#cbd5e1]">{item.whatHappened}</p>
              <p className="mt-2 text-sm text-[#a5b3cc]">
                Settled: {item.resolution}
                {item.date ? ` · ${formatDate(item.date)}` : ""}
              </p>
              <div className="mt-4">
                <SourceChip source={item.source} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-9 grid gap-4 md:grid-cols-2">
        {(["recent changes", "people", "deal story", "customer words"] as const).map((title) =>
          sections[title] ? <BriefDetail key={title} title={title} text={sections[title]} /> : null,
        )}
      </section>
    </>
  );
}

function BriefDetail({ title, text }: { title: string; text: string }) {
  return (
    <article className="surface p-5">
      <h2 className="font-semibold capitalize text-[#f5f7ff]">
        {title === "recent changes"
          ? "What changed"
          : title === "customer words"
            ? "In their words"
            : title}
      </h2>
      <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-[#a5b3cc]">
        {text.replace(/\*\*/g, "")}
      </p>
    </article>
  );
}
