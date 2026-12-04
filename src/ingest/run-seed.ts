import { loadEnvConfig } from "@next/env";
import { connectToDatabase, readDatabaseUrl } from "@/server/db/database";
import { readAccountPasswords } from "./accounts";
import { seedBrandsAndAccounts } from "./seed-brands-and-accounts";
import { loadWorkbook, WORKBOOK_PATH } from "./workbook";

// `npm run db:seed`. Loads .env.local the way Next.js does; CI sets the
// variables directly. Any failed check stops the seed (CLAUDE.md, "Errors").
async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const passwords = readAccountPasswords(process.env);
  const workbook = await loadWorkbook(WORKBOOK_PATH);
  const connection = connectToDatabase(readDatabaseUrl(process.env));
  try {
    await seedBrandsAndAccounts(connection.db, { workbook, passwords });
  } finally {
    await connection.close();
  }
  console.log("Seeded the brands and the four accounts.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
