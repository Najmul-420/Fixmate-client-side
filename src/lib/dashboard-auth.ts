
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  dashboardPathForRole,
  isUserRole,
  type UserRole,
} from "@/lib/user-role";
import { getBackendOrigin } from "@/lib/backend-url";

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
};

export async function getDashboardUserFromHeaders(
  requestHeaders: Headers,
): Promise<DashboardUser | null> {
  const cookie = requestHeaders.get("cookie");
  if (!cookie) return null;

  const backendOrigin = getBackendOrigin();
  if (!backendOrigin) {
    throw new Error(
      "FIXMATE_API_URL is required to verify dashboard sessions.",
    );
  }

  const sessionUrl = new URL("/api/auth/get-session", backendOrigin);
  sessionUrl.searchParams.set("disableCookieCache", "true");

  const response = await fetch(sessionUrl, {
    headers: {
      cookie,
      // The backend's requireSameOrigin middleware accepts allowlisted origins
      // and same-host requests. Sending these keeps the server-to-server session
      // lookup consistent with the /api proxy.
      origin: new URL(backendOrigin).origin,
      "x-forwarded-host": new URL(backendOrigin).host,
      "x-forwarded-proto": new URL(backendOrigin).protocol.slice(0, -1),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Better Auth session lookup failed with status ${response.status}.`,
    );
  }

  const session: unknown = await response.json();

  if (session === null) return null;

  if (
    typeof session !== "object" ||
    !("user" in session) ||
    typeof session.user !== "object" ||
    session.user === null
  ) {
    throw new Error("Better Auth returned an invalid session response.");
  }

  const user = session.user;

  if (
    !("id" in user) ||
    typeof user.id !== "string" ||
    !("name" in user) ||
    typeof user.name !== "string" ||
    !("email" in user) ||
    typeof user.email !== "string" ||
    !("role" in user) ||
    typeof user.role !== "string" ||
    !isUserRole(user.role)
  ) {
    return null;
  }

  const image =
    "image" in user &&
    (typeof user.image === "string" || user.image === null)
      ? user.image
      : null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    image,
  };
}

export async function requireDashboardUser(
  role?: UserRole,
): Promise<DashboardUser> {
  await connection();

  const user = await getDashboardUserFromHeaders(await headers());

  if (!user) redirect("/sign-in");

  if (role && user.role !== role) {
    redirect(dashboardPathForRole(user.role));
  }

  return user;
}
