import { toCents } from "@/domain/money";
import type { IsoDate } from "@/domain/report-data";
import { parseCurrency, parseMonthDayYear, parseSpreadsheetDate } from "../parsers";
import type { RawCell, RawRow } from "../tab-reader";
import type { TextCell } from "./source-data";

const WEEK_LABEL = /^Week (\d{1,2})$/;

// Reads the cells of one row into typed values, failing with the row and
// field named, and remembers which cells held text where a number or date
// belongs, so a fix can log them.
export type CellReader<Field extends string> = {
  textCells: TextCell[];
  moneyCents: (field: Field) => number;
  // An empty cell means no money, as in the "Top-up received" column.
  optionalMoneyCents: (field: Field) => number;
  count: (field: Field) => number;
  date: (field: Field) => IsoDate;
  optionalText: (field: Field) => string | null;
};

export function readCells<Field extends string>(row: RawRow<Field>, context: string): CellReader<Field> {
  const textCells: TextCell[] = [];
  const where = (field: Field) => `${context}, ${field}`;
  const noteText = (field: Field) => {
    const value = row[field];
    if (typeof value === "string") textCells.push({ field, text: value });
  };
  const moneyCents = (field: Field) => {
    noteText(field);
    return toCents(parseCurrency(row[field], where(field)));
  };
  return {
    textCells,
    moneyCents,
    optionalMoneyCents: (field) => (row[field] === null ? 0 : moneyCents(field)),
    count: (field) => requireCount(row[field], where(field)),
    date: (field) => {
      noteText(field);
      return parseDate(row[field], where(field));
    },
    optionalText: (field) => optionalText(row[field], where(field)),
  };
}

// "Week 44" -> 44
export function parseWeekNumber(value: RawCell, context: string): number {
  const match = typeof value === "string" ? WEEK_LABEL.exec(value.trim()) : null;
  if (!match) {
    throw new Error(`${context}: expected a week label such as "Week 44", found ${JSON.stringify(value)}.`);
  }
  return Number(match[1]);
}

export function requireInteger(value: RawCell, context: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error(`${context}: expected a whole number, found ${JSON.stringify(value)}.`);
  }
  return value;
}

function requireCount(value: RawCell, context: string): number {
  const count = requireInteger(value, context);
  if (count < 0) {
    throw new Error(`${context}: expected a count of zero or more, found ${count}.`);
  }
  return count;
}

function parseDate(value: RawCell, context: string): IsoDate {
  if (typeof value === "string") return parseMonthDayYear(value, context);
  if (typeof value === "number" || value instanceof Date) return parseSpreadsheetDate(value, context);
  throw new Error(`${context}: expected a date, found ${JSON.stringify(value)}.`);
}

function optionalText(value: RawCell, context: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new Error(`${context}: expected text, found ${JSON.stringify(value)}.`);
  }
  return value.trim() === "" ? null : value.trim();
}
