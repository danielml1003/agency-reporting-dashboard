import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { ratiosOf } from "./ratios";
import { weekNotes } from "./week-notes";

describe("week notes and ratios", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  it("Corrections appear in the admin detail too: Nordwell weeks 44 and 47 carry the values the brand was sent", () => {
    const notes = weekNotes(workbook.data.issues, "nordwell");
    expect([...notes.keys()].sort()).toEqual([44, 47]);
    expect(notes.get(44)?.originalValues).toMatchObject({ newCustomers: 189 });
    expect(notes.get(47)?.originalValues).toMatchObject({ newCustomers: 167 });
    expect(notes.get(47)?.sentences.join(" ")).toContain("Sunday 22 Nov");
  });

  it("Lumera's week 45 is explained without a correction, and weeks 39 and 41 have no note", () => {
    const notes = weekNotes(workbook.data.issues, "lumera");
    expect(notes.get(45)).toEqual({
      originalValues: null,
      sentences: ["Orders weren't recorded after the checkout page change."],
    });
    expect(notes.has(39)).toBe(false);
    expect(notes.has(41)).toBe(false);
  });

  it("an issue with original values for several weeks is refused", () => {
    const issue = { key: "x", brandSlug: "peak", weekNumbers: [40, 41], originalValues: { orders: 1 }, brandNote: null };
    expect(() => weekNotes([issue], "peak")).toThrow("x has original values for 2 weeks");
  });

  it("ratios come from totals: Nordwell week 47 at $31.05 per new customer, and none for an untracked week", () => {
    const nordwell47 = workbook.brandData("nordwell").weeks.find((week) => week.weekNumber === 47);
    const lumera45 = workbook.brandData("lumera").weeks.find((week) => week.weekNumber === 45);
    if (!nordwell47 || !lumera45) throw new Error("Missing week 47 or 45.");
    expect(ratiosOf(nordwell47).costPerNewCustomerCents).toBeCloseTo(611_714 / 197, 6);
    expect(ratiosOf(nordwell47).cpmCents).toBeCloseTo((611_714 * 1000) / nordwell47.impressions, 6);
    expect(ratiosOf(lumera45)).toMatchObject({ cpaCents: null, costPerNewCustomerCents: null, aovCents: null });
  });
});
