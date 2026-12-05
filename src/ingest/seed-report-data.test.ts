import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { asc } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { brands, daily, dataIssues, users, weeks } from "@/server/db/schema";
import { createMigratedTestDatabase, type TestDatabase } from "@/server/db/test-database";
import { seedReportData } from "./seed-report-data";
import { loadWorkbook, WORKBOOK_PATH } from "./workbook";

const DATABASE_TEST_TIMEOUT_MS = 60_000;

// Test-only values, used against a throwaway database.
const PASSWORDS = new Map([
  ["admin", "test-admin-password"],
  ["nordwell", "test-nordwell-password"],
  ["lumera", "test-lumera-password"],
  ["peak", "test-peak-password"],
]);

async function workbookSha256(): Promise<string> {
  return createHash("sha256").update(await readFile(WORKBOOK_PATH)).digest("hex");
}

describe("seedReportData", () => {
  let database: TestDatabase | undefined;
  let shaBefore: string;

  beforeAll(async () => {
    shaBefore = await workbookSha256();
    database = await createMigratedTestDatabase();
  }, DATABASE_TEST_TIMEOUT_MS);

  afterAll(async () => {
    await database?.drop();
  });

  function db() {
    if (!database) throw new Error("The test database was not created.");
    return database.db;
  }

  // Every stored row, in a fixed order; password hashes are salted, so the
  // accounts are compared without them.
  async function snapshot() {
    return {
      brands: await db().select().from(brands).orderBy(asc(brands.id)),
      weeks: await db().select().from(weeks).orderBy(asc(weeks.id)),
      daily: await db().select().from(daily).orderBy(asc(daily.id)),
      dataIssues: await db().select().from(dataIssues).orderBy(asc(dataIssues.id)),
      users: await db()
        .select({ id: users.id, accountName: users.accountName, role: users.role, brandId: users.brandId })
        .from(users)
        .orderBy(asc(users.id)),
    };
  }

  it(
    "Running the load twice: row counts and values after the second run equal the first",
    async () => {
      const workbook = await loadWorkbook(WORKBOOK_PATH);
      const firstCounts = await seedReportData(db(), { workbook, passwords: PASSWORDS });
      const first = await snapshot();
      const secondCounts = await seedReportData(db(), { workbook: await loadWorkbook(WORKBOOK_PATH), passwords: PASSWORDS });
      const second = await snapshot();

      expect(firstCounts).toEqual({ brands: 3, weeks: 39, daily: 190, dataIssues: 9 });
      expect(secondCounts).toEqual(firstCounts);
      expect(first.weeks).toHaveLength(39);
      expect(first.daily).toHaveLength(190);
      expect(first.dataIssues).toHaveLength(9);
      expect(first.users).toHaveLength(4);
      expect(second).toEqual(first);
    },
    DATABASE_TEST_TIMEOUT_MS,
  );

  it("stores the cleaned values and the brand's original values", async () => {
    const week47 = (await db().select().from(weeks)).find(
      (row) => row.weekNumber === 47 && row.spendCents === 611_714,
    );
    expect(week47).toMatchObject({ feeCents: 91_757, newCustomers: 197, balanceCents: 3_274_603 });
    const issue = (await db().select().from(dataIssues)).find((row) => row.key === "duplicate-week:nordwell:2026-44");
    expect(issue?.originalValues).toEqual({ metaPurchases: 262, orders: 233, newCustomers: 189, revenueCents: 1_432_810 });
  });

  it("Loading leaves the source untouched: the workbook's SHA-256 is unchanged", async () => {
    expect(await workbookSha256()).toBe(shaBefore);
  });
});
