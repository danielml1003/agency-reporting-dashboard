import type { RawCell } from "./tab-reader";

// Calendar dates are "YYYY-MM-DD" strings, as the database stores them, so no
// time zone can move a day.
export type IsoDate = string;

// Currency stored as text, as in Lumera's "$4,667.65" (Decision 2, issue 3):
// an optional minus, an optional "$", digits with optional thousands commas,
// and at most two decimals.
const CURRENCY_TEXT = /^(-)?\$?(\d{1,3}(?:,\d{3})*|\d+)(\.\d{1,2})?$/;

// Month/day/year text, as in Peak's "09/07/2026" (Decision 2, issue 4).
const MONTH_DAY_YEAR_TEXT = /^(\d{2})\/(\d{2})\/(\d{4})$/;

// Spreadsheet dates count days from 30 Dec 1899 (the 1900 date system).
const SPREADSHEET_EPOCH_MS = Date.UTC(1899, 11, 30);
const MS_PER_DAY = 86_400_000;

// A money cell, stored either as a number or as currency text, in dollars.
export function parseCurrency(value: RawCell, context: string): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const match = typeof value === "string" ? CURRENCY_TEXT.exec(value.trim()) : null;
  if (!match) {
    throw new Error(`${context}: expected an amount of money, found ${JSON.stringify(value)}.`);
  }
  const [, minus, whole, decimals] = match;
  const amount = Number(`${whole.replaceAll(",", "")}${decimals ?? ""}`);
  return minus ? -amount : amount;
}

// Text in month/day/year order. Read explicitly, because a day/month reader
// would turn "09/07/2026" into 9 July without any error.
export function parseMonthDayYear(text: string, context: string): IsoDate {
  const match = MONTH_DAY_YEAR_TEXT.exec(text.trim());
  if (!match) {
    throw new Error(`${context}: expected a month/day/year date such as "09/07/2026", found ${JSON.stringify(text)}.`);
  }
  const [, month, day, year] = match;
  return requireCalendarDate({ year: Number(year), month: Number(month), day: Number(day) }, context);
}

// A spreadsheet date: either its day number or the Date exceljs makes from
// it, which falls on midnight UTC.
export function parseSpreadsheetDate(value: Date | number, context: string): IsoDate {
  const time = typeof value === "number" ? SPREADSHEET_EPOCH_MS + value * MS_PER_DAY : value.getTime();
  if (!Number.isFinite(time)) {
    throw new Error(`${context}: expected a date, found an invalid one.`);
  }
  if (!Number.isInteger(time / MS_PER_DAY)) {
    throw new Error(`${context}: expected a whole date, found a time of day in ${JSON.stringify(value)}.`);
  }
  return new Date(time).toISOString().slice(0, 10);
}

type DateParts = { year: number; month: number; day: number };

function requireCalendarDate({ year, month, day }: DateParts, context: string): IsoDate {
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!isRealDate) {
    throw new Error(`${context}: ${month}/${day}/${year} is not a calendar date.`);
  }
  return date.toISOString().slice(0, 10);
}
