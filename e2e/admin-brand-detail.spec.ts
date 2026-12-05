import { expect, test } from "@playwright/test";
import { signInAs } from "./accounts";

test.describe("admin brand detail", () => {
  test.beforeEach(async ({ page }) => {
    await signInAs(page, "admin");
  });

  test("Peak's detail: agency costs, profit and comments for weeks 37 to 49, and the Brands-tab note", async ({ page }) => {
    await page.goto("/admin/brands/peak?period=since-start");
    await expect(page.getByRole("heading", { level: 1, name: "Peak & Pine Coffee" })).toBeVisible();
    const headers = page.getByRole("columnheader");
    await expect(headers.filter({ hasText: /^Agency costs$/ })).toHaveCount(1);
    await expect(headers.filter({ hasText: /^Profit$/ })).toHaveCount(1);
    await expect(headers.filter({ hasText: /^Comment$/ })).toHaveCount(1);
    await expect(page.locator("tr[data-week]")).toHaveCount(13);
    await expect(page.locator("tr[data-week]").first()).toContainText("Week 37 · 7 Sep");
    await expect(page.locator("tr[data-week]").last()).toContainText("Week 49 · 30 Nov");
    await expect(page.getByRole("region", { name: "Brands-tab note (internal)" })).toContainText(
      "Asked for a top-up on 12 Nov, no answer yet.",
    );
    await expect(page.getByRole("region", { name: "Brands-tab note (internal)" })).toContainText(
      "Management wants this account scaled to hit the monthly spend goal.",
    );
  });

  test("Corrections appear in the admin detail too: Nordwell weeks 44 and 47 are marked corrected", async ({ page }) => {
    await page.goto("/admin/brands/nordwell?period=since-start");
    await expect(page.locator('tr[data-week="2026-44"]')).toContainText("Corrected");
    await expect(page.locator('tr[data-week="2026-44"]')).toContainText("(report said 189)");
    await expect(page.locator('tr[data-week="2026-47"]')).toContainText("Corrected");
    await expect(page.locator('tr[data-week="2026-47"]')).toContainText("(report said $5,195)");
    await expect(page.locator('tr[data-week-note="2026-47"]')).toContainText("Sunday 22 Nov");
    await expect(page.locator('tr[data-week="2026-46"]')).not.toContainText("Corrected");
  });

  test("The estimate appears in the admin detail too: Lumera week 45 is not tracked, with a dashed estimate bar", async ({
    page,
  }) => {
    await page.goto("/admin/brands/lumera?period=since-start");
    await expect(page.locator('tr[data-week="2026-45"]')).toContainText("Not tracked");
    await expect(page.locator('tr[data-week-note="2026-45"]')).toContainText(
      "Orders weren't recorded after the checkout page change.",
    );
    const estimateBar = page.locator("rect.estimate-bar");
    await expect(estimateBar).toHaveCount(1);
    await expect(estimateBar).toHaveAttribute("stroke-dasharray", "5 4");
    await expect(page.getByRole("figure")).toContainText("Week of 2 Nov: not tracked.");
  });

  test("The partial week is labelled: week 49 shows 3 days so far", async ({ page }) => {
    await page.goto("/admin/brands/nordwell");
    await expect(page.locator("tr[data-week]")).toHaveCount(4);
    await expect(page.locator('tr[data-week="2026-49"]')).toContainText("3 days so far");
    await expect(page.getByRole("figure")).toContainText("* Week of 30 Nov: 3 days so far.");
  });

  test("The chart is against target: Nordwell's $45 target line shows when every week of the last 4 is under it", async ({
    page,
  }) => {
    await page.goto("/admin/brands/nordwell");
    await expect(page.getByRole("figure")).toContainText("Target $45.00");
  });

  test("the card's Details link opens the brand detail on the same period", async ({ page }) => {
    await page.goto("/admin?period=since-start");
    await page.getByRole("region", { name: "Nordwell", exact: true }).getByRole("link", { name: "Details" }).click();
    await expect(page).toHaveURL("/admin/brands/nordwell?period=since-start");
    await expect(page.getByRole("radiogroup", { name: "Period" }).getByRole("radio", { name: "Since start" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Nordwell's campaigns: each shows its figures, and Prospecting | Video is marked for review", async ({ page }) => {
    await page.goto("/admin/brands/nordwell");
    const campaigns = page.getByRole("region", { name: "Campaigns · Last 4 weeks" });
    await expect(campaigns.getByRole("columnheader")).toHaveText([
      "Campaign",
      "Spend",
      "New customers",
      "Cost per new customer",
      "Revenue per $1",
    ]);
    const video = campaigns.locator('tr[data-campaign="Prospecting | Video"]');
    await expect(video).toContainText("Review");
    await expect(video).toContainText("$86.49");
    await expect(video).toContainText("$0.69");
    await expect(campaigns.locator('tr[data-campaign="Prospecting | UGC"]')).not.toContainText("Review");
    await expect(campaigns.locator("[data-slot=badge]")).toHaveCount(1);
  });

  test("Nordwell's campaigns sit above its weekly table, in the section the period switch heads", async ({ page }) => {
    await page.goto("/admin/brands/nordwell");
    const periodSection = page.locator("section[aria-labelledby=weeks-heading]");
    const campaigns = periodSection.getByRole("region", { name: "Campaigns · Last 4 weeks" });
    // The weekly table's scroll area is the region; the campaigns table has none.
    const table = periodSection.locator("[data-slot=table-container][role=region]");
    const campaignsTop = (await campaigns.boundingBox())?.y ?? Number.POSITIVE_INFINITY;
    const tableTop = (await table.boundingBox())?.y ?? Number.NEGATIVE_INFINITY;
    expect(campaignsTop).toBeLessThan(tableTop);
  });

  test("Peak has no breakdown: it says no daily data was provided for Peak", async ({ page }) => {
    await page.goto("/admin/brands/peak");
    const campaigns = page.getByRole("region", { name: "Campaigns · Last 4 weeks" });
    await expect(campaigns).toContainText("No daily data was provided for Peak & Pine Coffee");
    await expect(campaigns.getByRole("table")).toHaveCount(0);
  });

  test("Since start for campaigns: the breakdown says daily data starts 26 Oct", async ({ page }) => {
    await page.goto("/admin/brands/nordwell?period=since-start");
    await expect(page.getByRole("region", { name: "Campaigns · Since start" })).toContainText("daily data starts 26 Oct");
  });

  test("an unknown brand is not found", async ({ page }) => {
    const response = await page.goto("/admin/brands/nobody");
    expect(response?.status()).toBe(404);
  });
});

test("a brand tries the admin detail: lumera gets 403 with no internal data", async ({ page }) => {
  await signInAs(page, "lumera");
  const response = await page.request.get("/admin/brands/lumera");
  expect(response.status()).toBe(403);
  const text = await response.text();
  expect(text).not.toContain("Slow to pay");
  expect(text).not.toContain("Agency costs");
});
