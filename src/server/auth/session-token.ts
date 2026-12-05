import "server-only";

import { jwtVerify, SignJWT, type JWTPayload } from "jose";

// Decision 12: a signed token (JWT, HS256) with the user id, role and brand id,
// valid for 7 days and checked on every request without a database call.
export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const ALGORITHM = "HS256";
const MILLISECONDS_PER_SECOND = 1000;

export type Session =
  | { userId: number; role: "admin"; brandId: null }
  | { userId: number; role: "brand"; brandId: number };

// `now` is passed in so tests can issue and check tokens at fixed times.
export type TokenSettings = { secret: string; now: Date };

export async function issueSessionToken(session: Session, { secret, now }: TokenSettings): Promise<string> {
  const issuedAtSeconds = Math.floor(now.getTime() / MILLISECONDS_PER_SECOND);
  return new SignJWT({ role: session.role, brandId: session.brandId })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(String(session.userId))
    .setIssuedAt(issuedAtSeconds)
    .setExpirationTime(issuedAtSeconds + SESSION_DURATION_SECONDS)
    .sign(encodeSecret(secret));
}

// Returns the session, or null for any token that is altered, expired, signed
// with another secret or malformed: all of them count as signed out.
export async function verifySessionToken(token: string, { secret, now }: TokenSettings): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, encodeSecret(secret), {
      algorithms: [ALGORITHM],
      currentDate: now,
    });
    return toSession(payload);
  } catch {
    // jose throws for every invalid token; the caller treats it as no session.
    return null;
  }
}

function toSession(payload: JWTPayload): Session | null {
  const userId = Number(payload.sub);
  if (!Number.isSafeInteger(userId)) {
    return null;
  }
  if (payload.role === "admin" && payload.brandId === null) {
    return { userId, role: "admin", brandId: null };
  }
  if (payload.role === "brand" && typeof payload.brandId === "number") {
    return { userId, role: "brand", brandId: payload.brandId };
  }
  return null;
}

function encodeSecret(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}
