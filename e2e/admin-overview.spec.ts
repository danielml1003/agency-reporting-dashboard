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
    await expect(items.nth(0)).toContainText("Peak & Pine Coffee: balance -$4,477.00");
    await expect(items.nth(1)).toContainText("Critical");
    await expect(items.nth(1)).toContainText("Peak & Pine Coffee: cost per new customer $61.35 against a $40.00 target");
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
});
