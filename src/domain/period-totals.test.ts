import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { periodTotals } from "./period-totals";

describe("period totals", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  it("Lumera since start: spend counts week 45, which still left the balance, at $54,025.66", () => {
    expect(periodTotals(workbook.brandData("lumera").weeks).spendCents).toBe(5_402_566);
  });

  it("an untracked week's results are left out, while its spend and fee still count", () => {
    // Give Lumera's untracked week 45 results, to show they are never added.
    const weeks = workbook.brandData("lumera").weeks.map((week) =>
      week.notTracked ? { ...week, newCustomers: 50, revenueCents: 99_900 } : week,
    );
    const withoutWeek45 = weeks.filter((week) => week.weekNumber !== 45);
    const week45 = weeks.find((week) => week.weekNumber === 45);
    expect(week45?.notTracked).toBe(true);

    const totals = periodTotals(weeks);
    const others = periodTotals(withoutWeek45);
    expect(totals.newCustomers).toBe(others.newCustomers);
    expect(totals.revenueCents).toBe(others.revenueCents);
    expect(totals.spendCents).toBe(others.spendCents + (week45?.spendCents ?? 0));
    expect(totals.feeCents).toBe(others.feeCents + (week45?.feeCents ?? 0));
  });
});
