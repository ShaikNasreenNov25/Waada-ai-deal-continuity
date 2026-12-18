import { redirect } from "@tanstack/react-router";
import { getSession } from "./server";

export async function requireAuthBeforeLoad({ location }: { location: { pathname: string } }) {
  const { user } = await getSession();
  if (!user) {
    throw redirect({
      to: "/login",
      search: { redirect: safeRedirectPath(location.pathname) },
    });
  }
  return { user };
}

export async function redirectIfAuthenticated() {
  const { user } = await getSession();
  if (user) {
    throw redirect({ to: "/app" });
  }
}

export function safeRedirectPath(value: string | undefined): string {
  if (!value?.startsWith("/") || value.startsWith("//")) return "/app";
  return value;
}
