
import { ArrowRight } from "@phosphor-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatDate } from "../lib/format";
import {
  createAccount,
  getAccounts,
  getPipelineStats,
} from "../lib/server";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Accounts — Waada" }] }),
  loader: async () => {
    const accounts = await getAccounts();
    return {
      accounts,
      stats: await Promise.all(
        accounts.map(
          async (account) =>
            [
              account.slug,
              await getPipelineStats({ data: { account: account.slug } }),
            ] as const,
        ),
      ),
    };
  },
  component: Dashboard,
});

function Dashboard() {
  const { accounts, stats } = Route.useLoaderData();
  const statsByAccount = Object.fromEntries(stats);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const account = await createAccount({ data: { name } });
      window.location.assign(`/accounts/${account.slug}`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Check the server log.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-10 text-[#f3f4f6] lg:grid-cols-[1fr_18rem] lg:gap-14">
      <section>
        <p className="page-eyebrow">WORKSPACE / ACCOUNTS</p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Your account handoffs
        </h1>

        <p className="mt-3 max-w-xl text-[#a1a1aa]">
          Open an account to review the promises, decisions, and history that
          need continuity.
        </p>

        <div className="mt-10 divide-y divide-[#30323a] border-y border-[#30323a]">
          {accounts.length ? (
            accounts.map((account) => (
              <Link
                key={account.slug}
                to="/accounts/$slug"
                params={{ slug: account.slug }}
                className="group flex items-center justify-between gap-4 py-5 transition-colors hover:bg-white/[0.03]"
              >
                <div>
                  <p className="font-semibold text-white transition-colors group-hover:text-[#a5b4fc]">
                    {account.name}
                  </p>

                  <p className="mt-1 text-sm text-[#a1a1aa]">
                    {statsByAccount[account.slug]?.interactions ?? 0} sources
                    imported · Latest source{" "}
                    {formatDate(
                      statsByAccount[account.slug]?.latestInteraction ?? null,
                    )}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-[#858995] transition-transform group-hover:translate-x-1 group-hover:text-white"
                  aria-hidden="true"
                />
              </Link>
            ))
          ) : (
            <p className="py-8 text-sm text-[#a1a1aa]">
              No accounts yet. Create one to begin.
            </p>
          )}
        </div>
      </section>

      <aside
        id="new-account"
        className="order-first h-fit rounded-xl border border-[#30323a] bg-[#191b21] p-6 lg:order-none"
      >
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#9297a4]">
            GET STARTED
          </p>

          <h2 className="mt-2 text-lg font-semibold text-white">
            New account
          </h2>

          <p className="mt-1 text-sm text-[#a1a1aa]">
            Create an account to start building its history.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label
            className="block text-sm font-medium text-[#e4e4e7]"
            htmlFor="account-name"
          >
            Account name
          </label>

          <input
            id="account-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter account name"
            className="w-full rounded-lg border border-[#3b3e49] bg-[#111318] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-[#707582] focus:border-[#818cf8] focus:ring-2 focus:ring-[#818cf8]/20"
            required
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[#6366f1] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5558e8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Creating..." : "Create account"}
          </button>

          {error ? (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          ) : null}
        </form>
      </aside>
    </div>
  );
}
