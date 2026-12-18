import { Gear, Handshake, House, Plugs, Plus, Rows } from "@phosphor-icons/react";
import {
  createRootRoute,
  HeadContent,
  Link,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { getAccounts } from "../lib/server";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  loader: () => getAccounts(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Waada — deal continuity" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const accounts = Route.useLoaderData();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isLanding = pathname === "/";

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {isLanding ? (
          children
        ) : (
          <>
            <a href="#main-content" className="skip-link">
              Skip to content
            </a>
            <div className="app-frame min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
              <aside className="app-sidebar border-b px-5 py-6 lg:border-r lg:border-b-0">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/"
                    className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#f5f7ff]"
                  >
                    <span className="brand-mark grid size-8 place-items-center" aria-hidden="true">
                      <Handshake size={18} weight="duotone" />
                    </span>
                    <span>
                      WAADA<span className="text-[#00d5ff]">.</span>
                    </span>
                  </Link>
                </div>

                <p className="nav-label mt-6 lg:mt-9">Workspace</p>
                <nav
                  className="mt-2 flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible"
                  aria-label="Workspace"
                >
                  <Link
                    to="/app"
                    className="nav-link shrink-0"
                    activeOptions={{ exact: true }}
                    activeProps={{ className: "nav-link nav-link-active shrink-0" }}
                  >
                    <House size={15} weight="duotone" aria-hidden="true" /> Accounts
                  </Link>
                  <Link
                    to="/pipeline"
                    className="nav-link shrink-0"
                    activeProps={{ className: "nav-link nav-link-active shrink-0" }}
                  >
                    <Rows size={15} weight="duotone" aria-hidden="true" /> Pipeline
                  </Link>
                  <Link
                    to="/integrations"
                    className="nav-link shrink-0"
                    activeProps={{ className: "nav-link nav-link-active shrink-0" }}
                  >
                    <Plugs size={15} weight="duotone" aria-hidden="true" /> Integrations
                  </Link>
                  <Link
                    to="/settings/llm"
                    className="nav-link shrink-0"
                    activeProps={{ className: "nav-link nav-link-active shrink-0" }}
                  >
                    <Gear size={15} weight="duotone" aria-hidden="true" /> Settings
                  </Link>
                </nav>

                <p className="nav-label mt-5 lg:mt-8">Accounts</p>
                <nav
                  className="mt-2 flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible"
                  aria-label="Accounts"
                >
                  {accounts.map((account) => (
                    <Link
                      key={account.slug}
                      to="/accounts/$slug"
                      params={{ slug: account.slug }}
                      className="nav-link shrink-0"
                      activeProps={{ className: "nav-link nav-link-active shrink-0" }}
                    >
                      {account.name}
                    </Link>
                  ))}
                  <Link to="/app" hash="new-account" className="nav-link shrink-0">
                    <Plus size={15} aria-hidden="true" /> New account
                  </Link>
                </nav>
              </aside>
              <main id="main-content" className="min-w-0 px-5 py-8 sm:px-10 lg:py-10">
                {children}
              </main>
            </div>
          </>
        )}
        <Scripts />
      </body>
    </html>
  );
}
