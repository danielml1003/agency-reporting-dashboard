import "server-only";

import { connectToDatabase, readDatabaseUrl, type Database, type DatabaseConnection } from "./database";

let connection: DatabaseConnection | undefined;

// One connection pool per server process, opened on first use.
export function getDatabase(): Database {
  connection ??= connectToDatabase(readDatabaseUrl(process.env));
  return connection.db;
}
