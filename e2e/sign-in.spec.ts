import { expect, test, type Page } from "@playwright/test";
import { ACCOUNTS, passwordFrom, passwordOf, signIn } from "./accounts";

const SIGN_IN_FAILED_MESSAGE = "Wrong account name or password";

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

test("wrong password: peak's account name stays filled in and the password is cleared", async ({ page }) => {
  await signIn(page, "peak", "not-the-password");
  await expectSignedOut(page);
  await expect(page.getByLabel("Account name")).toHaveValue("peak");
  await expect(page.getByLabel("Password")).toHaveValue("");
});

test("unknown account: the same message, and still signed out", async ({ page }) => {
  await signIn(page, "nobody", passwordOf("peak"));
  await expectSignedOut(page);
});
