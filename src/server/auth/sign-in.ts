import "server-only";

import { findAccountByName, type AccountRecord } from "@/server/db/accounts";
import { getDatabase } from "@/server/db/client";
import type { Database } from "@/server/db/database";
import { hashPassword, verifyPassword } from "@/server/db/password";
import type { Session } from "./session-token";

// The one message for every failed sign-in, so it never reveals whether the
// account name or the password was wrong (access-control spec).
export const SIGN_IN_FAILED_MESSAGE = "Wrong account name or password";

export type Credentials = { accountName: string; password: string };
export type SignedIn = { session: Session; landingPath: string };

// An unknown account is checked against this hash too, so it takes as long
// as a wrong password and its timing gives nothing away.
let unknownAccountHash: Promise<string> | undefined;

export function signIn(credentials: Credentials): Promise<SignedIn | null> {
  return checkCredentials(getDatabase(), credentials);
}

export async function checkCredentials(db: Database, credentials: Credentials): Promise<SignedIn | null> {
  const account = await findAccountByName(db, credentials.accountName);
  if (!account) {
    unknownAccountHash ??= hashPassword("unknown-account");
    await verifyPassword(credentials.password, await unknownAccountHash);
    return null;
  }
  if (!(await verifyPassword(credentials.password, account.passwordHash))) {
    return null;
  }
  return toSignedIn(account);
}

// Decision 12: the admin lands on the overview, a brand on its own report.
function toSignedIn(account: AccountRecord): SignedIn {
  if (account.role === "admin") {
    return { session: { userId: account.userId, role: "admin", brandId: null }, landingPath: "/admin" };
  }
  if (account.brandId === null || account.brandSlug === null) {
    throw new Error(`Brand account ${account.userId} has no brand.`);
  }
  return {
    session: { userId: account.userId, role: "brand", brandId: account.brandId },
    landingPath: `/brand/${account.brandSlug}`,
  };
}
