import { beforeAll, describe, expect, it } from "vitest";
import { buildReportData } from "./build-report-data";
import { readRawWorkbook, type RawWorkbook } from "./raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "./workbook";

describe("buildReportData", () => {
  let raw: RawWorkbook;

  beforeAll(async () => {
    raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
  });

  // The raw workbook with one Nordwell internal row changed.
  function withNordwellRow(rowNumber: number, change: Record<string, number>): RawWorkbook {
    return {
      ...raw,
      tabs: raw.tabs.map((tabs) =>
        tabs.slug !== "nordwell"
          ? tabs
          : {
              ...tabs,
              internalWeekly: tabs.internalWeekly.map((row) => (row.rowNumber === rowNumber ? { ...row, ...change } : row)),
            },
      ),
    };
  }

  it("the cleaned workbook passes the ledger check", () => {
    expect(() => buildReportData(raw)).not.toThrow();
  });

  it("A broken ledger stops the load: a balance that doesn't follow names the brand and week", () => {
    // Row 7 is Nordwell week 45.
    expect(raw.tabs[0].internalWeekly.find((row) => row.rowNumber === 7)?.week).toBe("Week 45");
    expect(() => buildReportData(withNordwellRow(7, { balance: 1000 }))).toThrow("Nordwell week 45: the balance is $1,000.00");
  });

  it("a duplicate week matching no daily data stops the load, naming the brand and week", () => {
    // Rows 8 and 9 are both Nordwell week 44; row 8 matched the daily data until now.
    expect(() => buildReportData(withNordwellRow(8, { newCustomers: 1 }))).toThrow(
      "Nordwell week 44 appears 2 times and 0 rows match the daily data; expected 1.",
    );
  });
});
