import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedBrandsAndAccounts } from "@/ingest/seed-brands-and-accounts";
import { loadWorkbook, WORKBOOK_PATH } from "@/ingest/workbook";
import { findBrandBySlug } from "@/server/db/brands";
import { createMigratedTestDatabase, type TestDatabase } from "@/server/db/test-database";
import { requireAdmin, requireBrandIn } from "./access";
import type { Session } from "./session-token";

const DATABASE_TEST_TIMEOUT_MS = 60_000;
// The control-flow errors Next.js throws for forbidden(), notFound() and redirect().
const FORBIDDEN = "NEXT_HTTP_ERROR_FALLBACK;403";
const NOT_FOUND = "NEXT_HTTP_ERROR_FALLBACK;404";
const REDIRECT_TO_LOGIN = /^NEXT_REDIRECT;.*;\/login;/;

// Test-only values, used against a throwaway database.
const PASSWORDS = new Map([
  ["admin", "test-admin-password"],
  ["nordwell", "test-nordwell-password"],
  ["lumera", "test-lumera-password"],
  ["peak", "test-peak-password"],
]);

async function digestOf(action: () => unknown): Promise<string> {
  try {
    await action();
  } catch (error) {
    if (error instanceof Error && "digest" in error && typeof error.digest === "string") {
      return error.digest;
    }
    throw error;
  }
  return "no error";
}

describe("gate 2: requireAdmin and requireBrand", () => {
  let database: TestDatabase | undefined;
  let nordwell: Session;
  const admin: Session = { userId: 1, role: "admin", brandId: null };

  beforeAll(async () => {
    database = await createMigratedTestDatabase();
    await seedBrandsAndAccounts(database.db, { workbook: await loadWorkbook(WORKBOOK_PATH), passwords: PASSWORDS });
    const brand = await findBrandBySlug(database.db, "nordwell");
    if (!brand) throw new Error("Nordwell was not seeded.");
    nordwell = { userId: 2, role: "brand", brandId: brand.id };
  }, DATABASE_TEST_TIMEOUT_MS);

  afterAll(async () => {
    await database?.drop();
  });

  function requireBrand(session: Session | null, slug: string) {
    if (!database) throw new Error("The test database was not created.");
    return requireBrandIn(database.db, { session, slug });
  }

  it("requireBrand called directly refuses another brand's slug", async () => {
    expect(await digestOf(() => requireBrand(nordwell, "peak"))).toBe(FORBIDDEN);
  });

  it("requireBrand gives a brand account 403, not 404, for a slug that doesn't exist", async () => {
    expect(await digestOf(() => requireBrand(nordwell, "no-such-brand"))).toBe(FORBIDDEN);
  });

  it("requireBrand lets a brand account open its own report", async () => {
    expect(await requireBrand(nordwell, "nordwell")).toMatchObject({ slug: "nordwell", name: "Nordwell" });
  });

  it("requireBrand lets the admin open every brand, and answers 404 for an unknown one", async () => {
    expect(await requireBrand(admin, "peak")).toMatchObject({ slug: "peak" });
    expect(await digestOf(() => requireBrand(admin, "no-such-brand"))).toBe(NOT_FOUND);
  });

  it("the request-level check is bypassed: without a session the page still sends the visitor to sign-in", async () => {
    expect(await digestOf(() => requireBrand(null, "nordwell"))).toMatch(REDIRECT_TO_LOGIN);
    expect(await digestOf(() => requireAdmin(null))).toMatch(REDIRECT_TO_LOGIN);
  });

  it("requireAdmin refuses a brand account", async () => {
    expect(await digestOf(() => requireAdmin(nordwell))).toBe(FORBIDDEN);
    expect(requireAdmin(admin)).toBe(admin);
  });
});
