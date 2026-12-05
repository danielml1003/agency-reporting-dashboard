import { sql } from "drizzle-orm";
import type { Database } from "@/server/db/database";
import { hashPassword } from "@/server/db/password";
import { brands, users } from "@/server/db/schema";
import { ACCOUNTS, type AccountPasswords } from "./accounts";
import { readBrandsTab, type BrandRecord } from "./brands-tab";
import type { Workbook } from "./workbook";

export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type BrandIds = ReadonlyMap<string, number>;

// Decision 13, first seed step: brands from the Brands tab, then the four
// accounts, in one transaction. Upserts keep a second run from adding rows.
export async function seedBrandsAndAccounts(
  db: Database,
  { workbook, passwords }: { workbook: Workbook; passwords: AccountPasswords },
): Promise<void> {
  const brandRecords = readBrandsTab(workbook);
  await db.transaction(async (transaction) => {
    const brandIds = await upsertBrands(transaction, brandRecords);
    await upsertAccounts(transaction, { brandIds, passwords });
  });
}

export async function upsertBrands(transaction: Transaction, records: BrandRecord[]): Promise<BrandIds> {
  const rows = await transaction
    .insert(brands)
    .values(records)
    .onConflictDoUpdate({
      target: brands.slug,
      set: {
        name: sql`excluded.name`,
        targetCostPerNewCustomerCents: sql`excluded.target_cost_per_new_customer_cents`,
        feeRate: sql`excluded.fee_rate`,
        accountManager: sql`excluded.account_manager`,
        internalNotes: sql`excluded.internal_notes`,
        hasDailyData: sql`excluded.has_daily_data`,
      },
    })
    .returning({ id: brands.id, slug: brands.slug });
  return new Map(rows.map((row) => [row.slug, row.id]));
}

export async function upsertAccounts(
  transaction: Transaction,
  { brandIds, passwords }: { brandIds: BrandIds; passwords: AccountPasswords },
): Promise<void> {
  for (const account of ACCOUNTS) {
    const brandId = account.role === "brand" ? requireBrandId(brandIds, account.brandSlug) : null;
    const passwordHash = await hashPassword(requirePassword(passwords, account.accountName));
    const values = { accountName: account.accountName, role: account.role, brandId, passwordHash };
    await transaction
      .insert(users)
      .values(values)
      .onConflictDoUpdate({ target: users.accountName, set: { role: values.role, brandId, passwordHash } });
  }
}

export function requireBrandId(brandIds: BrandIds, slug: string): number {
  const brandId = brandIds.get(slug);
  if (brandId === undefined) {
    throw new Error(`No brand with slug "${slug}" was seeded.`);
  }
  return brandId;
}

function requirePassword(passwords: AccountPasswords, accountName: string): string {
  const password = passwords.get(accountName);
  if (!password) {
    throw new Error(`No password was given for the "${accountName}" account.`);
  }
  return password;
}
