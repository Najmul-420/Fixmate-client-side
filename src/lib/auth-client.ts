
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const LOCAL_APP_URL = "http://localhost:3000";

// Always talk to the current origin in the browser. This keeps the deployed
// app working on any Vercel/preview domain even when NEXT_PUBLIC_APP_URL was
// not provided at build time.
const baseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || LOCAL_APP_URL;

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  getSession,
  useSession,
} = authClient;

export type AuthSessionUser = {
  id: string;
  email: string;
  name?: string;
  image?: string | null;
  role?: string;
};

export async function getJwtToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token();

    const jwtToken = data?.token;

    if (error || !jwtToken) {
      return null;
    }

    return jwtToken;
  } catch {
    return null;
  }
}
