import { addDays, DAYS_PER_WEEK, weekdayName } from "@/domain/calendar";
import type { IsoDate, Measures } from "@/domain/report-data";
import type { BrandRecord } from "../brands-tab";
import type {
  RawBrandTabs,
  RawBrandWeeklyRow,
  RawDailyRow,
  RawInternalWeeklyRow,
  RawWorkbook,
} from "../raw-workbook";
import type { RawCell } from "../tab-reader";
import { parseWeekNumber, readCells, requireInteger, type CellReader } from "./cell-reader";
import type { CleaningDataset, ReportedWeek, SourceBrand, SourceDay, SourceWeek } from "./source-data";

// Column 1 of a total row says "TOTAL" where a week row has its year.
const TOTAL_LABEL = "TOTAL";

type MeasureColumn = "spend" | "impressions" | "linkClicks" | "metaPurchases" | "orders" | "newCustomers" | "revenue";

// Types every row of the raw workbook, setting the total rows aside. No
// value is corrected here; the fixes do that and log it.
export function buildSourceDataset(raw: RawWorkbook): CleaningDataset {
  const brands = raw.tabs.map((tabs) => buildSourceBrand(tabs, findBrand(raw, tabs.slug)));
  return { dataEndDate: findDataEndDate(brands), brands };
}

function findBrand(raw: RawWorkbook, slug: string): BrandRecord {
  const brand = raw.brands.find((candidate) => candidate.slug === slug);
  if (!brand) throw new Error(`The Brands tab has no record for "${slug}".`);
  return brand;
}

function buildSourceBrand(tabs: RawBrandTabs, brand: BrandRecord): SourceBrand {
  const where = (tab: string, row: { rowNumber: number }) => `${brand.name} ${tab} tab, row ${row.rowNumber}`;
  const internalRows = tabs.internalWeekly.filter((row) => !isTotalRow(row));
  const brandRows = tabs.brandWeekly.filter((row) => !isTotalRow(row));
  return {
    brand,
    weeks: internalRows
      .map((row) => parseInternalWeek(row, where("internal", row)))
      .sort((first, second) => first.startDate.localeCompare(second.startDate)),
    droppedWeeks: [],
    reportedWeeks: brandRows.map((row) => parseReportedWeek(row, where("brand", row))),
    totalRows: { internal: findTotalRow(tabs.internalWeekly), brand: findTotalRow(tabs.brandWeekly) },
    daily: tabs.daily?.map((row) => parseDay(row, where("daily", row))) ?? null,
  };
}

function isTotalRow(row: { year: RawCell }): boolean {
  return row.year === TOTAL_LABEL;
}

function findTotalRow<Row extends { year: RawCell }>(rows: readonly Row[]): Row | null {
  return rows.find(isTotalRow) ?? null;
}

function parseInternalWeek(row: RawInternalWeeklyRow, context: string): SourceWeek {
  const cells = readCells(row, context);
  const startDate = cells.date("startDate");
  const endDate = cells.date("endDate");
  requireWeekDates({ startDate, endDate }, context);
  return {
    rowNumber: row.rowNumber,
    year: requireInteger(row.year, `${context}, year`),
    weekNumber: parseWeekNumber(row.week, `${context}, week`),
    startDate,
    endDate,
    daysCovered: DAYS_PER_WEEK,
    topUpCents: cells.optionalMoneyCents("topUp"),
    balanceCents: cells.moneyCents("balance"),
    ...readMeasures(cells),
    feeCents: cells.moneyCents("managementFee"),
    notTracked: false,
    agencyCostsCents: cells.moneyCents("agencyCosts"),
    internalComment: cells.optionalText("internalComment"),
    sheetProfitCents: cells.moneyCents("profit"),
    textCells: cells.textCells,
  };
}

function parseReportedWeek(row: RawBrandWeeklyRow, context: string): ReportedWeek {
  const cells = readCells(row, context);
  return {
    rowNumber: row.rowNumber,
    year: requireInteger(row.year, `${context}, year`),
    weekNumber: parseWeekNumber(row.week, `${context}, week`),
    ...readMeasures(cells),
    feeCents: cells.moneyCents("managementFee"),
  };
}

function parseDay(row: RawDailyRow, context: string): SourceDay {
  const cells = readCells(row, context);
  const campaign = cells.optionalText("campaign");
  if (campaign === null) throw new Error(`${context}, campaign: expected a campaign name.`);
  return { rowNumber: row.rowNumber, date: cells.date("date"), campaign, ...readMeasures(cells) };
}

function readMeasures(cells: CellReader<MeasureColumn>): Measures {
  return {
    spendCents: cells.moneyCents("spend"),
    impressions: cells.count("impressions"),
    linkClicks: cells.count("linkClicks"),
    metaPurchases: cells.count("metaPurchases"),
    orders: cells.count("orders"),
    newCustomers: cells.count("newCustomers"),
    revenueCents: cells.moneyCents("revenue"),
  };
}

// Every week runs Monday to Sunday.
function requireWeekDates(week: { startDate: IsoDate; endDate: IsoDate }, context: string): void {
  const isMondayToSunday =
    weekdayName(week.startDate) === "Monday" && week.endDate === addDays(week.startDate, DAYS_PER_WEEK - 1);
  if (!isMondayToSunday) {
    throw new Error(`${context}: expected a Monday-to-Sunday week, found ${week.startDate} to ${week.endDate}.`);
  }
}

function findDataEndDate(brands: readonly SourceBrand[]): IsoDate {
  const dates = brands.flatMap((brand) => brand.daily ?? []).map((day) => day.date);
  if (dates.length === 0) {
    throw new Error("No brand has daily data, so the load can't tell on which day the data ends.");
  }
  return dates.reduce((latest, date) => (date > latest ? date : latest));
}
