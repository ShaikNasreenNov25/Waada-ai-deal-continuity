import {
  ArrowRight,
  ArrowsLeftRight,
  ArrowUpRight,
  Brain,
  ChatCircleText,
  Chats,
  CheckCircle,
  ClockCounterClockwise,
  Code,
  Cpu,
  Database,
  EnvelopeSimple,
  FileArrowUp,
  FileText,
  Handshake,
  Lightning,
  List,
  MagicWand,
  MonitorPlay,
  Phone,
  PlugsConnected,
  ShieldCheck,
  Sparkle,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Waada — Never lose a deal when a rep leaves" },
      {
        name: "description",
        content:
          "Waada remembers every promise, objection, and decision from the departed rep's emails, Slack, and calls, then briefs the new owner in a minute.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "Promise Ledger",
    text: "Open, overdue, and delivered promises with the evidence behind each one.",
    color: "blue",
  },
  {
    icon: ClockCounterClockwise,
    number: "02",
    title: "Don't Reopen",
    text: "Settled objections the next owner should not reopen.",
    color: "purple",
  },
  {
    icon: FileText,
    number: "03",
    title: "Brief",
    text: "A focused starting point before the next customer conversation.",
    color: "cyan",
  },
  {
    icon: ChatCircleText,
    number: "04",
    title: "Ask with Sources",
    text: "Trace a change or decision back to the original account history.",
    color: "blue",
  },
  {
    icon: ArrowsLeftRight,
    number: "05",
    title: "Compare",
    text: "Read Waada alongside CRM-only and summary-only views.",
    color: "purple",
  },
  {
    icon: Brain,
    number: "06",
    title: "Per-account Memory",
    text: "Keep each account's context separate and recallable.",
    color: "cyan",
  },
] as const;

const stages = [
  {
    number: "01",
    icon: EnvelopeSimple,
    title: "Sources",
    detail: "Emails, Slack, calls.",
  },
  {
    number: "02",
    icon: FileArrowUp,
    title: "Ingest",
    detail: "Parse and organize.",
  },
  {
    number: "03",
    icon: Brain,
    title: "Memory",
    detail: "One bank per account.",
  },
  {
    number: "04",
    icon: MagicWand,
    title: "Agent",
    detail: "Find promises and risks.",
  },
  {
    number: "05",
    icon: MonitorPlay,
    title: "Surfaces",
    detail: "Briefs, answers, comparison.",
  },
] as const;

const integrations = [
  {
    icon: EnvelopeSimple,
    name: "Email exports",
    meta: "Supported (.eml)",
  },
  {
    icon: Chats,
    name: "Slack exports",
    meta: "Supported (.json)",
  },
  {
    icon: Phone,
    name: "Call transcripts",
    meta: "Supported (.txt, .vtt)",
  },
  {
    icon: Database,
    name: "CRM records",
    meta: "Supported (crm.json)",
  },
  {
    icon: Code,
    name: "MCP",
    meta: "Stdio tool server",
  },
  {
    icon: Brain,
    name: "Hindsight",
    meta: "Memory bank engine",
  },
  {
    icon: Cpu,
    name: "Groq",
    meta: "LLM inference",
  },
] as const;

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="landing">
      <div className="landing-grid-bg" aria-hidden="true" />
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="ambient ambient-three" aria-hidden="true" />

      <header className="landing-nav">
        <div className="nav-inner">
          <Link to="/" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Handshake size={20} weight="duotone" />
            </span>
            <span className="brand-wordmark">
              WAADA<span className="brand-dot">.</span>
            </span>
          </Link>

          <nav className="landing-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it Works</a>
            <a href="#integrations">Integrations</a>
          </nav>

          <div className="nav-right">
            <Link
              to="/login"
              className="hidden text-sm font-medium text-[#a5b3cc] transition hover:text-white md:inline-block"
            >
              Sign in
            </Link>
            <Link to="/app" className="nav-cta">
              Open Dashboard <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className={`mobile-nav-drawer ${menuOpen ? "is-open" : ""}`}
        >
          {(
            [
              ["features", "Features"],
              ["how-it-works", "How it Works"],
              ["integrations", "Integrations"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              }}
              className="py-2 text-left text-sm font-medium text-[#a5b3cc] hover:text-white"
            >
              {label}
            </button>
          ))}
          <Link
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="py-2 text-sm font-medium text-[#a5b3cc] hover:text-white"
          >
            Sign in
          </Link>
          <Link to="/app" onClick={() => setMenuOpen(false)} className="button-primary mt-1 w-full">
            Open Dashboard <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="live-dot" aria-hidden="true" />
                AI-POWERED DEAL CONTINUITY
              </div>

              <h1>
                Never lose a <span className="gradient-text">deal</span> when a rep leaves.
              </h1>

              <p className="hero-description">
                Waada remembers every promise, objection, and decision from the departed rep&apos;s
                emails, Slack, and calls, then briefs the new owner in a minute.
              </p>

              <div className="hero-actions">
                <Link to="/app" className="button-primary">
                  Open Dashboard <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
                <a href="#how-it-works" className="button-secondary">
                  See How It Works <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>

              <div className="hero-trust">
                <span>
                  <CheckCircle size={16} weight="fill" aria-hidden="true" /> Per-account memory
                  banks
                </span>
                <span>
                  <CheckCircle size={16} weight="fill" aria-hidden="true" /> Evidence-backed answers
                </span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-glow" aria-hidden="true" />
              <div className="visual-orbit orbit-one" aria-hidden="true" />
              <div className="visual-orbit orbit-two" aria-hidden="true" />

              <div className="hero-particles" aria-hidden="true">
                <span className="particle particle-1" />
                <span className="particle particle-2" />
                <span className="particle particle-3" />
                <span className="particle particle-4" />
                <span className="particle particle-5" />
                <span className="particle particle-6" />
              </div>

              <div className="handshake-stage">
                <div className="energy-ring energy-ring-blue" aria-hidden="true" />
                <div className="energy-ring energy-ring-purple" aria-hidden="true" />
                <div className="handshake-art-wrap">
                  <img
                    src="/hero-handshake.jpg"
                    alt="3D electric blue and violet holographic handshake on a glowing circular platform"
                    className="handshake-3d-image"
                  />
                </div>
              </div>

              <div className="visual-label visual-label-top">
                <span className="visual-label-icon" aria-hidden="true">
                  <Brain size={18} weight="duotone" />
                </span>
                <span>
                  <strong>Account memory</strong>
                  <small>Every promise &amp; decision</small>
                </span>
                <span className="status-indicator" aria-hidden="true" />
              </div>

              <div className="visual-label visual-label-bottom">
                <span className="success-icon" aria-hidden="true">
                  <ShieldCheck size={20} weight="duotone" />
                </span>
                <span>
                  <strong>Seamless handoff</strong>
                  <small>Briefed in one minute</small>
                </span>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>BUILT FOR CONTINUOUS CUSTOMER RELATIONSHIPS</span>
            <div className="hero-bottom-line" aria-hidden="true" />
            <span>EVERY PROMISE REMEMBERED</span>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-container">
            <div className="section-heading">
              <span className="section-eyebrow">
                <Sparkle size={15} weight="duotone" aria-hidden="true" /> WHAT STAYS WITH THE
                ACCOUNT
              </span>
              <h2>
                The context a new owner <span className="gradient-text">needs.</span>
              </h2>
              <p>
                Summaries tell you what happened. Waada tells you what you owe, what was already
                settled, and where every answer came from.
              </p>
            </div>

            <div className="features-grid">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.number} className={`feature-card feature-${feature.color}`}>
                    <div className="feature-top">
                      <div className="feature-icon" aria-hidden="true">
                        <Icon size={24} weight="duotone" />
                      </div>
                      <span className="feature-number">{feature.number}</span>
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="process-section" id="how-it-works">
          <div className="section-container">
            <div className="section-heading">
              <span className="section-eyebrow">
                <Lightning size={15} weight="duotone" aria-hidden="true" /> HOW IT WORKS
              </span>
              <h2>
                From account history to a <span className="gradient-text">clear next step.</span>
              </h2>
              <p>
                Five structured stages convert scattered exports into a recallable account memory
                and an actionable handoff brief.
              </p>
            </div>

            <div className="timeline-track">
              {stages.map((stage, index) => {
                const Icon = stage.icon;
                return (
                  <article className="timeline-step" key={stage.number}>
                    <div className="timeline-node-row">
                      <div className="timeline-icon-circle" aria-hidden="true">
                        <Icon size={24} weight="duotone" />
                      </div>
                      <span className="timeline-number">{stage.number}</span>
                    </div>
                    {index < stages.length - 1 ? (
                      <span className="timeline-connector" aria-hidden="true" />
                    ) : null}
                    <h3>{stage.title}</h3>
                    <p>{stage.detail}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="integrations-section" id="integrations">
          <div className="section-container">
            <div className="integration-panel">
              <div className="integration-header-row">
                <div className="integration-copy">
                  <span className="section-eyebrow">
                    <PlugsConnected size={15} weight="duotone" aria-hidden="true" /> INTEGRATIONS
                    &amp; RUNTIME
                  </span>
                  <h2>Import exports today; direct connections are planned.</h2>
                  <p>
                    Drop exported emails, Slack history, transcripts, and CRM snapshots into any
                    account workspace, backed by Hindsight memory, Groq inference, and an MCP
                    server.
                  </p>
                </div>

                <Link to="/integrations" className="button-primary">
                  View Integrations <ArrowRight size={17} weight="bold" aria-hidden="true" />
                </Link>
              </div>

              <div className="integration-strip">
                {integrations.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="integration-tile">
                      <span className="integration-tile-icon" aria-hidden="true">
                        <Icon size={19} weight="duotone" />
                      </span>
                      <strong>{item.name}</strong>
                      <span>{item.meta}</span>
                    </div>
                  );
                })}
              </div>

              <p className="integration-disclaimer">
                File imports (.eml, Slack JSON, transcripts, crm.json) and MCP tools are active
                today; direct live OAuth sync for Gmail, Slack, and HubSpot is planned.
              </p>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="cta-glow" aria-hidden="true" />
          <div className="section-container cta-content">
            <span className="section-eyebrow">
              <UsersThree size={16} weight="duotone" aria-hidden="true" /> CONTINUITY FOR EVERY
              HANDOFF
            </span>
            <h2>
              People may change.
              <br />
              <span className="gradient-text">Your context shouldn&apos;t.</span>
            </h2>
            <p>
              Give every new account owner the commitments, settled objections, and cited history to
              step into the next call with confidence.
            </p>
            <Link to="/app" className="button-primary">
              Open Dashboard <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-inner">
          <Link to="/" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Handshake size={16} weight="duotone" />
            </span>
            <span className="brand-wordmark">
              WAADA<span className="brand-dot">.</span>
            </span>
          </Link>
          <p>Every promise remembered, every handoff seamless.</p>
          <span className="footer-copy">© 2026 WAADA</span>
        </div>
      </footer>
    </div>
  );
}
