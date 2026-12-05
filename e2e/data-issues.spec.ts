import { expect, test } from "@playwright/test";
import { signInAs } from "./accounts";

test.describe("data-issues page", () => {
  test.beforeEach(async ({ page }) => {
    await signInAs(page, "admin");
  });

  test("the overview links to the data-issues log, which has nine entries", async ({ page }) => {
    await page.getByRole("link", { name: "Data issues" }).click();
    await expect(page).toHaveURL("/admin/data-issues");
    await expect(page.getByRole("heading", { level: 1, name: "Data issues" })).toBeVisible();
    await expect(page.getByText("9 data issues found and fixed.")).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(9);
  });

  test("The current workbook's log: the four fixes that changed what the brand was told are marked, the rest are not", async ({
    page,
  }) => {
    await page.goto("/admin/data-issues");
    const marks = page.getByRole("article").locator("[data-slot=badge]");
    await expect(marks).toHaveText(["Yes", "Yes", "Yes", "Yes"]);
    await expect(page.locator('[data-issue="total-rows"] [data-slot=badge]')).toHaveText("Yes");
    await expect(page.locator('[data-issue="text-dates:peak"] [data-slot=badge]')).toHaveCount(0);
  });

  test("Lumera's untracked week is explained: counting it as zero gives $57.97 and wrongly puts Lumera over its $55 target", async ({
    page,
  }) => {
    await page.goto("/admin/data-issues");
    const lumera = page.locator('[data-issue="tracking-gap:lumera:2026-45"]');
    await expect(lumera).toContainText("Lumera Skin week 45 has Meta purchases but no orders");
    await expect(lumera).toContainText(
      "Counting the week as zero new customers would give $57.97 per new customer since start instead of $53.08, " +
        "which would wrongly put Lumera Skin over its $55.00 target.",
    );
  });

  test("The broken profit total: the entry shows the sheet's $5,793.84 and the corrected $5,358.52", async ({ page }) => {
    await page.goto("/admin/data-issues");
    const profit = page.locator('[data-issue="profit-total:nordwell"]');
    await expect(profit).toContainText("$5,793.84");
    await expect(profit).toContainText("$5,358.52 since start");
  });
});

test("a brand tries the data-issues log: peak gets 403 with no log data", async ({ page }) => {
  await signInAs(page, "peak");
  const response = await page.request.get("/admin/data-issues");
  expect(response.status()).toBe(403);
  expect(await response.text()).not.toContain("data issues found and fixed");
});
