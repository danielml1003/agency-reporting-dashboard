import { notInArray } from "drizzle-orm";
import type { BrandReportData, DataIssue } from "@/domain/report-data";
import type { Database } from "@/server/db/database";
import { daily, dataIssues, weeks } from "@/server/db/schema";
import { updateFromIncoming } from "@/server/db/upsert";
import type { AccountPasswords } from "./accounts";
import { buildReportData } from "./build-report-data";
import { readRawWorkbook } from "./raw-workbook";
import { requireBrandId, upsertAccounts, upsertBrands, type BrandIds, type Transaction } from "./seed-brands-and-accounts";
import type { Workbook } from "./workbook";

export type SeedCounts = { brands: number; weeks: number; daily: number; dataIssues: number };

// Decision 13: reads the workbook, cleans it and checks the ledger, then
// writes brands, weeks, daily rows, data issues and accounts in one
// transaction. Any failed check stops the seed before anything is written.
// Upserts on natural keys keep a second run from changing anything.
export async function seedReportData(
  db: Database,
  { workbook, passwords }: { workbook: Workbook; passwords: AccountPasswords },
): Promise<SeedCounts> {
  const raw = readRawWorkbook(workbook);
  const data = buildReportData(raw);
  await db.transaction(async (transaction) => {
    const brandIds = await upsertBrands(transaction, raw.brands);
    for (const brand of data.brands) {
      await upsertBrandData(transaction, { brand, brandId: requireBrandId(brandIds, brand.slug) });
    }
    await upsertDataIssues(transaction, { issues: data.issues, brandIds });
    await upsertAccounts(transaction, { brandIds, passwords });
  });
  return {
    brands: raw.brands.length,
    weeks: data.brands.reduce((sum, brand) => sum + brand.weeks.length, 0),
    daily: data.brands.reduce((sum, brand) => sum + (brand.daily?.length ?? 0), 0),
    dataIssues: data.issues.length,
  };
}

async function upsertBrandData(
  transaction: Transaction,
  { brand, brandId }: { brand: BrandReportData; brandId: number },
): Promise<void> {
  await transaction
    .insert(weeks)
    .values(brand.weeks.map((week) => ({ ...week, brandId })))
    .onConflictDoUpdate({
      target: [weeks.brandId, weeks.year, weeks.weekNumber],
      set: updateFromIncoming(weeks, ["brandId", "year", "weekNumber"]),
    });
  if (!brand.daily || brand.daily.length === 0) return;
  await transaction
    .insert(daily)
    .values(brand.daily.map((day) => ({ ...day, brandId })))
    .onConflictDoUpdate({
      target: [daily.brandId, daily.date, daily.campaign],
      set: updateFromIncoming(daily, ["brandId", "date", "campaign"]),
    });
}

// Issue keys come from the code, so a key a fix no longer produces is removed.
async function upsertDataIssues(
  transaction: Transaction,
  { issues, brandIds }: { issues: readonly DataIssue[]; brandIds: BrandIds },
): Promise<void> {
  const rows = issues.map(({ brandSlug, ...issue }) => ({
    ...issue,
    brandId: brandSlug === null ? null : requireBrandId(brandIds, brandSlug),
  }));
  await transaction.delete(dataIssues).where(notInArray(dataIssues.key, rows.map((row) => row.key)));
  if (rows.length === 0) return;
  await transaction
    .insert(dataIssues)
    .values(rows)
    .onConflictDoUpdate({ target: dataIssues.key, set: updateFromIncoming(dataIssues, ["key"]) });
}
