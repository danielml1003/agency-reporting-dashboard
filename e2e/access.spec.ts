import { expect, test } from "@playwright/test";
import { signInAs } from "./accounts";
import { expectNoMention } from "./no-mention";

test("opening the admin overview signed out: sent to sign-in, no report data", async ({ page }) => {
  const response = await page.request.get("/admin", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toBe("/login");
  expectNoMention(await response.text(), "Admin overview", "the redirect from /admin");

  await page.goto("/brand/peak");
  await expect(page).toHaveURL("/login");
});

test("nordwell tries Peak's report: 403 with no Peak data", async ({ page }) => {
  await signInAs(page, "nordwell");
  const response = await page.request.get("/brand/peak");
  expect(response.status()).toBe(403);
  expectNoMention(await response.text(), "Peak & Pine", "nordwell's 403 for /brand/peak");
});

test("a brand tries the admin overview: lumera gets 403 with no admin data", async ({ page }) => {
  await signInAs(page, "lumera");
  const response = await page.request.get("/admin");
  expect(response.status()).toBe(403);
  expectNoMention(await response.text(), "Admin overview", "lumera's 403 for /admin");
});

test("admin opens Peak's report", async ({ page }) => {
  await signInAs(page, "admin");
  const response = await page.goto("/brand/peak");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Peak & Pine Coffee" })).toBeVisible();
});

test("Admin opens Peak's report: it offers a link back to the admin overview, on the period being read", async ({ page }) => {
  await signInAs(page, "admin");
  await page.goto("/brand/peak?period=since-start");
  const link = page.getByRole("link", { name: "← Admin overview" });
  await expect(link).toHaveAttribute("href", "/admin?period=since-start");
  await link.click();
  await expect(page).toHaveURL("/admin?period=since-start");
  await expect(page.getByRole("heading", { name: "Admin overview", level: 1 })).toBeVisible();
});

test("A brand's own report has no admin link: peak receives no link to the admin overview", async ({ page }) => {
  await signInAs(page, "peak");
  const response = await page.goto("/brand/peak");
  if (!response) throw new Error("No response for /brand/peak");
  expect(response.status()).toBe(200);
  await expect(page.getByRole("link", { name: "Admin overview" })).toHaveCount(0);
  const body = await response.text();
  expectNoMention(body, "Admin overview", "peak's own report");
  expectNoMention(body, 'href="/admin', "peak's own report");
});

test("signed-in pages are never stored by shared caches", async ({ page }) => {
  await signInAs(page, "admin");
  for (const path of ["/admin", "/brand/nordwell"]) {
    const cacheControl = (await page.request.get(path)).headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("private");
    expect(cacheControl).toContain("no-store");
  }
});

test("signing out: a brand that signs out is sent to sign-in from its own report", async ({ page }) => {
  await signInAs(page, "lumera");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/brand/lumera");
  await expect(page).toHaveURL("/login");
});
