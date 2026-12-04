import { differingMeasures, sumMeasures } from "@/domain/measures";
import type { DataIssue } from "@/domain/report-data";
import { brandTabDifferences } from "../brand-tab";
import {
  daysOfWeek,
  findReportedWeek,
  issueKey,
  weekKey,
  fixEachBrand,
  type BrandFixResult,
  type DataFix,
  type SourceBrand,
  type SourceDay,
  type SourceWeek,
} from "../source-data";
import { formatFieldValues, formatTimes, joinWithAnd } from "../wording";

const ID = "duplicate-week";

// Decision 2, issue 1: a week listed more than once in the internal tab, as
// Nordwell week 44. The row matching the daily data on all 7 measures is kept;
// if none or several match, the load stops.
export const duplicateWeeksFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, resolveDuplicates),
};

function resolveDuplicates(brand: SourceBrand): BrandFixResult {
  const groups = Map.groupBy(brand.weeks, weekKey);
  const duplicates = [...groups.values()].filter((rows) => rows.length > 1);
  if (duplicates.length === 0) return { brand, issues: [] };
  const resolved = duplicates.map((rows) => resolveDuplicate(brand, rows));
  const dropped = new Set(resolved.flatMap(({ dropped }) => dropped));
  return {
    brand: {
      ...brand,
      weeks: brand.weeks.filter((week) => !dropped.has(week)),
      droppedWeeks: [...brand.droppedWeeks, ...dropped],
    },
    issues: resolved.map(({ issue }) => issue),
  };
}

function resolveDuplicate(brand: SourceBrand, rows: readonly SourceWeek[]) {
  const [first] = rows;
  const where = `${brand.brand.name} week ${first.weekNumber}`;
  if (!brand.daily) {
    throw new Error(`${where} appears ${rows.length} times and there is no daily data to choose between the rows.`);
  }
  const days = daysOfWeek(brand.daily, first);
  const dailySums = sumMeasures(days);
  const matching = rows.filter((row) => differingMeasures(row, dailySums).length === 0);
  if (matching.length !== 1) {
    throw new Error(`${where} appears ${rows.length} times and ${matching.length} rows match the daily data; expected 1.`);
  }
  const [kept] = matching;
  const dropped = rows.filter((row) => row !== kept);
  return { dropped, issue: duplicateIssue(brand, { kept, dropped, days }) };
}

type Resolution = { kept: SourceWeek; dropped: readonly SourceWeek[]; days: readonly SourceDay[] };

function duplicateIssue(brand: SourceBrand, { kept, dropped, days }: Resolution): DataIssue {
  const reported = findReportedWeek(brand, kept);
  const originalValues = brandTabDifferences(reported, kept);
  const copied = dropped.filter((row) => brandTabDifferences(reported, row) === null);
  const rowNumbers = [kept, ...dropped].map((row) => row.rowNumber).sort((first, second) => first - second);
  const dayRows = days.map((day) => day.rowNumber);
  const evidence = [
    `Internal rows ${joinWithAnd(rowNumbers.map(String))} are the same week.`,
    `Daily rows ${Math.min(...dayRows)}–${Math.max(...dayRows)} match row ${kept.rowNumber} on all 7 measures.`,
    ...copied.map((row) => `The brand tab copied row ${row.rowNumber}.`),
  ];
  return {
    key: issueKey(ID, [brand.brand.slug, weekKey(kept)]),
    brandSlug: brand.brand.slug,
    weekNumbers: [kept.weekNumber],
    issue: `${brand.brand.name} week ${kept.weekNumber} appears ${formatTimes(rowNumbers.length)} in the internal tab`,
    evidence: evidence.join(" "),
    fix: `Keep row ${kept.rowNumber}: ${formatFieldValues({ newCustomers: kept.newCustomers, revenueCents: kept.revenueCents })}.`,
    changesWhatBrandWasTold: originalValues !== null,
    originalValues,
    brandNote: originalValues
      ? "This week's report was taken from a duplicate entry that didn't match the daily data. These figures do."
      : null,
  };
}
