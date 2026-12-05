import "server-only";

import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { connectToDatabase, readDatabaseUrl, type Database } from "./database";

const MIGRATIONS_FOLDER = fileURLToPath(new URL("./migrations", import.meta.url));

export type TestDatabase = {
  db: Database;
  drop: () => Promise<void>;
};

// Tests never touch the development data: each one gets its own database on
// the DATABASE_URL server, migrated from scratch, and drops it afterwards.
export async function createMigratedTestDatabase(): Promise<TestDatabase> {
  const serverUrl = readDatabaseUrl(process.env);
  const name = `test_${randomBytes(8).toString("hex")}`;
  await runOnServer(serverUrl, `create database "${name}"`);

  const connection = connectToDatabase(withDatabaseName(serverUrl, name));
  const drop = async () => {
    await connection.close();
    await runOnServer(serverUrl, `drop database if exists "${name}" with (force)`);
  };

  try {
    await migrate(connection.db, { migrationsFolder: MIGRATIONS_FOLDER });
  } catch (error) {
    // Report the migration error even if the cleanup fails as well.
    await drop().catch((dropError: unknown) => console.error("Dropping the test database failed:", dropError));
    throw error;
  }
  return { db: connection.db, drop };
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
