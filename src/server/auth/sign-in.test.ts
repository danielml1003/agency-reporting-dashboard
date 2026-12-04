import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedBrandsAndAccounts } from "@/ingest/seed-brands-and-accounts";
import { loadWorkbook, WORKBOOK_PATH } from "@/ingest/workbook";
import { createMigratedTestDatabase, type TestDatabase } from "@/server/db/test-database";
import { checkCredentials } from "./sign-in";

const DATABASE_TEST_TIMEOUT_MS = 60_000;

// Test-only values, used against a throwaway database.
const PASSWORDS = new Map([
  ["admin", "test-admin-password"],
  ["nordwell", "test-nordwell-password"],
  ["lumera", "test-lumera-password"],
  ["peak", "test-peak-password"],
]);

describe("checkCredentials", () => {
  let database: TestDatabase | undefined;

  beforeAll(async () => {
    database = await createMigratedTestDatabase();
    const workbook = await loadWorkbook(WORKBOOK_PATH);
    await seedBrandsAndAccounts(database.db, { workbook, passwords: PASSWORDS });
  }, DATABASE_TEST_TIMEOUT_MS);

  afterAll(async () => {
    await database?.drop();
  });

  function signIn(accountName: string, password: string) {
    if (!database) throw new Error("The test database was not created.");
    return checkCredentials(database.db, { accountName, password });
  }

  it("each account can sign in and lands on its own page", async () => {
    const landingPaths = [];
    for (const [accountName, password] of PASSWORDS) {
      landingPaths.push((await signIn(accountName, password))?.landingPath);
    }
    expect(landingPaths).toEqual(["/admin", "/brand/nordwell", "/brand/lumera", "/brand/peak"]);
  });

  it("a brand session carries its brand and the admin session none", async () => {
    const lumera = await signIn("lumera", "test-lumera-password");
    const admin = await signIn("admin", "test-admin-password");
    expect(lumera?.session).toMatchObject({ role: "brand", brandId: expect.any(Number) });
    expect(admin?.session).toMatchObject({ role: "admin", brandId: null });
  });

  it("wrong password: no session", async () => {
    expect(await signIn("peak", "not-the-password")).toBeNull();
  });

  it("unknown account: no session", async () => {
    expect(await signIn("nobody", "test-peak-password")).toBeNull();
  });
});
