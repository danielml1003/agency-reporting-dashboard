import { expect, test } from "@playwright/test";
import { signInAs } from "./accounts";

const PEAK_BANNER =
  "Your balance is −$4,477. Spend has passed your last top-up. Top up to cover it and keep campaigns running.";

test.describe("the budget banner", () => {
  test("Peak's banner: the exact neutral top-up request", async ({ page }) => {
    await signInAs(page, "peak");
    await expect(page.getByRole("region", { name: "Budget" })).toHaveText(PEAK_BANNER);
  });

  test("Lumera's banner: its $2,370 balance, running out around Saturday 5 Dec, with a top-up request", async ({ page }) => {
    await signInAs(page, "lumera");
    const banner = page.getByRole("region", { name: "Budget" });
    await expect(banner).toContainText("Your balance is $2,370");
    await expect(banner).toContainText("runs out around Saturday 5 Dec");
    await expect(banner).toContainText("Top up before then to keep campaigns running.");
  });

  test("Nordwell's banner: its $23,168 balance and about 24 days left, without asking for a top-up", async ({ page }) => {
    await signInAs(page, "nordwell");
    const banner = page.getByRole("region", { name: "Budget" });
    await expect(banner).toHaveText("Your balance is $23,168: about 24 days of budget left at your recent spend.");
    await expect(banner).not.toContainText(/top up/i);
  });

  test("Peak sees its balance: the admin opening Peak's report sees the same banner", async ({ page }) => {
    await signInAs(page, "admin");
    await page.goto("/brand/peak");
    await expect(page.getByRole("region", { name: "Budget" })).toHaveText(PEAK_BANNER);
  });
});

test.describe("summary, table and chart", () => {
  test("Nordwell's default summary: weeks 46 to 49, week 49 at 3 days so far, $31.86 against a $45 target", async ({
    page,
  }) => {
    await signInAs(page, "nordwell");
    await expect(page.getByRole("radio", { name: "Last 4 weeks" })).toHaveAttribute("aria-checked", "true");
    const summary = page.getByRole("region", { name: "Summary" });
    await expect(summary).toContainText("Last 4 weeks · Weeks of 9 Nov to 30 Nov (the week of 30 Nov: 3 days so far)");
    await expect(summary).toContainText("Cost per new customer$31.86Target $45.00");
  });

  test("the period switch keeps the choice in the URL: Since start covers every week", async ({ page }) => {
    await signInAs(page, "nordwell");
    await page.getByRole("radio", { name: "Since start" }).click();
    await expect(page).toHaveURL("/brand/nordwell?period=since-start");
    const summary = page.getByRole("region", { name: "Summary" });
    await expect(summary).toContainText("Since start · Weeks of 7 Sep to 30 Nov");
    await expect(summary).toContainText("$32.51");
  });

  test("Peak's table and chart: weeks 37 to 49 with Top-up received, and no internal column, against a $40 target", async ({
    page,
  }) => {
    await signInAs(page, "peak");
    const weeks = page.getByRole("region", { name: "Weeks" });
    await expect(weeks.locator("tr[data-week]")).toHaveCount(13);
    await expect(weeks.locator("tr[data-week]").first()).toContainText("Week of 7 Sep");
    const headers = weeks.getByRole("columnheader");
    await expect(headers.filter({ hasText: /^Top-up received$/ })).toHaveCount(1);
    await expect(headers.filter({ hasText: /^(Agency costs|Profit|Comment)$/ })).toHaveCount(0);
    await expect(page.getByRole("figure", { name: "Cost per new customer by week" })).toContainText("Target $40.00");
  });
});
