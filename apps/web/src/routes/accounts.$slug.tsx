import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireAuthBeforeLoad } from "../lib/auth-guard";

export const Route = createFileRoute("/accounts/$slug")({
  beforeLoad: ({ location }) => requireAuthBeforeLoad({ location }),
  component: Outlet,
});
