import type { BrandReportData, DataIssue, ReportData, Week } from "@/domain/report-data";
import { pickMeasures } from "@/domain/measures";
import type { RawWorkbook } from "../raw-workbook";
import { duplicateWeeksFix } from "./fixes/duplicate-weeks";
import { noDailyDataFix } from "./fixes/no-daily-data";
import { partialWeekFix } from "./fixes/partial-week";
import { profitTotalFix } from "./fixes/profit-total";
import { textDatesFix } from "./fixes/text-dates";
import { textMoneyFix } from "./fixes/text-money";
import { totalRowsFix } from "./fixes/total-rows";
import { trackingGapFix } from "./fixes/tracking-gap";
import { weeksFromDailyFix } from "./fixes/weeks-from-daily";
import { buildSourceDataset } from "./source-dataset";
import { weekKey, type CleaningDataset, type DataFix, type SourceBrand, type SourceWeek } from "./source-data";

// Decision 2's fixes, in the order they run. Duplicates are resolved before
// weeks are compared with daily data, and the totals are checked last,
// against the fixed weeks. To handle a new source error, add a fix here.
export const DATA_FIXES: readonly DataFix[] = [
  textMoneyFix,
  textDatesFix,
  duplicateWeeksFix,
  weeksFromDailyFix,
  partialWeekFix,
  trackingGapFix,
  noDailyDataFix,
  totalRowsFix,
  profitTotalFix,
];

// Decision 1: turns the raw workbook into the one cleaned dataset, with a
// data issue logged for every fix that found its source error.
export function cleanWorkbook(raw: RawWorkbook, fixes: readonly DataFix[] = DATA_FIXES): ReportData {
  const noIssues: DataIssue[] = [];
  const initial = { dataset: buildSourceDataset(raw), issues: noIssues };
  const { dataset, issues } = fixes.reduce((state, fix) => {
    const result = fix.detect(state.dataset);
    return { dataset: result.dataset, issues: [...state.issues, ...result.issues] };
  }, initial);
  requireUniqueKeys(issues);
  return toReportData(dataset, issues);
}

function toReportData(dataset: CleaningDataset, issues: DataIssue[]): ReportData {
  return {
    dataEndDate: dataset.dataEndDate,
    brands: dataset.brands.map(toBrandReportData),
    issues,
  };
}

function toBrandReportData(brand: SourceBrand): BrandReportData {
  requireUniqueWeeks(brand);
  return {
    slug: brand.brand.slug,
    weeks: brand.weeks.map(toWeek),
    daily: brand.daily?.map((day) => ({ date: day.date, campaign: day.campaign, ...pickMeasures(day) })) ?? null,
  };
}

// Leaves out the evidence the fixes needed; the cleaned week keeps only its figures.
function toWeek(week: SourceWeek): Week {
  return {
    year: week.year,
    weekNumber: week.weekNumber,
    startDate: week.startDate,
    endDate: week.endDate,
    daysCovered: week.daysCovered,
    topUpCents: week.topUpCents,
    balanceCents: week.balanceCents,
    ...pickMeasures(week),
    feeCents: week.feeCents,
    notTracked: week.notTracked,
    agencyCostsCents: week.agencyCostsCents,
    internalComment: week.internalComment,
  };
}

function requireUniqueWeeks(brand: SourceBrand): void {
  const keys = brand.weeks.map(weekKey);
  const repeated = keys.filter((key, index) => keys.indexOf(key) !== index);
  if (repeated.length > 0) {
    throw new Error(`${brand.brand.name} still has more than one row for week ${repeated.join(", ")} after cleaning.`);
  }
}

function requireUniqueKeys(issues: readonly DataIssue[]): void {
  const keys = issues.map((issue) => issue.key);
  const repeated = keys.filter((key, index) => keys.indexOf(key) !== index);
  if (repeated.length > 0) {
    throw new Error(`Two data issues share the key ${repeated.join(", ")}.`);
  }
}
