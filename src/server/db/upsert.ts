import "server-only";

import { getTableColumns, sql, type SQL, type Table } from "drizzle-orm";

// The `set` clause of an upsert: every column takes the incoming row's value,
// except the identity and the columns the conflict was found on.
export function updateFromIncoming(table: Table, keepColumns: readonly string[]): Record<string, SQL> {
  const columns = Object.entries(getTableColumns(table)).filter(([field]) => field !== "id" && !keepColumns.includes(field));
  return Object.fromEntries(columns.map(([field, column]) => [field, sql.raw(`excluded."${column.name}"`)]));
}
