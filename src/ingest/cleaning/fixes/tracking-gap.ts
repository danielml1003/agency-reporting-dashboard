import { weeksCostPerNewCustomerCents } from "@/domain/metrics";
import { formatDollars } from "@/domain/money";
import type { DataIssue } from "@/domain/report-data";
import { daysOfWeek, fixEachBrand, issueKey, weekKey, type BrandFixResult, type DataFix, type SourceBrand, type SourceWeek } from "../source-data";
import { agencyNote, NOT_TRACKED_NOTE } from "./brand-notes";

const ID = "tracking-gap";

// Decision 2, issue 7, and Decision 8: a week with Meta purchases but no
// orders, as Lumera week 45 after its checkout page change, is not tracked.
export const trackingGapFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, markUntrackedWeeks),
};

function markUntrackedWeeks(brand: SourceBrand): BrandFixResult {
  const weeks = brand.weeks.map((week) => (isUntracked(week) ? { ...week, notTracked: true } : week));
  const issues = weeks.filter((week) => week.notTracked).map((week) => trackingIssue(brand, week, weeks));
  return { brand: { ...brand, weeks }, issues };
}

function isUntracked(week: SourceWeek): boolean {
  return week.metaPurchases > 0 && week.orders === 0;
}

function trackingIssue(brand: SourceBrand, week: SourceWeek, weeks: readonly SourceWeek[]): DataIssue {
  const comment = week.internalComment ? ` The internal comment says: "${week.internalComment}"` : "";
  const hasDays = brand.daily !== null && daysOfWeek(brand.daily, week).length > 0;
  const sources = hasDays ? "the weekly and daily tabs" : "the weekly tab";
  return {
    key: issueKey(ID, [brand.brand.slug, weekKey(week)]),
    brandSlug: brand.brand.slug,
    weekNumbers: [week.weekNumber],
    issue: `${brand.brand.name} week ${week.weekNumber} has Meta purchases but no orders`,
    evidence:
      `${week.metaPurchases} Meta purchases but ${week.orders} orders, ${week.newCustomers} new customers ` +
      `and revenue ${formatDollars(week.revenueCents)}, in ${sources}.${comment}${zeroCountSentence(brand, week, weeks)}`,
    fix:
      "Mark the week not tracked. Its spend still counts toward spend, fee and balance; " +
      "its results never enter a main figure, and a labelled estimate is shown beside it (Decision 8).",
    // The brand's report showed zero customers; the views now say "not tracked".
    changesWhatBrandWasTold: true,
    originalValues: null,
    brandNote: agencyNote(brand.brand.slug, week) ?? NOT_TRACKED_NOTE,
  };
}

// The admin-overview spec and Decision 8: why the week is left out rather
// than counted as zero new customers, which would raise cost per new customer.
function zeroCountSentence(brand: SourceBrand, week: SourceWeek, weeks: readonly SourceWeek[]): string {
  const countedAsZero = weeks.map((each) => (each === week ? { ...each, notTracked: false } : each));
  const countedCents = weeksCostPerNewCustomerCents(countedAsZero);
  const leftOutCents = weeksCostPerNewCustomerCents(weeks);
  if (countedCents === null || leftOutCents === null) return "";
  const { name, targetCostPerNewCustomerCents: targetCents } = brand.brand;
  const wrongly =
    countedCents > targetCents && leftOutCents <= targetCents
      ? `, which would wrongly put ${name} over its ${formatDollars(targetCents)} target`
      : "";
  return (
    ` Counting the week as zero new customers would give ${formatDollars(countedCents)} per new customer ` +
    `since start instead of ${formatDollars(leftOutCents)}${wrongly}.`
  );
}
