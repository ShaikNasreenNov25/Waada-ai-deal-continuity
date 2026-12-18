import { ArrowRight, Handshake, ShieldCheck } from "@phosphor-icons/react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { redirectIfAuthenticated } from "../lib/auth-guard";
import { register } from "../lib/server";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — Waada" }] }),
  beforeLoad: () => redirectIfAuthenticated(),
  component: RegisterPage,
});

function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register({ data: { name, email, password } });
      await router.invalidate();
      window.location.assign("/app");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not register. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="landing flex min-h-screen flex-col justify-between px-5 py-8">
      <div className="landing-grid-bg" aria-hidden="true" />
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Handshake size={20} weight="duotone" />
          </span>
          <span className="brand-wordmark">
            WAADA<span className="brand-dot">.</span>
          </span>
        </Link>
        <Link to="/login" className="nav-cta">
          Sign in
        </Link>
      </header>

      <main className="mx-auto my-12 w-full max-w-md">
        <section className="surface p-7 sm:p-8">
          <span className="section-eyebrow">
            <ShieldCheck size={14} weight="duotone" aria-hidden="true" /> CREATE WORKSPACE ACCOUNT
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#f5f7ff]">
            Get started with Waada
          </h1>
          <p className="mt-2 text-sm text-[#a5b3cc]">
            Each workspace isolates your customer accounts, memory banks, and LLM settings.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="reg-name">
              Full name
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                minLength={2}
                className="mt-2 w-full px-3.5 py-2.5 text-sm"
                required
              />
            </label>

            <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="reg-email">
              Work email
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-2 w-full px-3.5 py-2.5 text-sm"
                required
              />
            </label>

            <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="reg-password">
              Password
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                className="mt-2 w-full px-3.5 py-2.5 text-sm"
                required
              />
            </label>

            {error ? (
              <p role="alert" className="alert-error text-sm">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="action-primary w-full px-4 py-2.5 text-sm"
            >
              {busy ? "Creating account…" : "Create account"}
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#a5b3cc]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#00d5ff] underline underline-offset-4 hover:text-white"
            >
              Sign in
            </Link>
          </p>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-[#7787a6]">
        Passwords are salted and hashed with scrypt; sessions use HTTP-only cookies.
      </footer>
    </div>
  );
}
