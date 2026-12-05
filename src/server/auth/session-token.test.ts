import { describe, expect, it } from "vitest";
import { issueSessionToken, verifySessionToken, type Session } from "./session-token";

// Test-only secrets.
const SECRET = "test-secret-that-is-at-least-32-characters-long";
const OTHER_SECRET = "another-test-secret-also-at-least-32-characters";
const ISSUED_AT = new Date("2026-12-03T09:00:00Z");
const DAY_MS = 24 * 60 * 60 * 1000;

const NORDWELL_SESSION: Session = { userId: 2, role: "brand", brandId: 1 };
const ADMIN_SESSION: Session = { userId: 1, role: "admin", brandId: null };

function daysAfterIssue(days: number): Date {
  return new Date(ISSUED_AT.getTime() + days * DAY_MS);
}

function replacePayload(token: string, payload: object): string {
  const [header, , signature] = token.split(".");
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return [header, encodedPayload, signature].join(".");
}

describe("session tokens", () => {
  it("a token is valid on the day it is issued, for a brand and for the admin", async () => {
    for (const session of [NORDWELL_SESSION, ADMIN_SESSION]) {
      const token = await issueSessionToken(session, { secret: SECRET, now: ISSUED_AT });
      expect(await verifySessionToken(token, { secret: SECRET, now: ISSUED_AT })).toEqual(session);
    }
  });

  it("a token is still valid after 6 days", async () => {
    const token = await issueSessionToken(NORDWELL_SESSION, { secret: SECRET, now: ISSUED_AT });
    expect(await verifySessionToken(token, { secret: SECRET, now: daysAfterIssue(6) })).toEqual(NORDWELL_SESSION);
  });

  it("an altered session is treated as signed out", async () => {
    const token = await issueSessionToken(NORDWELL_SESSION, { secret: SECRET, now: ISSUED_AT });
    const issuedAtSeconds = ISSUED_AT.getTime() / 1000;
    const altered = replacePayload(token, {
      role: "admin",
      brandId: null,
      sub: "2",
      iat: issuedAtSeconds,
      exp: issuedAtSeconds + 7 * 24 * 60 * 60,
    });
    expect(await verifySessionToken(altered, { secret: SECRET, now: ISSUED_AT })).toBeNull();
  });

  it("a session issued 8 days ago is treated as signed out", async () => {
    const token = await issueSessionToken(NORDWELL_SESSION, { secret: SECRET, now: ISSUED_AT });
    expect(await verifySessionToken(token, { secret: SECRET, now: daysAfterIssue(8) })).toBeNull();
  });

  it("rotating the secret: a token signed with another secret is treated as signed out", async () => {
    const token = await issueSessionToken(NORDWELL_SESSION, { secret: OTHER_SECRET, now: ISSUED_AT });
    expect(await verifySessionToken(token, { secret: SECRET, now: ISSUED_AT })).toBeNull();
  });

  it("an unsigned token is treated as signed out", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ sub: "1", role: "admin", brandId: null })).toString("base64url");
    expect(await verifySessionToken(`${header}.${payload}.`, { secret: SECRET, now: ISSUED_AT })).toBeNull();
  });

  it("a garbage cookie value is treated as signed out", async () => {
    expect(await verifySessionToken("not-a-token", { secret: SECRET, now: ISSUED_AT })).toBeNull();
  });
});
