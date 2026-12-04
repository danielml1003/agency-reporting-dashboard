import { expect, test, type Page, type Response } from "@playwright/test";
import { signInAs } from "./accounts";
import { expectNoMention } from "./no-mention";

type RecordedResponse = { url: string; body: string };

// Collects every response the page receives from now on.
function recordResponses(page: Page): () => Promise<RecordedResponse[]> {
  const responses: Response[] = [];
  page.on("response", (response) => responses.push(response));
  return () =>
    Promise.all(
      responses.map(async (response) => ({ url: response.url(), body: await response.text().catch(() => "") })),
    );
}

test("two brands in a row on one browser: Peak sees only Peak's report", async ({ page }) => {
  await signInAs(page, "nordwell");
  await expect(page.getByRole("heading", { name: "Nordwell" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/login");

  const responsesSinceSignOut = recordResponses(page);
  await signInAs(page, "peak");
  await expect(page.getByRole("heading", { name: "Peak & Pine Coffee" })).toBeVisible();
  await page.reload();
  expectNoMention(await page.locator("body").innerText(), "Nordwell", "Peak's page after a reload");

  // The browser's Back button must not bring Nordwell's page back either:
  // walk back through the whole history, past Nordwell's own report.
  // goBack() returns null for client-side entries, so count steps instead.
  const visited: string[] = [];
  const historyLength = await page.evaluate(() => window.history.length);
  for (let step = 1; step < historyLength; step += 1) {
    await page.goBack();
    await page.waitForLoadState("networkidle");
    const path = new URL(page.url()).pathname;
    visited.push(path);
    expectNoMention(await page.locator("body").innerText(), "Nordwell", `${path} after going back`);
  }
  expect(visited).toContain("/brand/nordwell");

  const responses = await responsesSinceSignOut();
  expect(responses.length).toBeGreaterThan(0);
  for (const { url, body } of responses) {
    expectNoMention(body, "Nordwell", `the response from ${url}`);
  }
});
