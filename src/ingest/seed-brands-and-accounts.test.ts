import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { verifyPassword } from "@/server/db/password";
import { brands, users } from "@/server/db/schema";
import { createMigratedTestDatabase, type TestDatabase } from "@/server/db/test-database";
import { seedBrandsAndAccounts } from "./seed-brands-and-accounts";
import { loadWorkbook, WORKBOOK_PATH, type Workbook } from "./workbook";

const DATABASE_TEST_TIMEOUT_MS = 60_000;

// Test-only values, used against a throwaway database.
const PASSWORDS = new Map([
  ["admin", "test-admin-password"],
  ["nordwell", "test-nordwell-password"],
  ["lumera", "test-lumera-password"],
  ["peak", "test-peak-password"],
]);

describe("seedBrandsAndAccounts", () => {
  let database: TestDatabase | undefined;
  let workbook: Workbook;

  beforeAll(async () => {
    workbook = await loadWorkbook(WORKBOOK_PATH);
    database = await createMigratedTestDatabase();
    await seedBrandsAndAccounts(database.db, { workbook, passwords: PASSWORDS });
  }, DATABASE_TEST_TIMEOUT_MS);

  afterAll(async () => {
    await database?.drop();
  });

  function db() {
    if (!database) throw new Error("The test database was not created.");
    return database.db;
  }

  it("brand rows match the Brands tab", async () => {
    const rows = await db().select().from(brands).orderBy(brands.slug);
    const summary = rows.map(({ slug, name, targetCostPerNewCustomerCents, feeRate, hasDailyData }) => ({
      slug, name, targetCostPerNewCustomerCents, feeRate, hasDailyData,
    }));
    expect(summary).toEqual([
      { slug: "lumera", name: "Lumera Skin", targetCostPerNewCustomerCents: 5500, feeRate: 0.15, hasDailyData: true },
      { slug: "nordwell", name: "Nordwell", targetCostPerNewCustomerCents: 4500, feeRate: 0.15, hasDailyData: true },
      { slug: "peak", name: "Peak & Pine Coffee", targetCostPerNewCustomerCents: 4000, feeRate: 0.15, hasDailyData: false },
    ]);
    expect(rows.every((row) => row.internalNotes.length > 0 && row.accountManager.length > 0)).toBe(true);
  });

  it("each brand account belongs to its own brand and the admin to none", async () => {
    const rows = await db()
      .select({ accountName: users.accountName, role: users.role, brandSlug: brands.slug })
      .from(users)
      .leftJoin(brands, eq(users.brandId, brands.id))
      .orderBy(users.accountName);
    expect(rows).toEqual([
      { accountName: "admin", role: "admin", brandSlug: null },
      { accountName: "lumera", role: "brand", brandSlug: "lumera" },
      { accountName: "nordwell", role: "brand", brandSlug: "nordwell" },
      { accountName: "peak", role: "brand", brandSlug: "peak" },
    ]);
  });

  it("inspecting stored accounts: no plain-text password is present", async () => {
    const rows = await db().select().from(users);
    for (const row of rows) {
      const password = PASSWORDS.get(row.accountName) ?? "";
      expect(row.passwordHash).not.toContain(password);
      expect(await verifyPassword(password, row.passwordHash)).toBe(true);
      expect(await verifyPassword(`${password}-wrong`, row.passwordHash)).toBe(false);
    }
  });

  it(
    "running the seed twice leaves three brands and four accounts",
    async () => {
      await seedBrandsAndAccounts(db(), { workbook, passwords: PASSWORDS });
      expect(await db().$count(brands)).toBe(3);
      expect(await db().$count(users)).toBe(4);
    },
    DATABASE_TEST_TIMEOUT_MS,
  );
});
