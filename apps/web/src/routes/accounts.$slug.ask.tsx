import { PaperPlaneRight } from "@phosphor-icons/react";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AccountHeader, AccountNav, SampleBanner, SourceChip } from "../components/account-nav";
import { getAccounts, getAnswer, getAppMode, getPipelineStats } from "../lib/server";

export const Route = createFileRoute("/accounts/$slug/ask")({
  head: () => ({ meta: [{ title: "Ask — Waada" }] }),
  loader: async ({ params }) => {
    const [mode, accounts, stats] = await Promise.all([
      getAppMode(),
      getAccounts(),
      getPipelineStats({ data: { account: params.slug } }),
    ]);
    if (!accounts.some((account) => account.slug === params.slug)) throw notFound();
    if (!stats.interactions) {
      throw redirect({ to: "/accounts/$slug/import", params: { slug: params.slug } });
    }
    return { mode, accounts, stats };
  },
  component: Ask,
});

function Ask() {
  const { mode, accounts, stats } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const accountName = accounts.find((account) => account.slug === slug)?.name ?? slug;
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ question: string; text: string; citations: string[] }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await getAnswer({ data: { account: slug, question } });
      setAnswer({ question, ...result });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SampleBanner active={mode.fakeCore} />
      <AccountHeader
        account={accountName}
        interactions={stats.interactions}
        latestInteraction={stats.latestInteraction}
      />
      <AccountNav account={slug} />
      <h2 className="text-xl font-bold text-[#f5f7ff]">Ask account memory</h2>

      <form onSubmit={submit} className="surface mt-5 max-w-3xl p-6">
        <label htmlFor="question" className="block text-sm font-semibold text-[#f5f7ff]">
          Question
        </label>
        <textarea
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about commitments, timeline shifts, stakeholders, or resolved objections…"
          className="mt-2.5 min-h-28 w-full p-3.5 text-sm"
          required
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {["What did we promise?", "What changed since July?"].map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              onClick={() => setQuestion(suggestion)}
              className="rounded-full border border-[rgba(110,148,235,0.28)] bg-[rgba(22,139,255,0.08)] px-3.5 py-1.5 text-xs font-medium text-[#a5b3cc] transition hover:border-[#00d5ff] hover:text-[#f5f7ff]"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <button type="submit" disabled={busy} className="action-primary mt-5 px-4 py-2.5 text-sm">
          <PaperPlaneRight size={16} weight="bold" aria-hidden="true" />
          {busy ? "Finding context…" : "Ask Waada"}
        </button>
        {error ? (
          <p role="alert" className="alert-error mt-4 text-sm">
            {error}
          </p>
        ) : null}
      </form>

      {answer ? (
        <article aria-live="polite" className="surface mt-7 max-w-3xl p-6">
          <p className="text-sm font-semibold text-[#00d5ff]">You asked: {answer.question}</p>
          <p className="mt-3 leading-7 text-[#f5f7ff]">{answer.text}</p>
          {answer.citations.length ? (
            <>
              <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#a5b3cc]">
                Sources
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[...new Set(answer.citations)].map((citation) => (
                  <SourceChip key={citation} source={citation} />
                ))}
              </div>
            </>
          ) : null}
        </article>
      ) : null}
    </>
  );
}
