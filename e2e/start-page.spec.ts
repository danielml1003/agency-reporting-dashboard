import { expect, test } from "@playwright/test";

// Placeholder until task 2.4 replaces the start page with sign-in.
test("the start page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Create Next App");
});
