import "server-only";

import { eq } from "drizzle-orm";
import type { Database } from "./database";
import { brands, users } from "./schema";

export type AccountRecord = {
  userId: number;
  role: "admin" | "brand";
  brandId: number | null;
  brandSlug: string | null;
  passwordHash: string;
};

export async function findAccountByName(db: Database, accountName: string): Promise<AccountRecord | undefined> {
  const [account] = await db
    .select({
      userId: users.id,
      role: users.role,
      brandId: users.brandId,
      brandSlug: brands.slug,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .leftJoin(brands, eq(users.brandId, brands.id))
    .where(eq(users.accountName, accountName))
    .limit(1);
  return account;
}
