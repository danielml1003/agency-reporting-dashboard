import "server-only";

import { cookies } from "next/headers";
import {
  issueSessionToken,
  SESSION_DURATION_SECONDS,
  verifySessionToken,
  type Session,
} from "./session-token";

export type { Session } from "./session-token";

export const SESSION_COOKIE = "session";
const MINIMUM_SECRET_LENGTH = 32;

// Decision 12: page scripts can't read it (HttpOnly), it travels over HTTPS
// only (Secure), and cross-site requests carry it only on top-level
// navigation (SameSite=Lax).
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_DURATION_SECONDS,
} as const;

export async function startSession(session: Session): Promise<void> {
  const token = await issueSessionToken(session, { secret: readSessionSecret(process.env), now: new Date() });
  (await cookies()).set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS);
}

export async function readSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return verifySessionToken(token, { secret: readSessionSecret(process.env), now: new Date() });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export function readSessionSecret(env: Readonly<Record<string, string | undefined>>): string {
  const secret = env.SESSION_SECRET;
  if (!secret || secret.length < MINIMUM_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be set to at least ${MINIMUM_SECRET_LENGTH} characters (see .env.example).`);
  }
  return secret;
}
