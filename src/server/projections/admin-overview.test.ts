import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { buildAdminOverview, type AdminOverview } from "./admin-overview";

describe("buildAdminOverview", () => {
  let workbook: WorkbookData;
  let overview: AdminOverview;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
    overview = buildAdminOverview(workbook.storedReport, "last-4-weeks");
  });

  it("Opening the overview on 3 Dec: the list starts with Peak's two critical items", () => {
    expect(overview.attention.slice(0, 2).map(({ level, brandSlug }) => ({ level, brandSlug }))).toEqual([
      { level: "critical", brandSlug: "peak" },
      { level: "critical", brandSlug: "peak" },
    ]);
    expect(overview.attention).toHaveLength(7);
  });

  it("the overview says the data ends Wednesday 2 Dec 2026", () => {
    expect(overview.dataEndsOn).toBe("Wednesday 2 Dec 2026");
  });

  it("A period switch: four periods, Last 4 weeks by default", () => {
    expect(overview.periods.selected).toBe("last-4-weeks");
    expect(overview.periods.options.map((option) => option.label)).toEqual([
      "This week so far",
      "Last week",
      "Last 4 weeks",
      "Since start",
    ]);
  });

  it("Switching to Since start: the needs-attention list is unchanged", () => {
    const sinceStart = buildAdminOverview(workbook.storedReport, "since-start");
    expect(sinceStart.periods.selected).toBe("since-start");
    expect(sinceStart.attention).toEqual(overview.attention);
  });
});
