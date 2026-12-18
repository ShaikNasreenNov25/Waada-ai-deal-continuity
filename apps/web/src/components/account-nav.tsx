import { Chats, EnvelopeSimple, FileText, type Icon, Phone } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { sourceDisplay } from "../lib/format";

export function AccountNav({ account }: { account: string }) {
  const links = [
    ["Brief", "/accounts/$slug"],
    ["Promises", "/accounts/$slug/commitments"],
    ["Ask", "/accounts/$slug/ask"],
    ["Sources", "/accounts/$slug/import"],
    ["Compare", "/accounts/$slug/compare"],
  ] as const;

  return (
    <nav
      aria-label="Account"
      className="mb-8 flex flex-wrap gap-2 border-b border-[rgba(110,148,235,0.16)] pb-3 text-sm font-medium"
    >
      {links.map(([label, to]) => (
        <Link
          key={label}
          to={to}
          params={{ slug: account }}
          className="rounded-lg border border-transparent px-3.5 py-2 text-[#a5b3cc] transition hover:border-[rgba(22,139,255,0.28)] hover:bg-[rgba(22,139,255,0.1)] hover:text-[#f5f7ff]"
          activeOptions={{ exact: true }}
          activeProps={{
            className:
              "rounded-lg border border-[rgba(0,213,255,0.4)] bg-[linear-gradient(135deg,rgba(22,139,255,0.22),rgba(139,53,255,0.2))] px-3.5 py-2 font-semibold text-[#f5f7ff] shadow-[0_0_18px_rgba(22,139,255,0.18)]",
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AccountHeader({
  account,
  interactions,
  latestInteraction,
  action,
}: {
  account: string;
  interactions: number;
  latestInteraction?: string;
  action?: React.ReactNode;
}) {
  const summary = interactions
    ? `${interactions} ${interactions === 1 ? "source" : "sources"} · latest source ${
        sourceDisplay(latestInteraction ?? "").date ?? "—"
      }`
    : "No files yet";

  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="page-eyebrow">ACCOUNT MEMORY</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f7ff]">{account}</h1>
        <p className="mt-1.5 text-sm text-[#a5b3cc]">{summary}</p>
      </div>
      {action}
    </header>
  );
}

export function SampleBanner({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <p
      role="status"
      className="mb-5 rounded-xl border border-[rgba(0,213,255,0.28)] bg-[rgba(22,139,255,0.1)] px-4 py-3 text-sm text-[#a5f3fc]"
    >
      Sample data is active. Brief, Promises, Ask, and Compare use deterministic examples.
    </p>
  );
}

const sourceIcons: Record<ReturnType<typeof sourceDisplay>["type"], Icon> = {
  email: EnvelopeSimple,
  slack: Chats,
  call: Phone,
  note: FileText,
};

export function SourceChip({ source }: { source: string }) {
  const detail = sourceDisplay(source);
  const Icon = sourceIcons[detail.type];
  return (
    <span className="source-chip">
      <Icon size={14} weight="bold" aria-hidden="true" />
      {detail.date ? <span>{detail.date}</span> : null}
      <span className="truncate" title={detail.title}>
        {detail.title}
      </span>
    </span>
  );
}
