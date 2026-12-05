import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it } from "vitest";
import type { DataIssue } from "@/domain/report-data";
import { buildReportData } from "./build-report-data";
import { readRawWorkbook } from "./raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "./workbook";

const SECTION_START = "## Data issues";

// The README's data-issues table: issue, fix and "changes what the brand was told", per row.
function readTableRows(readme: string): { issue: string; fix: string; changes: string }[] {
  const start = readme.indexOf(SECTION_START);
  const end = readme.indexOf("\n## ", start + SECTION_START.length);
  const section = readme.slice(start, end);
  return section
    .split("\n")
    .filter((line) => /^\| \d+ \|/.test(line))
    .map((line) => {
      const cells = line.split(" | ").map((cell) => cell.replace(/^\| /, "").replace(/ \|$/, ""));
      return { issue: cells[1], fix: cells[3], changes: cells[4] };
    });
}

describe("README data issues", () => {
  let issues: DataIssue[];
  let rows: ReturnType<typeof readTableRows>;

  beforeAll(async () => {
    issues = buildReportData(readRawWorkbook(await loadWorkbook(WORKBOOK_PATH))).issues;
    rows = readTableRows(await readFile("README.md", "utf8"));
  });

  it("lists the nine data issues the seed logs, with the same fix and brand impact", () => {
    expect(rows).toHaveLength(9);
    const fromLog = issues.map((issue) => ({ issue: issue.issue, fix: issue.fix, changes: issue.changesWhatBrandWasTold }));
    const fromReadme = rows.map((row) => ({ issue: row.issue, fix: row.fix, changes: row.changes.startsWith("Yes") }));
    const byIssue = (first: { issue: string }, second: { issue: string }) => first.issue.localeCompare(second.issue);
    expect(fromReadme.sort(byIssue)).toEqual(fromLog.sort(byIssue));
  });
});
