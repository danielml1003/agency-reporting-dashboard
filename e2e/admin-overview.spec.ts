import { expect, test } from "@playwright/test";
import { signInAs } from "./accounts";

test.describe("admin overview", () => {
  test.beforeEach(async ({ page }) => {
    await signInAs(page, "admin");
  });

  test("Opening the overview on 3 Dec: the list is the first content and starts with Peak's two critical items", async ({
    page,
  }) => {
    const firstContent = page.getByRole("main").locator(":scope > :not(header)").first();
    await expect(firstContent).toHaveAccessibleName("Needs attention today");
    const items = firstContent.getByRole("listitem");
    await expect(items).toHaveCount(7);
    await expect(items.nth(0)).toContainText("Critical");
    await expect(items.nth(0)).toContainText("Peak & Pine Coffee: balance −$4,477.00");
    await expect(items.nth(1)).toContainText("Critical");
    await expect(items.nth(1)).toContainText("Peak & Pine Coffee: cost per new customer $61.35 against a $40.00 target");
  });

  test("Peak's suggestion conflicts with the management note: the note shows once, beside the cost suggestion", async ({
    page,
  }) => {
    // Counted, never read: a failure must not print the internal note (CI logs are public).
    const items = page.getByRole("region", { name: "Needs attention today" }).getByRole("listitem");
    await expect(items.nth(0).getByText("Internal note:")).toHaveCount(0);
    await expect(items.nth(1).getByText("Internal note:")).toHaveCount(1);
  });

  test("A period switch: Last 4 weeks by default, and the choice is kept in the URL", async ({ page }) => {
    const periods = page.getByRole("radiogroup", { name: "Period" });
    await expect(periods.getByRole("radio")).toHaveText(["This week so far", "Last week", "Last 4 weeks", "Since start"]);
    await expect(periods.getByRole("radio", { name: "Last 4 weeks" })).toHaveAttribute("aria-checked", "true");

    await periods.getByRole("radio", { name: "Since start" }).click();
    await expect(page).toHaveURL("/admin?period=since-start");
    await page.reload();
    await expect(periods.getByRole("radio", { name: "Since start" })).toHaveAttribute("aria-checked", "true");
  });

  test("Switching to Since start: the needs-attention list is unchanged", async ({ page }) => {
    const list = page.getByRole("region", { name: "Needs attention today" }).getByRole("listitem");
    const onDefault = await list.allTextContents();
    await page.goto("/admin?period=since-start");
    await expect(list).toHaveText(onDefault);
  });

  test("an unknown period in the URL falls back to Last 4 weeks", async ({ page }) => {
    await page.goto("/admin?period=last-year");
    const periods = page.getByRole("radiogroup", { name: "Period" });
    await expect(periods.getByRole("radio", { name: "Last 4 weeks" })).toHaveAttribute("aria-checked", "true");
  });

  test("Nordwell's card on the default period: $31.86 against $45, about 24 days left and $556 profit per week", async ({
    page,
  }) => {
    const nordwell = page.getByRole("region", { name: "Nordwell", exact: true });
    await expect(nordwell).toContainText("Cost per new customer · Last 4 weeks$31.86");
    await expect(nordwell).toContainText("Target $45.00");
    await expect(nordwell).toContainText("$23,168.28");
    await expect(nordwell).toContainText("About 24 days left, runs out Saturday 26 Dec");
    await expect(nordwell).toContainText("Profit per week$556");
  });

  test("Peak's card shows the debt: on credit at about $1,155 a day, and $6,802 a week, up 130%", async ({ page }) => {
    const peak = page.getByRole("region", { name: "Peak & Pine Coffee", exact: true });
    await expect(peak).toContainText("−$4,477.00");
    await expect(peak).toContainText("On credit: the debt grows by about $1,155 a day");
    await expect(peak).not.toContainText("days left");
    await expect(peak).toContainText("Spend per week$6,802");
    await expect(peak).toContainText("up 130% since start");
  });

  test("Badges on 3 Dec: Peak critical, Lumera urgent and Nordwell review", async ({ page }) => {
    const badge = (name: string) => page.getByRole("region", { name, exact: true }).locator("[data-slot=badge]");
    await expect(badge("Peak & Pine Coffee")).toHaveText("Critical");
    await expect(badge("Lumera Skin")).toHaveText("Urgent");
    await expect(badge("Nordwell")).toHaveText("Review");
  });

  test("Switching to Since start: Nordwell shows $32.51, while the list and its $556 profit stay the same", async ({
    page,
  }) => {
    const list = page.getByRole("region", { name: "Needs attention today" }).getByRole("listitem");
    const onDefault = await list.allTextContents();
    await page.getByRole("radiogroup", { name: "Period" }).getByRole("radio", { name: "Since start" }).click();
    await expect(page).toHaveURL("/admin?period=since-start");
    const nordwell = page.getByRole("region", { name: "Nordwell", exact: true });
    await expect(nordwell).toContainText("Cost per new customer · Since start$32.51");
    await expect(nordwell).toContainText("Profit per week$556");
    await expect(list).toHaveText(onDefault);
  });

  test("An item opens its brand: on Since start, Peak's critical balance item opens Peak's detail on Since start, and the data item opens the data-issues page", async ({
    page,
  }) => {
    await page.getByRole("radiogroup", { name: "Period" }).getByRole("radio", { name: "Since start" }).click();
    await expect(page).toHaveURL("/admin?period=since-start");
    const items = page.getByRole("region", { name: "Needs attention today" }).getByRole("listitem");

    await items.filter({ hasText: "Peak & Pine Coffee: balance −$4,477.00" }).getByRole("link").click();
    await expect(page).toHaveURL("/admin/brands/peak?period=since-start");
    await expect(page.getByRole("radio", { name: "Since start" })).toHaveAttribute("aria-checked", "true");

    await page.goBack();
    await items.filter({ hasText: "9 data issues found and fixed" }).getByRole("link").click();
    await expect(page).toHaveURL("/admin/data-issues");
  });

  test("Previewing Peak's report: the card links to the report Peak sees", async ({ page }) => {
    await page
      .getByRole("region", { name: "Peak & Pine Coffee", exact: true })
      .getByRole("link", { name: "Open Peak & Pine Coffee's report" })
      .click();
    await expect(page).toHaveURL("/brand/peak");
    await expect(page.getByRole("heading", { name: "Peak & Pine Coffee" })).toBeVisible();
  });
});
