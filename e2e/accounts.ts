import type { Page } from "@playwright/test";

// Each account, the variable holding its seeded password, and where it lands.
export const ACCOUNTS = [
  { accountName: "admin", passwordVariable: "ADMIN_PASSWORD", landingPath: "/admin" },
  { accountName: "nordwell", passwordVariable: "NORDWELL_PASSWORD", landingPath: "/brand/nordwell" },
  { accountName: "lumera", passwordVariable: "LUMERA_PASSWORD", landingPath: "/brand/lumera" },
  { accountName: "peak", passwordVariable: "PEAK_PASSWORD", landingPath: "/brand/peak" },
] as const;

export type AccountName = (typeof ACCOUNTS)[number]["accountName"];

export function passwordFrom(variable: string): string {
  const password = process.env[variable];
  if (!password) throw new Error(`${variable} is not set; the e2e tests sign in with the seeded passwords.`);
  return password;
}

export function passwordOf(accountName: AccountName): string {
  const account = ACCOUNTS.find((candidate) => candidate.accountName === accountName);
  if (!account) throw new Error(`Unknown account ${accountName}.`);
  return passwordFrom(account.passwordVariable);
}

export async function signIn(page: Page, accountName: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Account name").fill(accountName);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function signInAs(page: Page, accountName: AccountName): Promise<void> {
  const account = ACCOUNTS.find((candidate) => candidate.accountName === accountName);
  await signIn(page, accountName, passwordOf(accountName));
  await page.waitForURL(account?.landingPath ?? "/");
}
