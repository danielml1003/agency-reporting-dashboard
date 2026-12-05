import { beforeAll, describe, expect, it } from "vitest";
import type { PeriodId } from "@/domain/periods";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { buildAdminBrandDetail, type AdminBrandDetail, type WeekRow } from "./admin-brand-detail";

describe("buildAdminBrandDetail", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function detail(slug: string, period: PeriodId = "since-start"): AdminBrandDetail {
    const found = buildAdminBrandDetail(workbook.storedReport, { slug, period });
    if (!found) throw new Error(`No detail for ${slug}.`);
    return found;
  }

  function row(from: AdminBrandDetail, weekNumber: number): WeekRow {
    const found = from.table.rows.find((candidate) => candidate.key === `2026-${weekNumber}`);
    if (!found) throw new Error(`No row for week ${weekNumber}.`);
    return found;
  }

  function cell(from: AdminBrandDetail, weekNumber: number, column: string) {
    const index = from.table.columns.findIndex((candidate) => candidate.label === column);
    return row(from, weekNumber).cells[index];
  }

  it("Peak's detail: agency costs, profit and comments for weeks 37 to 49, and the Brands-tab note", () => {
    const peak = detail("peak");
    expect(peak.table.columns.map((column) => column.label)).toEqual(
      expect.arrayContaining(["Agency costs", "Profit", "Comment"]),
    );
    expect(peak.table.rows.map((each) => each.weekLabel.split(" · ")[0])).toEqual(
      Array.from({ length: 13 }, (_, index) => `Week ${37 + index}`),
    );
    expect(row(peak, 37).weekLabel).toBe("Week 37 · 7 Sep");
    expect(peak.internalNotes).toContain("Management wants this account scaled to hit the monthly spend goal.");
  });

  it("Corrections appear in the admin detail too: Nordwell weeks 44 and 47 are marked, with what the report said", () => {
    const nordwell = detail("nordwell");
    expect(row(nordwell, 44).marks).toEqual(["Corrected"]);
    expect(row(nordwell, 47).marks).toEqual(["Corrected"]);
    expect(cell(nordwell, 44, "New customers")).toEqual({ text: "198", reportSaid: "report said 189" });
    expect(cell(nordwell, 47, "Spend")).toEqual({ text: "$6,117", reportSaid: "report said $5,195" });
    expect(cell(nordwell, 47, "New customers")).toEqual({ text: "197", reportSaid: "report said 167" });
    expect(row(nordwell, 47).sentences.join(" ")).toContain("Sunday 22 Nov");
    expect(row(nordwell, 46).marks).toEqual([]);
  });

  it("Lumera week 45 shows not tracked with its dashed estimate bar, and weeks 39 and 41 carry no mark", () => {
    const lumera = detail("lumera");
    expect(row(lumera, 45).marks).toEqual(["Not tracked"]);
    expect(row(lumera, 45).sentences).toEqual(["Orders weren't recorded after the checkout page change."]);
    expect(row(lumera, 39).marks).toEqual([]);
    expect(row(lumera, 41).marks).toEqual([]);
    const week45 = lumera.chart.points.find((point) => point.weekLabel === "2 Nov");
    expect(week45).toMatchObject({ costDollars: null, text: "Estimate: about $49 (not tracked)" });
    expect(Math.round(week45?.estimateDollars ?? 0)).toBe(49);
    expect(lumera.chart.points.filter((point) => point.estimateDollars !== null)).toHaveLength(1);
    expect(lumera.chart.notes.join(" ")).toContain("about 93 new customers");
  });

  it("The partial week is labelled: week 49 is marked 3 days so far in the table and the chart", () => {
    const nordwell = detail("nordwell", "last-4-weeks");
    expect(nordwell.table.rows.map((each) => each.key)).toEqual(["2026-46", "2026-47", "2026-48", "2026-49"]);
    expect(row(nordwell, 49).marks).toEqual(["3 days so far"]);
    expect(nordwell.chart.points.at(-1)?.weekLabel).toBe("30 Nov*");
    expect(nordwell.chart.notes).toContain("* Week of 30 Nov: 3 days so far.");
    expect(nordwell.chart).toMatchObject({ targetDollars: 45, targetText: "Target $45.00" });
  });

  it("an untracked week without an estimate still reads as not tracked", () => {
    const report = workbook.storedReport;
    const noPurchases = report.brands.map((brand) =>
      brand.slug === "lumera" ? { ...brand, weeks: brand.weeks.map((week) => ({ ...week, metaPurchases: 0 })) } : brand,
    );
    const lumera = buildAdminBrandDetail({ ...report, brands: noPurchases }, { slug: "lumera", period: "since-start" });
    expect(lumera?.chart.points.find((point) => point.weekLabel === "2 Nov")).toMatchObject({
      costDollars: null,
      estimateDollars: null,
      text: "Not tracked",
    });
    expect(lumera?.chart.notes).toContain("Week of 2 Nov: not tracked, and there is no estimate for it.");
  });

  it("a slug no brand has gives no detail", () => {
    expect(buildAdminBrandDetail(workbook.storedReport, { slug: "nobody", period: "last-4-weeks" })).toBeNull();
  });
});
