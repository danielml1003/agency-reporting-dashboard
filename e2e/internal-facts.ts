import { weekProfitCents, profitPerWeekCents } from "@/domain/metrics";
import { formatDollars, formatWholeDollars } from "@/domain/money";
import type { Week } from "@/domain/report-data";
import { loadWorkbookData } from "@/test/workbook-data";

// Something a brand page must never hold, with a label to name it by. The
// repository and its CI logs are public, so a failing check names the label,
// never the internal text itself.
export type Forbidden = { label: string; text: string; isAmount?: boolean };

// Short enough to be ordinary words; longer sentences are distinctive.
const MIN_SENTENCE_LENGTH = 15;

// The spec's own examples, plus the labels only the admin views use.
const SPEC_PHRASES = ["Do not mention", "monthly spend goal", "Slow to pay", "bigger budget"];
const ADMIN_LABELS = ["Agency costs", "Profit", "Needs attention", "Brands-tab note", "Campaigns ·"];

// Everything internal, read from the workbook: other brands' names, every
// Brands-tab note, account manager and weekly comment, every campaign name,
// and this brand's agency costs and profit.
export async function forbiddenOnBrandPage(slug: string): Promise<Forbidden[]> {
  const { storedReport, brands } = await loadWorkbookData();
  const own = storedReport.brands.find((brand) => brand.slug === slug);
  if (!own) throw new Error(`No brand ${slug} in the workbook.`);
  return [
    ...SPEC_PHRASES.map((text) => ({ label: `the phrase "${text}"`, text })),
    ...ADMIN_LABELS.map((text) => ({ label: `the admin label "${text}"`, text })),
    ...storedReport.brands
      .filter((brand) => brand.slug !== slug)
      .map((brand) => ({ label: `another brand's name (${brand.slug})`, text: brand.name })),
    ...brands.flatMap((brand) => [
      ...sentencesOf(brand.internalNotes).map((text) => ({ label: `${brand.slug}'s Brands-tab note`, text })),
      { label: `${brand.slug}'s account manager`, text: brand.accountManager },
    ]),
    ...storedReport.brands.flatMap((brand) =>
      brand.weeks.flatMap((week) =>
        sentencesOf(week.internalComment ?? "").map((text) => ({ label: `${brand.slug} week ${week.weekNumber}'s comment`, text })),
      ),
    ),
    ...campaignNames(storedReport.brands).map((text) => ({ label: "a campaign name", text })),
    ...ownAmounts(own),
  ];
}

type AmountWeek = Pick<Week, "weekNumber" | "daysCovered" | "feeCents" | "agencyCostsCents">;

function ownAmounts(brand: { weeks: readonly AmountWeek[] }): Forbidden[] {
  const weekly = brand.weeks.flatMap((week) => [
    { label: `agency costs of week ${week.weekNumber}`, cents: week.agencyCostsCents },
    { label: `profit of week ${week.weekNumber}`, cents: weekProfitCents(week) },
  ]);
  const average = profitPerWeekCents(brand.weeks);
  const all = average === null ? weekly : [...weekly, { label: "profit per week", cents: average }];
  return all.flatMap(({ label, cents }) =>
    [formatWholeDollars(cents), formatDollars(cents)].map((text) => ({ label, text, isAmount: true })),
  );
}

function campaignNames(brands: readonly { daily: readonly { campaign: string }[] | null }[]): string[] {
  return [...new Set(brands.flatMap((brand) => (brand.daily ?? []).map((row) => row.campaign)))];
}

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= MIN_SENTENCE_LENGTH);
}
