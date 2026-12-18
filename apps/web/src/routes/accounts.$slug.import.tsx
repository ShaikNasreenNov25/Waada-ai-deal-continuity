import {
  Chats,
  EnvelopeSimple,
  FileArrowUp,
  FileText,
  type Icon,
  Phone,
} from "@phosphor-icons/react";
import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { AccountHeader, AccountNav, SampleBanner } from "../components/account-nav";
import { importPreviewRow } from "../lib/format";
import {
  getAccounts,
  getAppMode,
  getImportedInteractions,
  getPipelineStats,
  previewImport,
  runImport,
} from "../lib/server";

const typeIcons: Record<string, Icon> = {
  email: EnvelopeSimple,
  slack: Chats,
  call: Phone,
  meeting: Phone,
  note: FileText,
};

type Upload = { name: string; data: Uint8Array<ArrayBuffer> };

export const Route = createFileRoute("/accounts/$slug/import")({
  head: () => ({ meta: [{ title: "Sources — Waada" }] }),
  loader: async ({ params }) => {
    const [accounts, stats, interactions, mode] = await Promise.all([
      getAccounts(),
      getPipelineStats({ data: { account: params.slug } }),
      getImportedInteractions({ data: { account: params.slug } }),
      getAppMode(),
    ]);
    if (!accounts.some((account) => account.slug === params.slug)) throw notFound();
    return { accounts, stats, interactions, mode };
  },
  component: ImportPage,
});

function ImportPage() {
  const { slug } = Route.useParams();
  const router = useRouter();
  const { accounts, interactions, stats, mode } = Route.useLoaderData();
  const accountName = accounts.find((account) => account.slug === slug)?.name ?? slug;
  const [files, setFiles] = useState<Upload[]>([]);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewImport>>>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function collect(input: FileList | null) {
    if (!input || input.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const uploaded = await Promise.all(
        [...input].map(async (file) => ({
          name: file.name,
          data: new Uint8Array(await file.arrayBuffer()),
        })),
      );
      setFiles(uploaded);
      setPreview(await previewImport({ data: { account: slug, files: uploaded } }));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong. Check the server log.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const outcome = await runImport({ data: { account: slug, files } });
      setPreview(undefined);
      setFiles([]);
      await router.invalidate();
      setMessage(
        `${outcome.crmSaved ? "CRM record saved. " : ""}Imported ${outcome.report.added}; skipped ${outcome.report.skipped}.${outcome.report.errors.length ? ` ${outcome.report.errors.join(" ")}` : ""}`,
      );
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
      <h2 className="text-xl font-bold text-[#f5f7ff]">Sources</h2>
      {!interactions.length ? (
        <p className="mt-2 text-sm text-[#a5b3cc]">
          Add the departed rep&apos;s emails, Slack exports, and call transcripts to build the
          brief.
        </p>
      ) : null}

      <label
        htmlFor="files"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void collect(event.dataTransfer.files);
        }}
        className="mt-6 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-[rgba(110,148,235,0.34)] bg-[rgba(10,23,48,0.65)] px-6 py-12 text-center transition hover:border-[#00d5ff] hover:bg-[rgba(22,139,255,0.08)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[#00d5ff]"
      >
        <span
          className="mb-3 grid size-12 place-items-center rounded-xl border border-[rgba(22,139,255,0.35)] bg-[linear-gradient(135deg,rgba(22,139,255,0.2),rgba(139,53,255,0.18))] text-[#00d5ff]"
          aria-hidden="true"
        >
          <FileArrowUp size={24} weight="duotone" />
        </span>
        <span className="font-display font-bold text-[#f5f7ff]">
          Drop files here or choose files
        </span>
        <span className="mt-1.5 text-sm text-[#a5b3cc]">
          Emails (.eml), Slack exports (.json), transcripts (.txt, .md, .vtt), audio, or crm.json
        </span>
        <input
          id="files"
          type="file"
          multiple
          accept=".eml,.json,.txt,.md,.vtt,.mp3,.m4a,.wav,.webm"
          className="sr-only"
          onChange={(e) => {
            void collect(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {busy ? (
        <p role="status" className="mt-4 text-sm text-[#00d5ff]">
          Processing files…
        </p>
      ) : null}
      {files.length ? (
        <p className="mt-3 text-sm text-[#a5b3cc]">
          Selected: {files.map((file) => file.name).join(", ")}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="alert-error mt-4 text-sm">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="alert-success mt-4 text-sm">
          {message}
        </p>
      ) : null}

      {preview ? (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#f5f7ff]">
              Review {preview.interactions.length}{" "}
              {preview.interactions.length === 1 ? "interaction" : "interactions"}
            </h2>
            <button
              type="button"
              disabled={!files.length || busy || preview.interactions.length === 0}
              onClick={submit}
              className="action-primary px-4 py-2 text-sm"
            >
              {busy ? "Importing…" : "Import"}
            </button>
          </div>
          {preview.errors.length ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/15 p-3 text-sm text-amber-200"
            >
              {preview.errors.join(" ")}
            </p>
          ) : null}
          <div className="surface mt-4 overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left text-sm">
              <thead className="surface-muted border-b border-[rgba(110,148,235,0.16)] text-xs uppercase tracking-wider">
                <tr>
                  <th scope="col" className="p-3.5">
                    Date
                  </th>
                  <th scope="col" className="p-3.5">
                    Type
                  </th>
                  <th scope="col" className="p-3.5">
                    Title
                  </th>
                  <th scope="col" className="p-3.5">
                    Participants
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(110,148,235,0.12)]">
                {preview.interactions.map((interaction) => {
                  const row = importPreviewRow(interaction);
                  return (
                    <tr key={interaction.sourceId} className="hover:bg-[rgba(22,139,255,0.06)]">
                      <td className="p-3.5 text-[#a5b3cc]">{row.date}</td>
                      <td className="p-3.5 capitalize text-[#00d5ff]">{row.type}</td>
                      <td className="p-3.5 font-medium text-[#f5f7ff]">{row.title}</td>
                      <td className="p-3.5 text-[#a5b3cc]">{row.participants}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {interactions.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-bold text-[#f5f7ff]">Already imported</h2>
          <div className="surface mt-3 divide-y divide-[rgba(110,148,235,0.12)] px-4">
            {interactions.map((interaction) => {
              const Icon = typeIcons[interaction.type] ?? FileText;
              return (
                <article
                  key={interaction.sourceId}
                  className="flex items-center gap-3 py-3.5 text-sm"
                >
                  <Icon
                    size={17}
                    weight="duotone"
                    className="shrink-0 text-[#00d5ff]"
                    aria-hidden="true"
                  />
                  <span className="w-28 shrink-0 text-[#a5b3cc]">
                    {importPreviewRow(interaction).date}
                  </span>
                  <span className="w-16 shrink-0 capitalize text-[#a5b3cc]">
                    {interaction.type}
                  </span>
                  <span className="min-w-0 font-medium text-[#f5f7ff] [overflow-wrap:anywhere]">
                    {interaction.title}
                  </span>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </>
  );
}
