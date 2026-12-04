import type { DailyRow, DataIssue, IsoDate, ReportedField, Week } from "@/domain/report-data";
import type { BrandRecord } from "../brands-tab";
import type { RawBrandWeeklyRow, RawInternalWeeklyRow } from "../raw-workbook";

// A cell that held text where a number or a date belongs (Decision 2, issues 3 and 4).
export type TextCell = { field: string; text: string };

// A week as the internal tab gives it, before and during cleaning.
export type SourceWeek = Week & {
  rowNumber: number;
  textCells: readonly TextCell[];
  // The sheet's own "Our profit" cell: evidence only, never a figure.
  sheetProfitCents: number;
};

// A week as the brand tab gave it: what the brand was sent (Decision 1).
export type ReportedWeek = { rowNumber: number; year: number; weekNumber: number } & Record<ReportedField, number>;

export type SourceDay = DailyRow & { rowNumber: number };

export type SourceBrand = {
  brand: BrandRecord;
  // Oldest first. May hold duplicates until a fix resolves them.
  weeks: SourceWeek[];
  // Rows a fix set aside, kept as evidence for later fixes.
  droppedWeeks: SourceWeek[];
  reportedWeeks: ReportedWeek[];
  // Decision 2, issue 5: kept only as evidence; no figure comes from them.
  totalRows: { internal: RawInternalWeeklyRow | null; brand: RawBrandWeeklyRow | null };
  // Null when the workbook has no daily tab for the brand.
  daily: SourceDay[] | null;
};

export type CleaningDataset = {
  // The last day with daily data, across all brands.
  dataEndDate: IsoDate;
  brands: SourceBrand[];
};

export type FixResult = { dataset: CleaningDataset; issues: DataIssue[] };

// One cleaning fix (CLAUDE.md, open/closed): it detects its own source error
// from the data, corrects it, and logs one data issue per occurrence. It does
// nothing when the error is absent.
export type DataFix = {
  id: string;
  detect: (dataset: CleaningDataset) => FixResult;
};

export type BrandFixResult = { brand: SourceBrand; issues: DataIssue[] };

// Runs a fix that looks at one brand at a time.
export function fixEachBrand(
  dataset: CleaningDataset,
  detect: (brand: SourceBrand, dataset: CleaningDataset) => BrandFixResult,
): FixResult {
  const results = dataset.brands.map((brand) => detect(brand, dataset));
  return {
    dataset: { ...dataset, brands: results.map((result) => result.brand) },
    issues: results.flatMap((result) => result.issues),
  };
}

export function weekKey(week: { year: number; weekNumber: number }): string {
  return `${week.year}-${week.weekNumber}`;
}

// A stable key for a data issue, so the seed can upsert it.
export function issueKey(fixId: string, parts: readonly (string | number)[]): string {
  return [fixId, ...parts].join(":");
}

export function findReportedWeek(brand: SourceBrand, week: SourceWeek): ReportedWeek | undefined {
  return brand.reportedWeeks.find((reported) => weekKey(reported) === weekKey(week));
}

export function daysOfWeek(daily: readonly SourceDay[], week: Pick<Week, "startDate" | "endDate">): SourceDay[] {
  return daily.filter((day) => day.date >= week.startDate && day.date <= week.endDate);
}
