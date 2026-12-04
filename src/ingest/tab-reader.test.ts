import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { readTab } from "./tab-reader";

const HEADERS = { campaign: "Campaign", spend: "Spend" } as const;

// An in-memory tab laid out like the workbook's: a title, then headers in row 2.
function tab(rows: ExcelJS.CellValue[][]): ExcelJS.Worksheet {
  const worksheet = new ExcelJS.Workbook().addWorksheet("Daily - Test");
  worksheet.addRow(["Test - daily by campaign"]);
  for (const row of rows) {
    worksheet.addRow(row);
  }
  return worksheet;
}

describe("readTab", () => {
  it("reads each row into its fields by header, keeping values as stored", () => {
    const rows = readTab(tab([["Spend", "Campaign"], [12.5, "Video"], ["$4.00", null]]), HEADERS);
    expect(rows).toEqual([
      { rowNumber: 3, campaign: "Video", spend: 12.5 },
      { rowNumber: 4, campaign: null, spend: "$4.00" },
    ]);
  });

  it("fails naming the tab and the missing column", () => {
    expect(() => readTab(tab([["Campaign", "Cost"]]), HEADERS)).toThrow(
      'The "Daily - Test" tab has no "Spend" column in row 2.',
    );
  });

  it("fails naming the tab and a header that appears twice", () => {
    expect(() => readTab(tab([["Campaign", "Spend", "Spend"]]), HEADERS)).toThrow(
      'The "Daily - Test" tab has two "Spend" columns in row 2.',
    );
  });

  it("fails naming the tab, row and column of a cell it can't keep as stored", () => {
    const formula = { formula: "A1*2", result: 3 };
    expect(() => readTab(tab([["Campaign", "Spend"], ["Video", formula]]), HEADERS)).toThrow(
      '"Daily - Test" tab, row 3, column "Spend": expected a number, text, a date or an empty cell',
    );
  });
});
