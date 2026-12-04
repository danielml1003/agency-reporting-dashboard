import { NextResponse, type NextRequest } from "next/server";
import { readSessionSecret, SESSION_COOKIE } from "@/server/auth/session";
import { verifySessionToken } from "@/server/auth/session-token";

// Gate 1 (Decision 14): a visitor without a valid session goes to sign-in.
// Pages still check access themselves (gate 2), because a crafted request
// can skip this step (CVE-2025-29927).
// Signed-in responses are built per user, so no shared cache may store them.
const SIGNED_IN_CACHE_CONTROL = "private, no-store";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = readSessionSecret(process.env);
  const session = token ? await verifySessionToken(token, { secret, now: new Date() }) : null;
  if (session) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", SIGNED_IN_CACHE_CONTROL);
    return response;
  }
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Everything except sign-in, Next.js assets and the favicon.
  matcher: ["/((?!login(?:/|$)|_next/static|_next/image|favicon.ico).*)"],
};
