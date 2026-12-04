import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

// Unit tests sit next to the code they test; end-to-end tests live in e2e/.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    // .tsx tests need a DOM environment; add jsdom with the first component test.
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
