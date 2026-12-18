import { createRouter as createTanStackRouter, Link } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function Pending() {
  return (
    <div role="status" aria-label="Loading" className="max-w-2xl">
      <div className="skeleton h-8 w-56 rounded-lg" />
      <div className="skeleton mt-4 h-4 w-full rounded-lg" />
      <div className="skeleton mt-2 h-4 w-2/3 rounded-lg" />
      <p className="mt-4 text-sm text-[#a5b3cc]">Loading…</p>
    </div>
  );
}

function DefaultError({ error }: { error: unknown }) {
  return (
    <div role="alert" className="alert-error max-w-2xl">
      <p className="font-semibold text-white">Something went wrong.</p>
      <p className="mt-1 text-sm text-[#fecaca]">
        {error instanceof Error ? error.message : "Check the server log and try again."}
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="action-secondary mt-4 px-3.5 py-2 text-sm"
      >
        Try again
      </button>
    </div>
  );
}

function NotFound() {
  return (
    <div className="surface max-w-2xl p-6">
      <p className="page-eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f7ff]">Page not found</h1>
      <p className="mt-3 text-[#a5b3cc]">That page or account does not exist.</p>
      <Link to="/app" className="action-primary mt-5 px-4 py-2.5 text-sm">
        Back to accounts
      </Link>
    </div>
  );
}

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: Pending,
    defaultPendingMs: 300,
    defaultErrorComponent: DefaultError,
    defaultNotFoundComponent: NotFound,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
