import { ArrowRight, Handshake, LockKey } from "@phosphor-icons/react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { redirectIfAuthenticated, safeRedirectPath } from "../lib/auth-guard";
import { login } from "../lib/server";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Waada" }] }),
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: () => redirectIfAuthenticated(),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const { redirect: redirectTo } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ data: { email, password } });
      await router.invalidate();
      window.location.assign(safeRedirectPath(redirectTo));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in. Try again.");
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
        <Link to="/register" className="nav-cta">
          Create account
        </Link>
      </header>

      <main className="mx-auto my-12 w-full max-w-md">
        <section className="surface p-7 sm:p-8">
          <span className="section-eyebrow">
            <LockKey size={14} weight="duotone" aria-hidden="true" /> WORKSPACE ACCESS
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#f5f7ff]">
            Sign in to Waada
          </h1>
          <p className="mt-2 text-sm text-[#a5b3cc]">
            Access your deal handoffs, promise ledger, and account memory.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="login-email">
              Work email
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-2 w-full px-3.5 py-2.5 text-sm"
                required
              />
            </label>

            <label className="block text-sm font-medium text-[#f5f7ff]" htmlFor="login-password">
              Password
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
              {busy ? "Signing in…" : "Sign in"}
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#a5b3cc]">
            New to Waada?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#00d5ff] underline underline-offset-4 hover:text-white"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-[#7787a6]">
        Protected by server-side sessions and HTTP-only cookies.
      </footer>
    </div>
  );
}
