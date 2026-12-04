import { describe, expect, it } from "vitest";
import { parseCurrency, parseMonthDayYear, parseSpreadsheetDate } from "./parsers";

const CONTEXT = "test cell";

describe("parseCurrency", () => {
  it('reads "$4,667.65" as 4667.65', () => {
    expect(parseCurrency("$4,667.65", CONTEXT)).toBe(4667.65);
  });

  it("keeps a number as it is", () => {
    expect(parseCurrency(4520.55, CONTEXT)).toBe(4520.55);
    expect(parseCurrency(-4477, CONTEXT)).toBe(-4477);
  });

  it("reads plain and negative currency text", () => {
    expect(parseCurrency("4450.55", CONTEXT)).toBe(4450.55);
    expect(parseCurrency("-$861.42", CONTEXT)).toBe(-861.42);
    expect(parseCurrency("$25,000", CONTEXT)).toBe(25000);
  });

  it("fails on anything that isn't an amount, naming the cell", () => {
    for (const value of ["", "n/a", "$4,66.65", "4.667", "1,234,56", null]) {
      expect(() => parseCurrency(value, CONTEXT)).toThrow(`${CONTEXT}: expected an amount of money`);
    }
  });
});

describe("parseMonthDayYear", () => {
  it('reads "09/07/2026" as 7 Sep 2026', () => {
    expect(parseMonthDayYear("09/07/2026", CONTEXT)).toBe("2026-09-07");
  });

  it('reads "11/30/2026" as 30 Nov 2026', () => {
    expect(parseMonthDayYear("11/30/2026", CONTEXT)).toBe("2026-11-30");
  });

  it("fails on day/month order or a date that doesn't exist", () => {
    expect(() => parseMonthDayYear("30/11/2026", CONTEXT)).toThrow("30/11/2026 is not a calendar date");
    expect(() => parseMonthDayYear("02/30/2026", CONTEXT)).toThrow("2/30/2026 is not a calendar date");
    expect(() => parseMonthDayYear("2026-09-07", CONTEXT)).toThrow("expected a month/day/year date");
  });
});

describe("parseSpreadsheetDate", () => {
  it("reads a spreadsheet day number", () => {
    // 46272 days after 30 Dec 1899.
    expect(parseSpreadsheetDate(46272, CONTEXT)).toBe("2026-09-07");
  });

  it("reads the Date exceljs makes from a date cell", () => {
    expect(parseSpreadsheetDate(new Date(Date.UTC(2026, 10, 30)), CONTEXT)).toBe("2026-11-30");
  });

  it("fails on a value with a time of day", () => {
    expect(() => parseSpreadsheetDate(46272.5, CONTEXT)).toThrow("expected a whole date");
  });

  it("fails on an invalid date", () => {
    expect(() => parseSpreadsheetDate(new Date(Number.NaN), CONTEXT)).toThrow("expected a date, found an invalid one");
  });
});
