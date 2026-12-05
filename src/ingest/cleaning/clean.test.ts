import { beforeAll, describe, expect, it } from "vitest";
import type { BrandReportData, DataIssue, ReportData, Week } from "@/domain/report-data";
import { readRawWorkbook, type RawWorkbook } from "../raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "../workbook";
import { cleanWorkbook, DATA_FIXES } from "./clean";

describe("cleanWorkbook", () => {
  let raw: RawWorkbook;
  let data: ReportData;

  beforeAll(async () => {
    raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
    data = cleanWorkbook(raw);
  });

  function brandData(slug: string): BrandReportData {
    const brand = data.brands.find((candidate) => candidate.slug === slug);
    if (!brand) throw new Error(`No cleaned data for ${slug}.`);
    return brand;
  }

  function week(slug: string, weekNumber: number): Week {
    const found = brandData(slug).weeks.filter((candidate) => candidate.weekNumber === weekNumber);
    if (found.length !== 1) throw new Error(`${slug} has ${found.length} rows for week ${weekNumber}.`);
    return found[0];
  }

  function issue(key: string): DataIssue {
    const found = data.issues.find((candidate) => candidate.key === key);
    if (!found) throw new Error(`No data issue ${key}.`);
    return found;
  }

  it("Nordwell week 44: keeps the row matching the daily data and records what the brand was sent", () => {
    expect(brandData("nordwell").weeks.filter((candidate) => candidate.weekNumber === 44)).toHaveLength(1);
    expect(week("nordwell", 44)).toMatchObject({ newCustomers: 198, revenueCents: 1_500_325 });
    expect(issue("duplicate-week:nordwell:2026-44")).toMatchObject({
      changesWhatBrandWasTold: true,
      originalValues: { newCustomers: 189, revenueCents: 1_432_810 },
    });
  });

  it("Nordwell week 47 leaves out Sunday 22 Nov: rebuilt from daily data", () => {
    expect(week("nordwell", 47)).toMatchObject({
      spendCents: 611_714,
      feeCents: 91_757,
      newCustomers: 197,
      revenueCents: 1_573_323,
    });
    expect(issue("week-differs-from-daily:nordwell:2026-47")).toMatchObject({
      issue: "Nordwell week 47 is missing Sunday 22 Nov",
      changesWhatBrandWasTold: true,
      originalValues: { spendCents: 519_532, newCustomers: 167 },
      brandNote: "Sunday 22 Nov was left out of this week's report. Your balance already included it.",
    });
  });

  it("Lumera weeks 39 and 41: spend stored as text is read as numbers", () => {
    expect(week("lumera", 39).spendCents).toBe(466_765);
    expect(week("lumera", 41).spendCents).toBe(445_055);
    const totalSpendCents = brandData("lumera").weeks.reduce((sum, candidate) => sum + candidate.spendCents, 0);
    expect(totalSpendCents).toBe(5_402_566);
  });

  it("Peak's first week: the text date is read as month/day/year", () => {
    expect(week("peak", 37).startDate).toBe("2026-09-07");
  });

  it("Week 49: marked partial with 3 days of data", () => {
    expect(data.dataEndDate).toBe("2026-12-02");
    for (const brand of data.brands) {
      expect(week(brand.slug, 49)).toMatchObject({ startDate: "2026-11-30", endDate: "2026-12-06", daysCovered: 3 });
      expect(week(brand.slug, 48).daysCovered).toBe(7);
    }
  });

  it("Lumera week 45: marked not tracked, keeping the internal comment, with a reason for the brand", () => {
    expect(week("lumera", 45)).toMatchObject({
      notTracked: true,
      metaPurchases: 137,
      orders: 0,
      internalComment: "Brand moved to a new checkout page this week.",
    });
    expect(issue("tracking-gap:lumera:2026-45").brandNote).toBe("Orders weren't recorded after the checkout page change.");
    const otherWeeks = data.brands.flatMap((brand) => brand.weeks).filter((candidate) => candidate !== week("lumera", 45));
    expect(otherWeeks.every((candidate) => !candidate.notTracked)).toBe(true);
  });

  it("Lumera's untracked week is explained: counting it as zero gives $57.97 since start, wrongly over the $55 target", () => {
    expect(issue("tracking-gap:lumera:2026-45").evidence).toContain(
      "Counting the week as zero new customers would give $57.97 per new customer since start instead of $53.08, " +
        "which would wrongly put Lumera Skin over its $55.00 target.",
    );
  });

  it("Peak has no daily tab: recorded, with a data issue", () => {
    expect(brandData("peak").daily).toBeNull();
    expect(raw.brands.find((brand) => brand.slug === "peak")?.hasDailyData).toBe(false);
    expect(issue("no-daily-data:peak").brandSlug).toBe("peak");
  });

  it("Nordwell brand-tab total: no figure is taken from the total rows", () => {
    expect(issue("total-rows").evidence).toContain("Nordwell's brand-tab total shows $35.95 per new customer");
    expect(brandData("nordwell").weeks).toHaveLength(13);
    expect(brandData("nordwell").weeks.every((candidate) => candidate.year === 2026)).toBe(true);
  });

  it("The current workbook's log: the nine entries from the spec", () => {
    expect(data.issues.map((entry) => entry.key)).toEqual([
      "text-money:lumera",
      "text-dates:peak",
      "duplicate-week:nordwell:2026-44",
      "week-differs-from-daily:nordwell:2026-47",
      "partial-week:2026-49",
      "tracking-gap:lumera:2026-45",
      "no-daily-data:peak",
      "total-rows",
      "profit-total:nordwell",
    ]);
    expect(issue("text-money:lumera").weekNumbers).toEqual([39, 41]);
    expect(issue("profit-total:nordwell")).toMatchObject({
      issue: "Nordwell's internal profit total counts week 44 twice",
      evidence: "The sheet's total shows $5,793.84; the fixed weeks add up to $5,358.52.",
    });
  });

  it("only weeks 44 and 47 carry the brand's original values", () => {
    const withOriginals = data.issues.filter((entry) => entry.originalValues !== null).map((entry) => entry.key);
    expect(withOriginals).toEqual(["duplicate-week:nordwell:2026-44", "week-differs-from-daily:nordwell:2026-47"]);
  });

  it("stops when a duplicate week is left unresolved", () => {
    const withoutDuplicateFix = DATA_FIXES.filter((fix) => fix.id !== "duplicate-week");
    expect(() => cleanWorkbook(raw, withoutDuplicateFix)).toThrow("Nordwell still has more than one row for week 2026-44");
  });
});
