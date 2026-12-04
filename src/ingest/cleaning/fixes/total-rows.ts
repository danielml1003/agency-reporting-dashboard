import { costPerNewCustomerCents } from "@/domain/metrics";
import { formatDollars, isSameAmount, toCents } from "@/domain/money";
import type { DataIssue } from "@/domain/report-data";
import type { RawBrandWeeklyRow } from "../../raw-workbook";
import type { CleaningDataset, DataFix, FixResult, SourceBrand } from "../source-data";
import { issueKey } from "../source-data";

const ID = "total-rows";

// Decision 2, issue 5: the tabs' total rows average the weekly ratios instead
// of dividing totals. No figure is taken from them; every total is computed
// from the cleaned weeks. The rows were set aside when the tabs were typed.
export const totalRowsFix: DataFix = {
  id: ID,
  detect: logTotalRows,
};

type AveragedTotal = { brandName: string; shownCents: number; dividedCents: number };

function logTotalRows(dataset: CleaningDataset): FixResult {
  const hasTotalRows = dataset.brands.some(({ totalRows }) => totalRows.internal !== null || totalRows.brand !== null);
  if (!hasTotalRows) return { dataset, issues: [] };
  const averaged = dataset.brands.flatMap(findAveragedTotal);
  return { dataset, issues: [totalRowsIssue(averaged)] };
}

// A brand-tab total whose cost per new customer isn't its spend divided by its new customers.
function findAveragedTotal(brand: SourceBrand): AveragedTotal[] {
  const total = brand.totalRows.brand;
  if (!total) return [];
  const shown = total.cpaNewCustomers;
  const divided = costPerNewCustomerCents(totalsOf(total, brand.brand.name));
  if (typeof shown !== "number" || divided === null) return [];
  const shownCents = toCents(shown);
  const dividedCents = Math.round(divided);
  return isSameAmount(shownCents, dividedCents) ? [] : [{ brandName: brand.brand.name, shownCents, dividedCents }];
}

function totalsOf(total: RawBrandWeeklyRow, brandName: string) {
  const { spend, newCustomers } = total;
  if (typeof spend !== "number" || typeof newCustomers !== "number") {
    throw new Error(`${brandName} brand tab, total row ${total.rowNumber}: expected numeric spend and new customers.`);
  }
  return { spendCents: toCents(spend), newCustomers };
}

function totalRowsIssue(averaged: readonly AveragedTotal[]): DataIssue {
  const evidence = averaged.map(
    ({ brandName, shownCents, dividedCents }) =>
      `${brandName}'s brand-tab total shows ${formatDollars(shownCents)} per new customer, ` +
      `where its own spend and new customers give ${formatDollars(dividedCents)}.`,
  );
  return {
    key: issueKey(ID, []),
    brandSlug: null,
    weekNumbers: [],
    issue: "Total rows average the weekly ratios instead of dividing totals",
    evidence: evidence.length > 0 ? evidence.join(" ") : "Every weekly tab ends in a total row.",
    fix: "Ignore all total rows and compute every total from the cleaned weeks.",
    // Shown correctly in the brand view, without a "corrected" mark: a method fix, not a restated week.
    changesWhatBrandWasTold: averaged.length > 0,
    originalValues: null,
    brandNote: null,
  };
}
