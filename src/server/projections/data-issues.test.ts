import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData } from "@/test/workbook-data";
import { buildDataIssuesView, type DataIssueEntry, type DataIssuesView } from "./data-issues";

describe("buildDataIssuesView", () => {
  let view: DataIssuesView;

  beforeAll(async () => {
    view = buildDataIssuesView((await loadWorkbookData()).storedReport);
  });

  function entry(key: string): DataIssueEntry {
    const found = view.entries.find((candidate) => candidate.key === key);
    if (!found) throw new Error(`No entry ${key}.`);
    return found;
  }

  it("the log has nine entries, each with brand, weeks, issue, evidence, fix and brand impact", () => {
    expect(view.summary).toBe("9 data issues found and fixed");
    expect(view.entries).toHaveLength(9);
    expect(entry("text-dates:peak")).toMatchObject({ brand: "Peak & Pine Coffee", weeks: "Weeks 37 to 49", changesWhatBrandWasTold: "No" });
    expect(entry("total-rows")).toMatchObject({ brand: "All brands", weeks: "–", changesWhatBrandWasTold: "Yes" });
    expect(entry("text-money:lumera").weeks).toBe("Weeks 39 and 41");
  });

  it("The current workbook's log: the entries marked as changing what the brand was told are exactly the Yes entries", () => {
    for (const candidate of view.entries) {
      expect(candidate.hasChangedWhatBrandWasTold, candidate.key).toBe(candidate.changesWhatBrandWasTold === "Yes");
    }
    expect(entry("total-rows").hasChangedWhatBrandWasTold).toBe(true);
    expect(entry("text-dates:peak").hasChangedWhatBrandWasTold).toBe(false);
  });

  it("Lumera's untracked week is explained: counting it as zero gives $57.97 and wrongly puts Lumera over its $55 target", () => {
    const lumera = entry("tracking-gap:lumera:2026-45");
    expect(lumera).toMatchObject({ brand: "Lumera Skin", weeks: "Week 45", changesWhatBrandWasTold: "Yes" });
    expect(lumera.evidence).toContain("$57.97");
    expect(lumera.evidence).toContain("wrongly put Lumera Skin over its $55.00 target");
  });

  it("The broken profit total: the sheet's $5,793.84 and the corrected $5,358.52 since start", () => {
    const profit = entry("profit-total:nordwell");
    expect(profit.evidence).toContain("$5,793.84");
    expect(profit.fix).toContain("$5,358.52 since start");
  });

  it("an issue naming a brand that is not stored fails loudly", () => {
    const issue = { ...view.entries[0], key: "x", brandSlug: "ghost", weekNumbers: [], originalValues: null, brandNote: null };
    expect(() =>
      buildDataIssuesView({ brands: [], issues: [{ ...issue, changesWhatBrandWasTold: false }] }),
    ).toThrow('names brand "ghost"');
  });
});
