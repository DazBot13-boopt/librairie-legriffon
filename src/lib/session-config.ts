// Shared between lib/session.ts (server components/actions) and proxy.ts,
// which cannot import "server-only" code. No secrets or server-only logic
// live here, just the constants both sides need to agree on.

export const SESSION_COOKIE_NAME = "griffon_session";

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long (see .env.example).",
    );
  }
  return secret;
}
