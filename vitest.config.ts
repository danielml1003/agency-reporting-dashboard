import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

// Database tests create and drop their own databases on the DATABASE_URL
// server. Next.js skips .env.local when NODE_ENV is "test", so load it here;
// CI sets DATABASE_URL directly.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

// Unit tests sit next to the code they test; end-to-end tests live in e2e/.
export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    alias: {
      // "server-only" throws outside React Server Components; tests run server
      // modules directly, so they get its empty build.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    // .tsx tests need a DOM environment; add jsdom with the first component test.
    include: ["src/**/*.test.ts"],
    environment: "node",
    env: {
      // Next.js sets this when next.config.ts turns on experimental.authInterrupts;
      // gate 2's forbidden() refuses to run without it.
      __NEXT_EXPERIMENTAL_AUTH_INTERRUPTS: "true",
    },
  },
});
