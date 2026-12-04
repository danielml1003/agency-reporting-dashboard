import "server-only";

import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, Pool } from "pg";
import * as schema from "./schema";

const MIGRATIONS_FOLDER = fileURLToPath(new URL("./migrations", import.meta.url));

export type TestDatabase = {
  db: NodePgDatabase<typeof schema>;
  drop: () => Promise<void>;
};

// Tests never touch the development data: each one gets its own database on
// the DATABASE_URL server, migrated from scratch, and drops it afterwards.
export async function createMigratedTestDatabase(): Promise<TestDatabase> {
  const serverUrl = readDatabaseUrl();
  const name = `test_${randomBytes(8).toString("hex")}`;
  await runOnServer(serverUrl, `create database "${name}"`);

  const pool = new Pool({ connectionString: withDatabaseName(serverUrl, name) });
  const db = drizzle(pool, { schema });
  const drop = async () => {
    await pool.end();
    await runOnServer(serverUrl, `drop database if exists "${name}" with (force)`);
  };

  try {
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  } catch (error) {
    // Report the migration error even if the cleanup fails as well.
    await drop().catch((dropError: unknown) => console.error("Dropping the test database failed:", dropError));
    throw error;
  }
  return { db, drop };
}

function readDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set; database tests need a Postgres server (see .env.example).");
  }
  return url;
}

function withDatabaseName(serverUrl: string, name: string): string {
  const url = new URL(serverUrl);
  url.pathname = `/${name}`;
  return url.toString();
}

async function runOnServer(serverUrl: string, statement: string): Promise<void> {
  const client = new Client({ connectionString: serverUrl });
  await client.connect();
  try {
    await client.query(statement);
  } finally {
    await client.end();
  }
}
