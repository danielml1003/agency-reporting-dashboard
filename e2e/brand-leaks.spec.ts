import { expect, test, type Page } from "@playwright/test";
import { signInAs, type AccountName } from "./accounts";
import { forbiddenOnBrandPage, type Forbidden } from "./internal-facts";

type BrandAccount = { accountName: Extract<AccountName, "nordwell" | "lumera" | "peak">; ownName: string };

const BRANDS: BrandAccount[] = [
  { accountName: "nordwell", ownName: "Nordwell" },
  { accountName: "lumera", ownName: "Lumera Skin" },
  { accountName: "peak", ownName: "Peak & Pine Coffee" },
];

const PERIOD_IDS = ["this-week", "last-week", "last-4-weeks", "since-start"];
const PERIOD_LABELS = ["This week so far", "Last week", "Since start", "Last 4 weeks"];

// What a page response carries: the HTML, and the data embedded for scripts
// (the React Server Components payload, inline or fetched on navigation).
const PAGE_CONTENT_TYPES = ["text/html", "text/x-component"];

type Body = { where: string; text: string };

// Records the brand page and payload responses the browser receives from now on.
function recordBrandPageResponses(page: Page): () => Promise<Body[]> {
  const pending: Promise<Body | null>[] = [];
  page.on("response", (response) => {
    const type = response.headers()["content-type"] ?? "";
    const path = new URL(response.url()).pathname;
    if (!path.startsWith("/brand/") || !PAGE_CONTENT_TYPES.some((pageType) => type.startsWith(pageType))) return;
    pending.push(response.text().then((text) => ({ where: `the response from ${path}`, text }), () => null));
  });
  return async () => (await Promise.all(pending)).filter((body) => body !== null);
}

// The embedded payload escapes text twice (JSON inside a script string) and
// HTML escapes it once; undo both, so an escaped leak is still found.
function unescapeBody(text: string): string {
  let unescaped = text;
  for (let pass = 0; pass < 2; pass += 1) {
    unescaped = unescaped
      .replace(/\\u0026/g, "&")
      .replace(/\\u003c/g, "<")
      .replace(/\\u003e/g, ">")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }
  return unescaped
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

// An amount as a whole token, so "$556" does not match "$5,560" or "$556.12".
function holds(text: string, forbidden: Forbidden): boolean {
  if (!forbidden.isAmount) return text.includes(forbidden.text);
  const escaped = forbidden.text.replace(/[$.,]/g, (character) => `\\${character}`);
  return new RegExp(`${escaped}(?![\\d,.])`).test(text);
}

for (const brand of BRANDS) {
  // The spec's "Inspecting what the page receives", "Peak's page source" and
  // "Lumera's and Nordwell's page sources", for each brand and every period.
  test(`${brand.ownName}'s page source: the raw responses and embedded data hold no internal data, other brand or campaign`, async ({
    page,
  }) => {
    const forbidden = await forbiddenOnBrandPage(brand.accountName);
    const recorded = recordBrandPageResponses(page);
    await signInAs(page, brand.accountName);
    await expect(page.getByRole("heading", { level: 1, name: brand.ownName })).toBeVisible();
    for (const label of PERIOD_LABELS) {
      await page.getByRole("radio", { name: label }).click();
      await expect(page.getByRole("radio", { name: label })).toHaveAttribute("aria-checked", "true");
    }
    const raw = await Promise.all(
      PERIOD_IDS.map(async (period) => {
        const path = `/brand/${brand.accountName}?period=${period}`;
        return { where: `the raw response for ${path}`, text: await (await page.request.get(path)).text() };
      }),
    );

    const bodies = [...(await recorded()), ...raw];
    expect(bodies.length).toBeGreaterThan(PERIOD_IDS.length);
    for (const body of bodies) {
      const text = unescapeBody(body.text);
      expect(text.includes(brand.ownName), `the brand's own name in ${body.where}`).toBe(true);
      for (const item of forbidden) {
        expect.soft(holds(text, item), `${item.label} appears in ${body.where}`).toBe(false);
      }
    }
  });
}
