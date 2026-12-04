import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { weeksCostPerNewCustomerCents } from "./metrics";
import { DEFAULT_PERIOD, previousPeriodWeeks, weeksInPeriod, type PeriodId } from "./periods";

// Ratios are rounded only for display, as the views will.
function dollars(cents: number | null): string | null {
  return cents === null ? null : (Math.round(cents) / 100).toFixed(2);
}

describe("cost per new customer over a period", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function costFor(slug: string, period: PeriodId): string | null {
    return dollars(weeksCostPerNewCustomerCents(weeksInPeriod(workbook.brandData(slug).weeks, period)));
  }

  it("Default period: Last 4 weeks covers weeks 46 to 49, with week 49 at 3 days", () => {
    const weeks = weeksInPeriod(workbook.brandData("nordwell").weeks, DEFAULT_PERIOD);
    expect(weeks.map((week) => week.weekNumber)).toEqual([46, 47, 48, 49]);
    expect(weeks[3].daysCovered).toBe(3);
  });

  it("the four periods cover weeks 49, 48, 46 to 49 and 37 to 49", () => {
    const weeks = workbook.brandData("peak").weeks;
    const numbers = (period: PeriodId) => weeksInPeriod(weeks, period).map((week) => week.weekNumber);
    expect(numbers("this-week")).toEqual([49]);
    expect(numbers("last-week")).toEqual([48]);
    expect(numbers("since-start")).toEqual([37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49]);
    expect(previousPeriodWeeks(weeks, "last-4-weeks").map((week) => week.weekNumber)).toEqual([42, 43, 44, 45]);
    expect(previousPeriodWeeks(weeks, "since-start")).toEqual([]);
  });

  it("Nordwell, last 4 weeks: $31.86", () => {
    expect(costFor("nordwell", "last-4-weeks")).toBe("31.86");
  });

  it("Nordwell, since start: $32.51, not the sheet's $35.95", () => {
    expect(costFor("nordwell", "since-start")).toBe("32.51");
  });

  it("Lumera, since start, without the untracked week: $53.08, never $57.97", () => {
    expect(costFor("lumera", "since-start")).toBe("53.08");
  });

  it("Last week for Lumera: $56.05", () => {
    expect(costFor("lumera", "last-week")).toBe("56.05");
  });

  it("Lumera and Peak over the last 4 weeks: $52.86 and $61.35", () => {
    expect(costFor("lumera", "last-4-weeks")).toBe("52.86");
    expect(costFor("peak", "last-4-weeks")).toBe("61.35");
  });

  it("no new customers gives no figure", () => {
    expect(weeksCostPerNewCustomerCents([{ spendCents: 100, newCustomers: 0, notTracked: false }])).toBeNull();
  });
});
