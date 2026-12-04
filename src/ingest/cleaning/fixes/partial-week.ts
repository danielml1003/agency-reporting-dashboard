import { DAYS_PER_WEEK, daysFrom, formatDayMonth, formatFullDate } from "@/domain/calendar";
import type { DataIssue } from "@/domain/report-data";
import { issueKey, weekKey, type CleaningDataset, type DataFix, type FixResult, type SourceWeek } from "../source-data";
import { formatWeeks } from "../wording";

const ID = "partial-week";

// Decision 2, issue 6: a week that runs past the last day of data, as week 49
// (Mon–Wed of 30 Nov to 6 Dec), covers only the days up to that day.
export const partialWeekFix: DataFix = {
  id: ID,
  detect: markPartialWeeks,
};

function markPartialWeeks(dataset: CleaningDataset): FixResult {
  const brands = dataset.brands.map((brand) => ({
    ...brand,
    weeks: brand.weeks.map((week) => markPartial(week, dataset)),
  }));
  const partialWeeks = brands.flatMap((brand) => brand.weeks).filter((week) => week.daysCovered < DAYS_PER_WEEK);
  return { dataset: { ...dataset, brands }, issues: partialIssues(dataset, partialWeeks) };
}

function markPartial(week: SourceWeek, dataset: CleaningDataset): SourceWeek {
  if (week.endDate <= dataset.dataEndDate) return week;
  const daysCovered = daysFrom(week.startDate, dataset.dataEndDate) + 1;
  if (daysCovered < 1) {
    throw new Error(`Week ${week.weekNumber} starts on ${week.startDate}, after the data ends on ${dataset.dataEndDate}.`);
  }
  return { ...week, daysCovered };
}

// One entry for all brands: the data ends on the same day for each.
function partialIssues(dataset: CleaningDataset, partialWeeks: readonly SourceWeek[]): DataIssue[] {
  if (partialWeeks.length === 0) return [];
  const [week] = partialWeeks;
  const weekNumbers = [...new Set(partialWeeks.map((partial) => partial.weekNumber))];
  const days = `${week.daysCovered} days`;
  return [
    {
      key: issueKey(ID, [...new Set(partialWeeks.map(weekKey))]),
      brandSlug: null,
      weekNumbers,
      issue: `${capitalize(formatWeeks(weekNumbers))} is partial`,
      evidence:
        `The data ends ${formatFullDate(dataset.dataEndDate)}, so week ${week.weekNumber} ` +
        `(${formatDayMonth(week.startDate)} to ${formatDayMonth(week.endDate)}) covers ${days}. ` +
        "Weekly agency costs are booked in full, but the fee covers only those days.",
      fix: `Label it "${days} so far" and leave it out of profit figures.`,
      changesWhatBrandWasTold: false,
      originalValues: null,
      brandNote: null,
    },
  ];
}

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
