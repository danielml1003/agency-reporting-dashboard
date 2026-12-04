import type { DataIssue, ReportedField } from "@/domain/report-data";
import { formatDollars, toCents } from "@/domain/money";
import { parseCurrency } from "../../parsers";
import { brandTabDifferences } from "../brand-tab";
import { findReportedWeek, fixEachBrand, issueKey, type DataFix, type SourceBrand, type TextCell } from "../source-data";
import { formatWeeks, joinWithAnd } from "../wording";
import { DATE_FIELDS, findTextCells, type TextCellsOfWeek } from "./text-cells";

const ID = "text-money";

// Internal columns the brand tab also has, by the cleaned week's field.
const REPORTED_COLUMNS: Readonly<Record<string, ReportedField>> = {
  spend: "spendCents",
  revenue: "revenueCents",
  managementFee: "feeCents",
};

// Decision 2, issue 3: money typed as text, such as Lumera's "$4,667.65".
// The reader already reads the text as a number; this fix logs where it did.
export const textMoneyFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, (brand) => ({ brand, issues: textMoneyIssues(brand) })),
};

function textMoneyIssues(brand: SourceBrand): DataIssue[] {
  const found = findTextCells(brand, (field) => !DATE_FIELDS.includes(field));
  if (found.length === 0) return [];
  const weekNumbers = found.map(({ week }) => week.weekNumber);
  return [
    {
      key: issueKey(ID, [brand.brand.slug]),
      brandSlug: brand.brand.slug,
      weekNumbers,
      issue: `${brand.brand.name} ${formatWeeks(weekNumbers)}: internal money typed as text`,
      evidence: describeCells(brand, found),
      fix: "Read the text as numbers. Every total and ratio is computed from the cleaned weeks.",
      changesWhatBrandWasTold: found.some((item) => isReportedDifferently(brand, item)),
      originalValues: null,
      brandNote: null,
    },
  ];
}

// Week 39 spend "$4,667.65" ... The tab's total spend of $44,907.46 leaves out $9,118.20.
function describeCells(brand: SourceBrand, found: readonly TextCellsOfWeek[]): string {
  const cells = found.flatMap(({ week, cells }) =>
    cells.map((cell) => `week ${week.weekNumber} ${cell.field} "${cell.text}"`),
  );
  const totals = describeTotalsLeftOut(brand, found.flatMap(({ cells }) => cells));
  return [`Stored as text: ${joinWithAnd(cells)}.`, ...totals].join(" ");
}

// Spreadsheet sums skip text, so the tab's total leaves those cells out.
function describeTotalsLeftOut(brand: SourceBrand, cells: readonly TextCell[]): string[] {
  const totalRow = brand.totalRows.internal;
  const fields = [...new Set(cells.map((cell) => cell.field))];
  return fields.flatMap((field) => {
    const total = totalRow ? Object.entries(totalRow).find(([column]) => column === field)?.[1] : null;
    if (typeof total !== "number") return [];
    const leftOutCents = cells
      .filter((cell) => cell.field === field)
      .reduce((sum, cell) => sum + toCents(parseCurrency(cell.text, `${brand.brand.name} ${field}`)), 0);
    return [`The tab's total ${field} of ${formatDollars(toCents(total))} leaves out ${formatDollars(leftOutCents)}.`];
  });
}

function isReportedDifferently(brand: SourceBrand, { week, cells }: TextCellsOfWeek): boolean {
  const fields = cells.flatMap((cell) => REPORTED_COLUMNS[cell.field] ?? []);
  return brandTabDifferences(findReportedWeek(brand, week), week, fields) !== null;
}
