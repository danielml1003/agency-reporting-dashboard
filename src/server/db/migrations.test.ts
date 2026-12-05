import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createMigratedTestDatabase } from "./test-database";

const DATABASE_TEST_TIMEOUT_MS = 30_000;

describe("database migrations", () => {
  it(
    "the first migration creates the five tables",
    async () => {
      const database = await createMigratedTestDatabase();
      try {
        const result = await database.db.execute<{ table_name: string }>(
          sql`select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
        );
        const tableNames = result.rows.map((row) => row.table_name);
        expect(tableNames).toEqual(["brands", "daily", "data_issues", "users", "weeks"]);
      } finally {
        await database.drop();
      }
    },
    DATABASE_TEST_TIMEOUT_MS,
  );
});
