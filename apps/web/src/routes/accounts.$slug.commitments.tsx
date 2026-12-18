import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AccountHeader, AccountNav, SampleBanner } from "../components/account-nav";
import { commitmentRow } from "../lib/format";
import { getAccounts, getAppMode, getBrief, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/accounts/$slug/commitments")({
  head: () => ({ meta: [{ title: "Promises — Waada" }] }),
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
  component: Commitments,
});

function Commitments() {
  const { brief, mode, accounts, stats } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const accountName = accounts.find((account) => account.slug === slug)?.name ?? slug;
  const [filter, setFilter] = useState("all");
  const [dueOnly, setDueOnly] = useState(false);

  const items = brief.commitments.filter(
    (item) => (filter === "all" || item.status === filter) && (!dueOnly || item.dueDate),
  );

  return (
    <>
      <SampleBanner active={mode.fakeCore} />
      <AccountHeader
        account={accountName}
        interactions={stats.interactions}
        latestInteraction={stats.latestInteraction}
      />
      <AccountNav account={slug} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-xl font-bold text-[#f5f7ff]">Promises</h2>
        <div className="flex flex-wrap gap-2.5">
          <label className="sr-only" htmlFor="status-filter">
            Status
          </label>
          <select
            id="status-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="px-3 py-2 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="unclear">Unclear</option>
            <option value="delivered">Delivered</option>
          </select>
          <button
            type="button"
            aria-pressed={dueOnly}
            onClick={() => setDueOnly((value) => !value)}
            className={
              dueOnly
                ? "action-primary px-3.5 py-2 text-sm"
                : "action-secondary px-3.5 py-2 text-sm"
            }
          >
            Has due date
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm text-[#a5b3cc]" role="status">
        {items.length} of {brief.commitments.length} promises shown.
        {items.length === 0 ? (
          <>
            {" "}
            <button
              type="button"
              className="font-semibold text-[#00d5ff] underline underline-offset-4 hover:text-white"
              onClick={() => {
                setFilter("all");
                setDueOnly(false);
              }}
            >
              Clear filters
            </button>
          </>
        ) : null}
      </p>

      <div className="surface mt-4 overflow-x-auto">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="surface-muted border-b border-[rgba(110,148,235,0.16)] text-xs uppercase tracking-wider">
            <tr>
              <th scope="col" className="p-3.5">
                Status
              </th>
              <th scope="col" className="p-3.5">
                Promise
              </th>
              <th scope="col" className="p-3.5">
                Made by / to
              </th>
              <th scope="col" className="p-3.5">
                Date
              </th>
              <th scope="col" className="p-3.5">
                Due date
              </th>
              <th scope="col" className="p-3.5">
                Evidence
              </th>
              <th scope="col" className="p-3.5">
                Source
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(110,148,235,0.12)]">
            {items.map((item) => {
              const row = commitmentRow(item);
              const statusTone =
                row.status === "delivered"
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : row.status === "open"
                    ? "border-[rgba(0,213,255,0.35)] bg-[rgba(22,139,255,0.16)] text-[#a5f3fc]"
                    : "border-[rgba(110,148,235,0.3)] bg-[rgba(110,148,235,0.12)] text-[#a5b3cc]";

              return (
                <tr
                  key={`${row.source}-${row.promise}`}
                  className="transition-colors hover:bg-[rgba(22,139,255,0.06)]"
                >
                  <td className="p-3.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusTone}`}
                    >
                      {row.status[0]?.toUpperCase()}
                      {row.status.slice(1)}
                    </span>
                  </td>
                  <td className="p-3.5 font-medium text-[#f5f7ff]">{row.promise}</td>
                  <td className="p-3.5 text-[#cbd5e1]">{row.people}</td>
                  <td className="p-3.5 text-[#a5b3cc]">{row.date}</td>
                  <td className="p-3.5 text-[#a5b3cc]">
                    {row.dueDate || "—"}
                    {row.overdue ? (
                      <span className="ml-2 rounded-full border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 text-xs font-semibold text-rose-300">
                        Overdue
                      </span>
                    ) : null}
                  </td>
                  <td className="p-3.5 text-[#cbd5e1]">{row.evidence}</td>
                  <td className="p-3.5 text-[#a5b3cc]">{row.source}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
