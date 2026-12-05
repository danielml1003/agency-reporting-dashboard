import { expect, test, type Page } from "@playwright/test";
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

  test("Nordwell's table scrolls from the keyboard: its scroll area is a focusable Weeks region, and each week heads its row", async ({
    page,
  }) => {
    await signInAs(page, "nordwell");
    const scrollArea = page.locator("[data-slot=table-container]");
    await expect(scrollArea).toHaveRole("region");
    await expect(scrollArea).toHaveAccessibleName("Weeks");
    await expect(page.getByRole("rowheader", { name: /^Week of 9 Nov/ })).toBeVisible();
    await scrollArea.focus();
    await expect(scrollArea).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => scrollArea.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  });

  test("the chart is named for screen readers: the keyboard-operable chart reads as Cost per new customer by week", async ({
    page,
  }) => {
    await signInAs(page, "nordwell");
    const chart = page.getByRole("figure", { name: "Cost per new customer by week" }).getByRole("application");
    await expect(chart).toHaveAccessibleName("Cost per new customer by week");
  });
});

test.describe("corrected weeks", () => {
  test("Nordwell week 47: the week of 16 Nov is corrected to $6,117 and 197, beside what the report said, with why", async ({
    page,
  }) => {
    await signInAs(page, "nordwell");
    const week = page.locator('tr[data-week="2026-47"]');
    await expect(week).toContainText("Week of 16 Nov");
    await expect(week).toContainText("Corrected");
    await expect(week.getByRole("cell").filter({ hasText: "(report said $5,195)" })).toContainText("$6,117");
    await expect(week.getByRole("cell").filter({ hasText: "(report said 167)" })).toContainText("197");
    await expect(page.locator('tr[data-week-note="2026-47"]')).toHaveText(
      "Sunday 22 Nov was left out of this week's report. Your balance already included it.",
    );
  });

  test("Nordwell week 44: the week of 26 Oct is corrected to 198 new customers and $15,003 revenue", async ({ page }) => {
    await signInAs(page, "nordwell");
    const week = page.locator('tr[data-week="2026-44"]');
    await expect(week).toContainText("Week of 26 Oct");
    await expect(week).toContainText("Corrected");
    await expect(week.getByRole("cell").filter({ hasText: "(report said 189)" })).toContainText("198");
    await expect(week.getByRole("cell").filter({ hasText: "(report said $14,328)" })).toContainText("$15,003");
    await expect(page.locator('tr[data-week-note="2026-44"]')).toBeVisible();
  });

  test("only the weeks whose figures changed are marked: Nordwell 44 and 47, none for Peak", async ({ page }) => {
    await signInAs(page, "nordwell");
    const corrected = page.locator("tr[data-week]").filter({ hasText: "Corrected" });
    await expect(corrected).toHaveCount(2);
    await expect(corrected.nth(0)).toHaveAttribute("data-week", "2026-44");
    await expect(corrected.nth(1)).toHaveAttribute("data-week", "2026-47");

    await page.getByRole("button", { name: "Sign out" }).click();
    await signInAs(page, "peak");
    await expect(page.locator("tr[data-week]")).toHaveCount(13);
    await expect(page.locator("tr[data-week]").filter({ hasText: "Corrected" })).toHaveCount(0);
  });

  test("No mark where the brand was told the right figures: Lumera weeks 39 and 41", async ({ page }) => {
    await signInAs(page, "lumera");
    for (const weekNumber of [39, 41]) {
      const week = page.locator(`tr[data-week="2026-${weekNumber}"]`);
      await expect(week).toBeVisible();
      await expect(week).not.toContainText("Corrected");
      await expect(week).not.toContainText("report said");
      await expect(page.locator(`tr[data-week-note="2026-${weekNumber}"]`)).toHaveCount(0);
    }
    await expect(page.locator("tr[data-week]").filter({ hasText: "Corrected" })).toHaveCount(0);
  });
});

test.describe("the untracked week", () => {
  // The text of one cell, found by its column header.
  async function cellText(page: Page, weekKey: string, column: string): Promise<string> {
    const headers = await page.getByRole("region", { name: "Weeks" }).getByRole("columnheader").allTextContents();
    const index = headers.indexOf(column);
    expect(index, column).toBeGreaterThan(0);
    // The week heads its row (a th), so cells line up with headers counting it.
    return (await page.locator(`tr[data-week="${weekKey}"] > :is(th, td)`).nth(index).textContent()) ?? "";
  }

  test("Lumera week 45 in the table and chart: not tracked and why, spend and fee shown, a dashed estimate at about $49", async ({
    page,
  }) => {
    await signInAs(page, "lumera");
    const week = page.locator('tr[data-week="2026-45"]');
    await expect(week).toContainText("Week of 2 Nov");
    await expect(week).toContainText("Not tracked");
    await expect(page.locator('tr[data-week-note="2026-45"]')).toHaveText(
      "Orders weren't recorded after the checkout page change.",
    );
    expect(await cellText(page, "2026-45", "Spend")).toBe("$4,555");
    expect(await cellText(page, "2026-45", "Management fee")).toBe("$683");
    expect(await cellText(page, "2026-45", "New customers")).toBe("–");
    expect(await cellText(page, "2026-45", "Revenue")).toBe("–");

    const chart = page.getByRole("figure", { name: "Cost per new customer by week" });
    await expect(chart.locator("rect.estimate-bar")).toHaveCount(1);
    await expect(chart.locator("rect.estimate-bar")).toHaveAttribute("stroke-dasharray", "5 4");
    await expect(chart.locator("svg text").filter({ hasText: /^estimate$/ })).toHaveCount(1);
    await expect(chart).toContainText("or about $49 per new customer.");
  });

  test("Lumera since start: $53.08 per new customer, with $52.72 including the week 45 estimate beside it", async ({ page }) => {
    await signInAs(page, "lumera");
    const summary = page.getByRole("region", { name: "Summary" });
    await expect(summary).not.toContainText("including the week 45 estimate");
    await page.getByRole("radio", { name: "Since start" }).click();
    await expect(page).toHaveURL("/brand/lumera?period=since-start");
    await expect(summary).toContainText("Cost per new customer$53.08Target $55.00$52.72 including the week 45 estimate");
    await expect(summary).not.toContainText("$57.97");
  });
});
