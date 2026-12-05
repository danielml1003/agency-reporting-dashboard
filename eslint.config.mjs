import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Hard limits from CLAUDE.md ("Size limits"). Blank lines and comments don't count.
const LINE_LIMIT_OPTIONS = { skipBlankLines: true, skipComments: true };
const FUNCTION_LINES_TS = 40;
const FUNCTION_LINES_TSX = 120; // a component, including its JSX
const FILE_LINES = 300;

const TEST_FILES = ["**/*.test.ts", "e2e/**/*.ts"];
const SHADCN_COPIES = ["src/components/ui/**"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "max-lines-per-function": ["error", { max: FUNCTION_LINES_TS, ...LINE_LIMIT_OPTIONS }],
      "max-lines": ["error", { max: FILE_LINES, ...LINE_LIMIT_OPTIONS }],
      "max-params": ["error", 3],
      "max-depth": ["error", 2],
      "react/jsx-max-depth": ["error", { max: 4 }],
      "no-nested-ternary": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "max-lines-per-function": ["error", { max: FUNCTION_LINES_TSX, ...LINE_LIMIT_OPTIONS }],
    },
  },
  {
    // A describe block holds many tests; each test still covers one scenario.
    files: TEST_FILES,
    rules: { "max-lines-per-function": "off", "max-lines": "off" },
  },
  {
    files: SHADCN_COPIES,
    rules: {
      "max-lines-per-function": "off",
      "max-lines": "off",
      "max-params": "off",
      "max-depth": "off",
      "react/jsx-max-depth": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agent tooling, not app code: Impeccable's bundled browser scripts.
    ".claude/**",
  ]),
]);

export default eslintConfig;
