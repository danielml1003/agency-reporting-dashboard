import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { costTrend, profitPerWeekCents, spendPerWeek, weeksCostPerNewCustomerCents } from "./metrics";
import { lastDayWithData } from "./data-end";
import { DEFAULT_PERIOD, periodFromUrl, previousPeriodWeeks, weeksInPeriod, type PeriodId } from "./periods";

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

  it("the period switch defaults to Last 4 weeks when the URL names no known period", () => {
    expect(periodFromUrl(undefined)).toBe("last-4-weeks");
    expect(periodFromUrl("since-start")).toBe("since-start");
    expect(periodFromUrl("last-year")).toBe("last-4-weeks");
    expect(periodFromUrl(["since-start", "last-week"])).toBe("last-4-weeks");
  });

  it("the data ends Wednesday 2 Dec, the last day week 49 covers", () => {
    expect(lastDayWithData(workbook.data.brands.flatMap((brand) => brand.weeks))).toBe("2026-12-02");
    expect(lastDayWithData(workbook.data.brands.flatMap((brand) => brand.weeks))).toBe(workbook.data.dataEndDate);
    expect(() => lastDayWithData([])).toThrow("no weeks");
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

describe("weekly figures", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  it("Profit per week on 3 Dec: $556, $179 and $639 over weeks 45 to 48", () => {
    const profit = (slug: string) => Math.round((profitPerWeekCents(workbook.brandData(slug).weeks) ?? 0) / 100);
    expect([profit("nordwell"), profit("lumera"), profit("peak")]).toEqual([556, 179, 639]);
  });

  it("The partial week's loss is not shown: no profit figure includes week 49", () => {
    for (const brand of workbook.data.brands) {
      const withoutWeek49 = brand.weeks.filter((week) => week.weekNumber !== 49);
      expect(profitPerWeekCents(brand.weeks)).toBe(profitPerWeekCents(withoutWeek49));
    }
  });

  it("Peak: spend per week $6,802, up 130% since start", () => {
    const peak = spendPerWeek(workbook.brandData("peak").weeks);
    expect(peak?.spendCents).toBe(680_208);
    expect(Math.round((peak?.changeSinceStart ?? 0) * 100)).toBe(130);
  });

  it("Peak is rising: weeks 46 to 49 against weeks 42 to 45", () => {
    const weeks = workbook.brandData("peak").weeks;
    expect(costTrend(weeksInPeriod(weeks, "last-4-weeks"), previousPeriodWeeks(weeks, "last-4-weeks"))).toBe("up");
  });

  it("Since start has no trend", () => {
    const weeks = workbook.brandData("peak").weeks;
    expect(costTrend(weeksInPeriod(weeks, "since-start"), previousPeriodWeeks(weeks, "since-start"))).toBeNull();
  });
});
