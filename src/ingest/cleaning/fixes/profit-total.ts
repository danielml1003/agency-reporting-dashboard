import { weekProfitCents } from "@/domain/metrics";
import { formatDollars, isSameAmount, toCents } from "@/domain/money";
import type { DataIssue } from "@/domain/report-data";
import { fixEachBrand, issueKey, type DataFix, type SourceBrand, type SourceWeek } from "../source-data";
import { joinWithAnd } from "../wording";

const ID = "profit-total";

// Decision 2, issue 9: the internal "Our profit" total disagrees with the
// cleaned weeks, as Nordwell's, which counts week 44 twice. Internal only.
export const profitTotalFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, (brand) => ({ brand, issues: profitTotalIssues(brand) })),
};

function profitTotalIssues(brand: SourceBrand): DataIssue[] {
  const shown = brand.totalRows.internal?.profit;
  if (typeof shown !== "number") return [];
  const shownCents = toCents(shown);
  const cleanedCents = sumProfitCents(brand.weeks);
  if (isSameAmount(shownCents, cleanedCents)) return [];
  const counted = countedTwice(brand, shownCents);
  return [
    {
      key: issueKey(ID, [brand.brand.slug]),
      brandSlug: brand.brand.slug,
      weekNumbers: counted.map((week) => week.weekNumber),
      issue: counted.length
        ? `${brand.brand.name}'s internal profit total counts ${describeWeeks(counted)} twice`
        : `${brand.brand.name}'s internal profit total disagrees with its weeks`,
      evidence: `The sheet's total shows ${formatDollars(shownCents)}; the fixed weeks add up to ${formatDollars(cleanedCents)}.`,
      fix: `Recompute from the fixed weeks: ${formatDollars(cleanedCents)} since start.`,
      changesWhatBrandWasTold: false,
      originalValues: null,
      brandNote: null,
    },
  ];
}

function sumProfitCents(weeks: readonly SourceWeek[]): number {
  return weeks.reduce((sum, week) => sum + weekProfitCents(week), 0);
}

// The dropped duplicate rows, when the sheet's total is the sum of every
// internal row, duplicates included, as the sheet had them.
function countedTwice(brand: SourceBrand, shownCents: number): SourceWeek[] {
  const everyRow = [...brand.weeks, ...brand.droppedWeeks];
  const sheetSumCents = everyRow.reduce((sum, week) => sum + week.sheetProfitCents, 0);
  return isSameAmount(sheetSumCents, shownCents) ? brand.droppedWeeks : [];
}

function describeWeeks(weeks: readonly SourceWeek[]): string {
  return `week ${joinWithAnd(weeks.map((week) => String(week.weekNumber)))}`;
}
