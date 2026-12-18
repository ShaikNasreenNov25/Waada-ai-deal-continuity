import { ArrowRight, Brain, Plus } from "@phosphor-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { requireAuthBeforeLoad } from "../lib/auth-guard";
import { formatDate } from "../lib/format";
import { createAccount, getAccounts, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Accounts — Waada" }] }),
  beforeLoad: ({ location }) => requireAuthBeforeLoad({ location }),
  loader: async () => {
    const accounts = await getAccounts();
    return {
      accounts,
      stats: await Promise.all(
        accounts.map(
          async (account) =>
            [account.slug, await getPipelineStats({ data: { account: account.slug } })] as const,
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
        cause instanceof Error ? cause.message : "Something went wrong. Check the server log.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="waada-app-page grid gap-10 text-[#f5f7ff] lg:grid-cols-[1fr_20rem] lg:gap-12">
      <section>
        <p className="page-eyebrow">WORKSPACE / ACCOUNTS</p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f7ff]">
          Your account handoffs
        </h1>

        <p className="mt-2.5 max-w-xl text-[#a5b3cc]">
          Open an account to review open promises, settled objections, and cited history that keep
          the deal moving.
        </p>

        <div className="mt-8 grid gap-3">
          {accounts.length ? (
            accounts.map((account) => {
              const count = statsByAccount[account.slug]?.interactions ?? 0;
              const latest = formatDate(statsByAccount[account.slug]?.latestInteraction ?? null);
              return (
                <Link
                  key={account.slug}
                  to="/accounts/$slug"
                  params={{ slug: account.slug }}
                  className="account-card group flex items-center justify-between gap-4 p-5"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-xl border border-[rgba(22,139,255,0.3)] bg-[linear-gradient(135deg,rgba(22,139,255,0.2),rgba(139,53,255,0.18))] text-[#00d5ff]"
                      aria-hidden="true"
                    >
                      <Brain size={21} weight="duotone" />
                    </span>
                    <div>
                      <p className="font-display font-bold text-[#f5f7ff] transition-colors group-hover:text-[#00d5ff]">
                        {account.name}
                      </p>
                      <p className="mt-1 text-sm text-[#a5b3cc]">
                        {count} {count === 1 ? "source" : "sources"} imported · Latest source{" "}
                        {latest}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    size={18}
                    className="shrink-0 text-[#7787a6] transition-transform group-hover:translate-x-1 group-hover:text-[#00d5ff]"
                    aria-hidden="true"
                  />
                </Link>
              );
            })
          ) : (
            <div className="surface border-dashed p-8 text-center">
              <p className="font-medium text-[#f5f7ff]">No accounts yet</p>
              <p className="mt-1.5 text-sm text-[#a5b3cc]">
                Create your first account on the right to start building its continuity bank.
              </p>
            </div>
          )}
        </div>
      </section>

      <aside id="new-account" className="surface order-first h-fit p-6 lg:order-none">
        <div className="mb-5">
          <p className="page-eyebrow">GET STARTED</p>

          <h2 className="mt-2 text-lg font-bold text-[#f5f7ff]">New account</h2>

          <p className="mt-1.5 text-sm text-[#a5b3cc]">
            Create a dedicated memory bank for an account handoff.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="account-name">
            Account name
            <input
              id="account-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Acme Corp"
              className="mt-2 w-full px-3.5 py-2.5 text-sm"
              required
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="action-primary w-full px-4 py-2.5 text-sm"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            {busy ? "Creating..." : "Create account"}
          </button>

          {error ? (
            <p role="alert" className="alert-error text-sm">
              {error}
            </p>
          ) : null}
        </form>
      </aside>
    </div>
  );
}
