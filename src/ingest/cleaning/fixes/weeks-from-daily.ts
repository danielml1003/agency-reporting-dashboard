import { formatWeekdayDayMonth } from "@/domain/calendar";
import { differingMeasures, measuresGap, sumMeasures } from "@/domain/measures";
import { formatDollars, isSameAmount } from "@/domain/money";
import type { DataIssue, IsoDate, Measures } from "@/domain/report-data";
import { brandTabDifferences } from "../brand-tab";
import {
  daysOfWeek,
  findReportedWeek,
  fixEachBrand,
  issueKey,
  weekKey,
  type BrandFixResult,
  type DataFix,
  type SourceBrand,
  type SourceDay,
  type SourceWeek,
} from "../source-data";
import { formatFieldValues, joinWithAnd } from "../wording";
import { balanceGapCents } from "./ledger-evidence";

const ID = "week-differs-from-daily";

// Decision 2, issue 2, and Decision 1's precedence: where a week has daily
// data and its row disagrees with the daily sums, as Nordwell week 47 leaving
// out Sunday 22 Nov, the week is rebuilt from the daily rows.
export const weeksFromDailyFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, (brand) => rebuildWeeks(brand, dataset.dataEndDate)),
};

function rebuildWeeks(brand: SourceBrand, dataEndDate: IsoDate): BrandFixResult {
  const daily = brand.daily;
  if (!daily || daily.length === 0) return { brand, issues: [] };
  const firstDay = daily.reduce((earliest, day) => (day.date < earliest ? day.date : earliest), daily[0].date);
  requireDailyToDataEnd(brand, daily, dataEndDate);
  const issues: DataIssue[] = [];
  const weeks = brand.weeks.map((week) => {
    if (week.startDate < firstDay || week.startDate > dataEndDate) return week;
    const days = daysOfWeek(daily, week);
    const dailySums = sumMeasures(days);
    if (differingMeasures(week, dailySums).length === 0) return week;
    const rebuilt = rebuildWeek(brand, week, dailySums);
    issues.push(rebuildIssue(brand, { week, rebuilt, days }));
    return rebuilt;
  });
  return { brand: { ...brand, weeks }, issues };
}

// A week is compared with its days up to the data's end, so a daily tab that
// stops earlier would make the brand's last weeks look short.
function requireDailyToDataEnd(brand: SourceBrand, daily: readonly SourceDay[], dataEndDate: IsoDate): void {
  const lastDay = daily.reduce((latest, day) => (day.date > latest ? day.date : latest), daily[0].date);
  if (lastDay !== dataEndDate) {
    throw new Error(`${brand.brand.name}'s daily data ends on ${lastDay}, but the data ends on ${dataEndDate}.`);
  }
}

function rebuildWeek(brand: SourceBrand, week: SourceWeek, dailySums: Measures): SourceWeek {
  return { ...week, ...dailySums, feeCents: Math.round(dailySums.spendCents * brand.brand.feeRate) };
}

type Rebuild = { week: SourceWeek; rebuilt: SourceWeek; days: readonly SourceDay[] };

function rebuildIssue(brand: SourceBrand, { week, rebuilt, days }: Rebuild): DataIssue {
  const gap = measuresGap(week, rebuilt);
  const missingDates = findMissingDates(days, gap);
  const missing = joinWithAnd(missingDates.map(formatWeekdayDayMonth));
  const originalValues = brandTabDifferences(findReportedWeek(brand, rebuilt), rebuilt);
  return {
    key: issueKey(ID, [brand.brand.slug, weekKey(week)]),
    brandSlug: brand.brand.slug,
    weekNumbers: [week.weekNumber],
    issue: missing
      ? `${brand.brand.name} week ${week.weekNumber} is missing ${missing}`
      : `${brand.brand.name} week ${week.weekNumber} disagrees with its daily rows`,
    evidence: rebuildEvidence(brand, { week, rebuilt, days }, missingDates),
    fix: `Rebuild the week from daily data: ${formatFieldValues({
      spendCents: rebuilt.spendCents,
      feeCents: rebuilt.feeCents,
      newCustomers: rebuilt.newCustomers,
      revenueCents: rebuilt.revenueCents,
    })}.`,
    changesWhatBrandWasTold: originalValues !== null,
    originalValues,
    brandNote: originalValues ? rebuildBrandNote(brand, rebuilt, missing) : null,
  };
}

function rebuildEvidence(brand: SourceBrand, { week, rebuilt, days }: Rebuild, missingDates: readonly IsoDate[]): string {
  const sentences = [describeBalanceGap(brand, week, rebuilt)].filter((sentence) => sentence !== "");
  const missingRows = days.filter((day) => missingDates.includes(day.date)).map((day) => day.rowNumber);
  sentences.push(
    missingRows.length > 0
      ? `Daily rows ${Math.min(...missingRows)}–${Math.max(...missingRows)} equal the gap on all 7 measures.`
      : "The daily rows add up to different measures.",
  );
  return sentences.join(" ");
}

// "The balance check is off by $1,060.09, which is $921.82 × 1.15."
function describeBalanceGap(brand: SourceBrand, week: SourceWeek, rebuilt: SourceWeek): string {
  const balanceGap = balanceGapCents(brand, week);
  if (balanceGap === 0) return "";
  const spendGap = rebuilt.spendCents - week.spendCents;
  const withFee = 1 + brand.brand.feeRate;
  const isSpendAndFee = isSameAmount(balanceGap, Math.round(spendGap * withFee));
  const explained = isSpendAndFee ? `, which is ${formatDollars(spendGap)} × ${withFee}` : "";
  return `The balance check is off by ${formatDollars(balanceGap)}${explained}.`;
}

// The single day whose daily rows are exactly what the week row lacks, if there is one.
function findMissingDates(days: readonly SourceDay[], gap: Measures): IsoDate[] {
  const dates = [...new Set(days.map((day) => day.date))];
  const singleDay = dates.find((date) => isGap(days.filter((day) => day.date === date), gap));
  return singleDay ? [singleDay] : [];
}

function isGap(days: readonly SourceDay[], gap: Measures): boolean {
  return differingMeasures(sumMeasures(days), gap).length === 0;
}

// Decision 7: "Sunday 22 Nov was left out of this week's report. Your balance already included it."
function rebuildBrandNote(brand: SourceBrand, rebuilt: SourceWeek, missing: string): string {
  const leftOut = missing ? `${missing} was left out of this week's report.` : "This week's report left out some results.";
  const isBalanceRight = balanceGapCents(brand, rebuilt) === 0;
  return isBalanceRight ? `${leftOut} Your balance already included it.` : leftOut;
}
