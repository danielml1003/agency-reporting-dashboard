import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { costPerNewCustomerWithEstimateCents, estimateUntrackedWeek, newCustomersPerMetaPurchase } from "./estimate";
import { weeksCostPerNewCustomerCents } from "./metrics";
import { weeksInPeriod } from "./periods";
import type { Week } from "./report-data";

describe("untracked-week estimate", () => {
  let lumeraWeeks: Week[];

  beforeAll(async () => {
    const workbook: WorkbookData = await loadWorkbookData();
    lumeraWeeks = workbook.brandData("lumera").weeks;
  });

  function week45(): Week {
    const week = lumeraWeeks.find((candidate) => candidate.weekNumber === 45);
    if (!week) throw new Error("Lumera has no week 45.");
    return week;
  }

  it("Lumera week 45: about 0.677 new customers per Meta purchase, about 93 new customers and about $49 each", () => {
    expect(newCustomersPerMetaPurchase(lumeraWeeks)).toBeCloseTo(0.677, 3);
    const estimate = estimateUntrackedWeek(week45(), lumeraWeeks);
    expect(Math.round(estimate?.newCustomers ?? 0)).toBe(93);
    expect(Math.round((estimate?.costPerNewCustomerCents ?? 0) / 100)).toBe(49);
  });

  it("Second figure for a period that includes the estimate: $53.08 main, $52.72 with the estimate", () => {
    const sinceStart = weeksInPeriod(lumeraWeeks, "since-start");
    expect(Math.round(weeksCostPerNewCustomerCents(sinceStart) ?? 0)).toBe(5308);
    expect(Math.round(costPerNewCustomerWithEstimateCents(sinceStart, lumeraWeeks) ?? 0)).toBe(5272);
  });

  it("a period without an untracked week has no second figure", () => {
    expect(costPerNewCustomerWithEstimateCents(weeksInPeriod(lumeraWeeks, "last-4-weeks"), lumeraWeeks)).toBeNull();
  });

  it("a tracked week gets no estimate", () => {
    expect(estimateUntrackedWeek(lumeraWeeks[0], lumeraWeeks)).toBeNull();
  });
});
