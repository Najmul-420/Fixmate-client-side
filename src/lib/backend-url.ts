const CANDIDATE_ENV_KEYS = [
  "FIXMATE_API_URL",
  "BACKEND_URL",
  "NEXT_PUBLIC_FIXMATE_API_URL",
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_BETTER_AUTH_URL",
  "NEXT_PUBLIC_BASE_URL",
  "BETTER_AUTH_URL",
] as const;

function isLocalHost(value: string) {
  return /(^|\/\/)(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(value);
}

/**
 * Resolve the FixMate backend origin from environment variables.
 *
 * On Vercel (and other hosted environments) a `localhost` value copied from a
 * local `.env` file can never work, so it is ignored there instead of causing
 * an opaque "Backend API is unavailable" error.
 */
export function getBackendOrigin(): string | null {
  for (const key of CANDIDATE_ENV_KEYS) {
    const raw = process.env[key];
    if (!raw) continue;

    const value = raw.trim();
    if (!value) continue;

    if (process.env.VERCEL && isLocalHost(value)) continue;

    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.origin;
      }
    } catch {
      // Try the next candidate.
    }
  }

  return null;
}
