import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { AccountHeader, AccountNav, SampleBanner } from "../components/account-nav";
import { routeErrorMessage } from "../lib/error";
import { getAccounts, getAppMode, getCompare, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/accounts/$slug/compare")({
  head: () => ({ meta: [{ title: "Compare — Waada" }] }),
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
    return { result: await getCompare({ data: { account: params.slug } }), mode, accounts, stats };
  },
  component: Compare,
  errorComponent: ({ error }) => <RouteError error={error} />,
});

function RouteError({ error }: { error: unknown }) {
  return (
    <p role="alert" className="alert-error">
      {routeErrorMessage(error)}
    </p>
  );
}

function Compare() {
  const { result, mode, accounts, stats } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const accountName = accounts.find((account) => account.slug === slug)?.name ?? slug;

  return (
    <>
      <SampleBanner active={mode.fakeCore} />
      <AccountHeader
        account={accountName}
        interactions={stats.interactions}
        latestInteraction={stats.latestInteraction}
      />
      <AccountNav account={slug} />
      <h2 className="text-xl font-bold text-[#f5f7ff]">Compare</h2>
      <p className="mt-2 text-sm text-[#a5b3cc]">
        Compare the CRM record, a plain summary, and Waada&apos;s memory-based brief side by side.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {[
          ["CRM only", "The CRM record, without conversation history.", result.crm],
          ["Summary only", "A compressed view of imported account history.", result.summary],
          ["Waada", "Promises, resolved objections, and recall from account memory.", result.waada],
        ].map(([title, description, content]) => {
          const isWaada = title === "Waada";
          return (
            <article
              key={title}
              className={
                isWaada
                  ? "surface min-h-60 border-[rgba(0,213,255,0.45)] p-5 shadow-[0_0_32px_rgba(22,139,255,0.16)]"
                  : "surface min-h-60 p-5"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-[#f5f7ff]">{title}</h3>
                {isWaada ? (
                  <span className="rounded-full border border-[rgba(0,213,255,0.4)] bg-[rgba(22,139,255,0.16)] px-2.5 py-0.5 text-xs font-semibold text-[#00d5ff]">
                    Memory-backed
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-[#a5b3cc]">{description}</p>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#cbd5e1]">
                {content.trim() || "Nothing to show for this view yet."}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
