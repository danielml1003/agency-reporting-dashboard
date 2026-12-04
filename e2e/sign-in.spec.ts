import { expect, test, type Page } from "@playwright/test";

const SIGN_IN_FAILED_MESSAGE = "Wrong account name or password";

// Each account, the variable holding its password, and where it should land.
const ACCOUNTS = [
  { accountName: "admin", passwordVariable: "ADMIN_PASSWORD", landingPath: "/admin" },
  { accountName: "nordwell", passwordVariable: "NORDWELL_PASSWORD", landingPath: "/brand/nordwell" },
  { accountName: "lumera", passwordVariable: "LUMERA_PASSWORD", landingPath: "/brand/lumera" },
  { accountName: "peak", passwordVariable: "PEAK_PASSWORD", landingPath: "/brand/peak" },
];

function passwordFrom(variable: string): string {
  const password = process.env[variable];
  if (!password) throw new Error(`${variable} is not set; the e2e tests sign in with the seeded passwords.`);
  return password;
}

async function signIn(page: Page, accountName: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Account name").fill(accountName);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function expectSignedOut(page: Page): Promise<void> {
  await expect(page.getByRole("alert").filter({ hasText: SIGN_IN_FAILED_MESSAGE })).toBeVisible();
  await expect(page).toHaveURL("/login");
  const cookies = await page.context().cookies();
  expect(cookies.find((cookie) => cookie.name === "session")).toBeUndefined();
}

test("the start page sends visitors to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

for (const account of ACCOUNTS) {
  test(`${account.accountName} signs in and lands on ${account.landingPath}`, async ({ page }) => {
    await signIn(page, account.accountName, passwordFrom(account.passwordVariable));
    await expect(page).toHaveURL(account.landingPath);
    const session = (await page.context().cookies()).find((cookie) => cookie.name === "session");
    expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
  });
}

test("wrong password: peak sees the generic message and stays signed out", async ({ page }) => {
  await signIn(page, "peak", "not-the-password");
  await expectSignedOut(page);
});

test("unknown account: the same message, and still signed out", async ({ page }) => {
  await signIn(page, "nobody", passwordFrom("PEAK_PASSWORD"));
  await expectSignedOut(page);
});
