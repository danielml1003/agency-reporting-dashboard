import type { CellValue, Row } from "exceljs";
import type { brands } from "@/server/db/schema";
import { BRAND_LIST, dailyTabName, type BrandListing } from "./brand-list";
import { requireWorksheet, type Workbook, type Worksheet } from "./workbook";

export type BrandRecord = Omit<typeof brands.$inferInsert, "id">;

export const BRANDS_TAB = "Brands";
const HEADER_ROW = 2;
const CENTS_PER_DOLLAR = 100;
const COLUMN_HEADERS = {
  name: "Brand",
  target: "Target CPA (new customer)",
  feeRate: "Management fee",
  accountManager: "Account manager",
  internalNotes: "Internal notes",
} as const;

type Columns = Record<keyof typeof COLUMN_HEADERS, number>;

// Reads the Brands tab into one record per brand in BRAND_LIST. A brand has
// daily data when the workbook has a daily tab for it (Decision 2, issue 8).
export function readBrandsTab(workbook: Workbook): BrandRecord[] {
  const worksheet = requireWorksheet(workbook, BRANDS_TAB);
  const columns = findColumns(worksheet.getRow(HEADER_ROW));
  return BRAND_LIST.map((brand) => {
    const row = findBrandRow(worksheet, columns, brand);
    const cell = (field: keyof Columns) => row.getCell(columns[field]).value;
    const context = `Brands tab, ${brand.workbookName}`;
    return {
      slug: brand.slug,
      name: brand.workbookName,
      targetCostPerNewCustomerCents: Math.round(requireNumber(cell("target"), `${context}, target`) * CENTS_PER_DOLLAR),
      feeRate: requireNumber(cell("feeRate"), `${context}, management fee`),
      accountManager: requireText(cell("accountManager"), `${context}, account manager`),
      internalNotes: requireText(cell("internalNotes"), `${context}, internal notes`),
      hasDailyData: workbook.getWorksheet(dailyTabName(brand)) !== undefined,
    };
  });
}

function findColumns(headerRow: Row): Columns {
  const headers = new Map<string, number>();
  headerRow.eachCell((cell, columnNumber) => headers.set(String(cell.value).trim(), columnNumber));
  const column = (header: string): number => {
    const columnNumber = headers.get(header);
    if (columnNumber === undefined) {
      throw new Error(`The Brands tab has no "${header}" column in row ${HEADER_ROW}.`);
    }
    return columnNumber;
  };
  return {
    name: column(COLUMN_HEADERS.name),
    target: column(COLUMN_HEADERS.target),
    feeRate: column(COLUMN_HEADERS.feeRate),
    accountManager: column(COLUMN_HEADERS.accountManager),
    internalNotes: column(COLUMN_HEADERS.internalNotes),
  };
}

function findBrandRow(worksheet: Worksheet, columns: Columns, brand: BrandListing): Row {
  const matches: Row[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > HEADER_ROW && row.getCell(columns.name).value === brand.workbookName) {
      matches.push(row);
    }
  });
  if (matches.length !== 1) {
    throw new Error(`The Brands tab has ${matches.length} rows for "${brand.workbookName}"; expected exactly 1.`);
  }
  return matches[0];
}

function requireNumber(value: CellValue, context: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${context}: expected a number, found ${JSON.stringify(value)}.`);
  }
  return value;
}

function requireText(value: CellValue, context: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${context}: expected text, found ${JSON.stringify(value)}.`);
  }
  return value.trim();
}
