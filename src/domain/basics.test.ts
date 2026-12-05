import { describe, expect, it } from "vitest";
import { addDays, daysFrom, formatFullDate, formatWeekdayDayMonth } from "./calendar";
import { differingMeasures, measuresGap, sumMeasures } from "./measures";
import { expectedBalanceCents, ledgerGapCents } from "./ledger";
import { formatDollarRatio, formatDollars, formatWholeDollars, isSameAmount, toCents } from "./money";
import type { Measures } from "./report-data";
import { formatChange, formatCount, formatDataIssueCount, formatDaysLeft, formatDaysSoFar, formatPercent } from "./wording";

describe("money", () => {
  it("rounds dollars to whole cents once", () => {
    expect(toCents(4667.65)).toBe(466_765);
    expect(toCents(0.1 + 0.2)).toBe(30);
  });

  it("treats amounts within a cent as the same", () => {
    expect(isSameAmount(100, 101)).toBe(true);
    expect(isSameAmount(100, 102)).toBe(false);
  });

  it("formats cents as dollars", () => {
    expect(formatDollars(1_500_325)).toBe("$15,003.25");
    expect(formatDollars(-447_700)).toBe("−$4,477.00");
  });

  it("writes negative money with the minus sign the specs use, and no sign on an amount that rounds to zero", () => {
    expect(formatDollars(-447_700).codePointAt(0)).toBe(0x2212);
    expect(formatWholeDollars(-447_700).codePointAt(0)).toBe(0x2212);
    expect(formatDollars(-0.4)).toBe("$0.00");
    expect(formatWholeDollars(-40)).toBe("$0");
  });
});

describe("calendar", () => {
  it("moves and counts days in UTC", () => {
    expect(addDays("2026-11-30", 6)).toBe("2026-12-06");
    expect(daysFrom("2026-11-30", "2026-12-02")).toBe(2);
  });

  it("names days the way the specs write them", () => {
    expect(formatWeekdayDayMonth("2026-11-22")).toBe("Sunday 22 Nov");
    expect(formatFullDate("2026-12-02")).toBe("Wednesday 2 Dec 2026");
  });
});

describe("measures", () => {
  const day: Measures = {
    spendCents: 92_182,
    impressions: 37_132,
    linkClicks: 729,
    metaPurchases: 41,
    orders: 36,
    newCustomers: 30,
    revenueCents: 211_670,
  };

  it("adds rows and finds the gap between two totals", () => {
    const total = sumMeasures([day, day]);
    expect(total.newCustomers).toBe(60);
    expect(measuresGap(day, total)).toEqual(day);
  });

  it("compares money with a one-cent tolerance and counts exactly", () => {
    expect(differingMeasures(day, { ...day, spendCents: day.spendCents + 1 })).toEqual([]);
    expect(differingMeasures(day, { ...day, orders: 35 })).toEqual(["orders"]);
  });
});

describe("ledger", () => {
  it("the expected balance is previous balance plus top-up minus spend and fee", () => {
    const week = { topUpCents: 0, spendCents: 611_714, feeCents: 91_757, balanceCents: 3_274_603 };
    expect(expectedBalanceCents(3_978_074, week)).toBe(3_274_603);
    expect(ledgerGapCents(3_978_074, week)).toBe(0);
  });
});

describe("display formats", () => {
  it("rounds to whole dollars and formats a ratio per $1", () => {
    expect(formatWholeDollars(680_208)).toBe("$6,802");
    expect(formatWholeDollars(-447_700)).toBe("−$4,477");
    expect(formatDollarRatio(0.6912)).toBe("$0.69");
  });

  it("words days left, the partial week and a change since start", () => {
    expect(formatDaysLeft(3.24)).toBe("3.2 days");
    expect(formatDaysLeft(24.4)).toBe("24 days");
    expect(formatDaysSoFar(3)).toBe("3 days so far");
    expect(formatChange(1.3)).toBe("up 130%");
    expect(formatChange(-0.12)).toBe("down 12%");
    expect(formatChange(-0.004)).toBe("unchanged");
  });

  it("formats counts and percentages for the weekly tables", () => {
    expect(formatCount(1_234_567)).toBe("1,234,567");
    expect(formatPercent(0.012345)).toBe("1.23%");
    expect(formatDataIssueCount(9)).toBe("9 data issues found and fixed");
    expect(formatDataIssueCount(1)).toBe("1 data issue found and fixed");
  });
});
