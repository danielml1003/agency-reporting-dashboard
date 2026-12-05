import "server-only";

import type { DataIssue } from "@/domain/report-data";
import { formatDataIssueCount, formatWeeks } from "@/domain/wording";
import { getDatabase } from "@/server/db/client";
import { loadStoredReport, type StoredReport } from "@/server/db/stored-report";

const ALL_BRANDS = "All brands";
const NO_WEEKS = "–";

// One entry of the data-issues log, worded for the admin page (Decision 2).
export type DataIssueEntry = {
  key: string;
  brand: string;
  weeks: string;
  issue: string;
  evidence: string;
  fix: string;
  // "Yes" when the fix changes what the brand was previously sent.
  changesWhatBrandWasTold: string;
  // The same answer, for the page to mark the entries that changed it.
  hasChangedWhatBrandWasTold: boolean;
};

export type DataIssuesView = {
  // "9 data issues found and fixed"
  summary: string;
  entries: DataIssueEntry[];
};

export async function loadDataIssuesView(): Promise<DataIssuesView> {
  return buildDataIssuesView(await loadStoredReport(getDatabase()));
}

export function buildDataIssuesView(report: Pick<StoredReport, "brands" | "issues">): DataIssuesView {
  const brandNames = new Map(report.brands.map((brand) => [brand.slug, brand.name]));
  return {
    summary: formatDataIssueCount(report.issues.length),
    entries: report.issues.map((issue) => toEntry(issue, brandNames)),
  };
}

function toEntry(issue: DataIssue, brandNames: ReadonlyMap<string, string>): DataIssueEntry {
  return {
    key: issue.key,
    brand: issue.brandSlug === null ? ALL_BRANDS : (brandNames.get(issue.brandSlug) ?? missingBrand(issue)),
    weeks: issue.weekNumbers.length === 0 ? NO_WEEKS : capitalize(formatWeeks(issue.weekNumbers)),
    issue: issue.issue,
    evidence: issue.evidence,
    fix: issue.fix,
    changesWhatBrandWasTold: issue.changesWhatBrandWasTold ? "Yes" : "No",
    hasChangedWhatBrandWasTold: issue.changesWhatBrandWasTold,
  };
}

function missingBrand(issue: DataIssue): never {
  throw new Error(`Data issue ${issue.key} names brand "${issue.brandSlug}", which is not stored.`);
}

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
