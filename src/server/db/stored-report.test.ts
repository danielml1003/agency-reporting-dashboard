import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { DailyRow } from "@/domain/report-data";
import { buildReportData } from "@/ingest/build-report-data";
import { readRawWorkbook } from "@/ingest/raw-workbook";
import { seedReportData } from "@/ingest/seed-report-data";
import { loadWorkbook, WORKBOOK_PATH } from "@/ingest/workbook";
import { loadStoredReport, type StoredReport } from "./stored-report";
import { createMigratedTestDatabase, type TestDatabase } from "./test-database";

const DATABASE_TEST_TIMEOUT_MS = 60_000;

// Test-only values, used against a throwaway database.
const PASSWORDS = new Map([
  ["admin", "test-admin-password"],
  ["nordwell", "test-nordwell-password"],
  ["lumera", "test-lumera-password"],
  ["peak", "test-peak-password"],
]);

describe("loadStoredReport", () => {
  let database: TestDatabase | undefined;
  let stored: StoredReport;

  beforeAll(async () => {
    database = await createMigratedTestDatabase();
    await seedReportData(database.db, { workbook: await loadWorkbook(WORKBOOK_PATH), passwords: PASSWORDS });
    stored = await loadStoredReport(database.db);
  }, DATABASE_TEST_TIMEOUT_MS);

  afterAll(async () => {
    await database?.drop();
  });

  it("reads back the cleaned weeks, daily rows and data issues the seed stored", async () => {
    const raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
    const cleaned = buildReportData(raw);
    // The workbook lists days newest first; the stored report reads them by date.
    const byDate = (days: readonly DailyRow[] | null) =>
      days && days.toSorted((first, second) => (first.date + first.campaign).localeCompare(second.date + second.campaign));
    expect(stored.brands.map(({ slug, weeks, daily }) => ({ slug, weeks, daily }))).toEqual(
      cleaned.brands.map((brand) => ({ ...brand, daily: byDate(brand.daily) })),
    );
    expect(stored.issues).toEqual(cleaned.issues);
  });

  it("reads each brand's settings and internal notes from the Brands tab", async () => {
    const raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
    const settings = (brands: readonly Omit<StoredReport["brands"][number], "id" | "weeks" | "daily">[]) =>
      brands.map(({ slug, name, targetCostPerNewCustomerCents, feeRate, internalNotes }) => ({
        slug,
        name,
        targetCostPerNewCustomerCents,
        feeRate,
        internalNotes,
      }));
    expect(settings(stored.brands)).toEqual(settings(raw.brands));
  });

  it("Peak, without daily data, has no daily rows rather than an empty list", () => {
    expect(stored.brands.find((brand) => brand.slug === "peak")?.daily).toBeNull();
  });
});
