import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { budgetStatus, spendPlusFeeCents, type BudgetStatus } from "./budget";

describe("budget", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function statusOf(slug: string): BudgetStatus {
    const brand = workbook.brandData(slug);
    return budgetStatus({
      dataEndDate: workbook.data.dataEndDate,
      feeRate: workbook.brandRecord(slug).feeRate,
      weeks: brand.weeks,
      daily: brand.daily,
    });
  }

  it("Nordwell week 47: spend plus fee is $7,034.71", () => {
    const week47 = workbook.brandData("nordwell").weeks.find((week) => week.weekNumber === 47);
    expect(week47 && spendPlusFeeCents(week47)).toBe(703_471);
  });

  it("Lumera: about 3.2 days of budget left, running out on Saturday 5 Dec", () => {
    const status = statusOf("lumera");
    expect(status).toMatchObject({ isOnCredit: false, balanceCents: 237_049, runOutDate: "2026-12-05" });
    expect(!status.isOnCredit && status.daysLeft).toBeCloseTo(3.2, 1);
  });

  it("Nordwell: about 24 days of budget left, running out on Saturday 26 Dec", () => {
    const status = statusOf("nordwell");
    expect(status).toMatchObject({ isOnCredit: false, balanceCents: 2_316_828, runOutDate: "2026-12-26" });
    expect(!status.isOnCredit && Math.round(status.daysLeft ?? 0)).toBe(24);
  });

  it("Peak: on credit, with the debt growing by about $1,155 a day from its weekly rows split by day", () => {
    const status = statusOf("peak");
    expect(status).toMatchObject({ isOnCredit: true, balanceCents: -447_700 });
    expect(status.isOnCredit && Math.round(status.debtGrowthCentsPerDay / 100)).toBe(1155);
  });

  it("a balance of exactly zero is on credit", () => {
    const status = budgetStatus({
      dataEndDate: "2026-12-02",
      feeRate: 0.15,
      weeks: [{ startDate: "2026-11-30", daysCovered: 3, spendCents: 30_000, balanceCents: 0 }],
      daily: null,
    });
    expect(status.isOnCredit).toBe(true);
  });
});
