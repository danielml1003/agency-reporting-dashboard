import { beforeAll, describe, expect, it } from "vitest";
import { readRawWorkbook, type RawBrandTabs, type RawWorkbook } from "./raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "./workbook";

describe("readRawWorkbook", () => {
  let raw: RawWorkbook;

  beforeAll(async () => {
    raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
  });

  function tabsOf(slug: string): RawBrandTabs {
    const tabs = raw.tabs.find((brandTabs) => brandTabs.slug === slug);
    if (!tabs) throw new Error(`No tabs for ${slug}.`);
    return tabs;
  }

  function internalWeek(slug: string, week: string) {
    const row = tabsOf(slug).internalWeekly.find((candidate) => candidate.week === week);
    if (!row) throw new Error(`No internal row for ${slug} ${week}.`);
    return row;
  }

  it("reads every row of the nine tabs, total rows included", () => {
    const counts = raw.tabs.map(({ slug, internalWeekly, brandWeekly, daily }) => ({
      slug,
      internal: internalWeekly.length,
      brand: brandWeekly.length,
      daily: daily?.length ?? null,
    }));
    expect(raw.brands).toHaveLength(3);
    expect(counts).toEqual([
      // Nordwell's internal tab lists week 44 twice: 14 week rows and a total.
      { slug: "nordwell", internal: 15, brand: 14, daily: 114 },
      { slug: "lumera", internal: 14, brand: 14, daily: 76 },
      { slug: "peak", internal: 14, brand: 14, daily: null },
    ]);
  });

  it("Lumera weeks 39 and 41: the internal spend arrives as text", () => {
    expect(internalWeek("lumera", "Week 39").spend).toBe("$4,667.65");
    expect(internalWeek("lumera", "Week 41").spend).toBe("$4,450.55");
    expect(internalWeek("lumera", "Week 40").spend).toBe(4520.55);
  });

  it("Peak's dates arrive as text", () => {
    const peak = tabsOf("peak");
    const weekRows = [...peak.internalWeekly, ...peak.brandWeekly].filter((row) => row.year !== "TOTAL");
    expect(weekRows).toHaveLength(26);
    expect(weekRows.every((row) => typeof row.startDate === "string" && typeof row.endDate === "string")).toBe(true);
    expect(internalWeek("peak", "Week 37").startDate).toBe("09/07/2026");
  });

  it("Nordwell's dates arrive as dates", () => {
    expect(internalWeek("nordwell", "Week 37").startDate).toBeInstanceOf(Date);
  });

  it("keeps the total rows as they are", () => {
    const total = tabsOf("nordwell").internalWeekly.at(-1);
    expect(total?.year).toBe("TOTAL");
    expect(total?.profit).toBe(5793.84);
  });

  it("fails on a tab it doesn't read", async () => {
    const workbook = await loadWorkbook(WORKBOOK_PATH);
    workbook.addWorksheet("Notes");
    expect(() => readRawWorkbook(workbook)).toThrow("The workbook has tabs this load doesn't read: Notes.");
  });
});
