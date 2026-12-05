import { beforeAll, describe, expect, it } from "vitest";
import type { Week } from "@/domain/report-data";
import { loadWorkbookData } from "@/test/workbook-data";
import { costFigure } from "./cost-figure";

describe("costFigure", () => {
  let lumeraWeeks: Week[];

  beforeAll(async () => {
    lumeraWeeks = (await loadWorkbookData()).brandData("lumera").weeks;
  });

  it("Second figure for a period that includes the estimate: $53.08 main, $52.72 with the estimate", () => {
    expect(costFigure(lumeraWeeks, "since-start")).toMatchObject({
      value: "$53.08",
      withEstimate: "$52.72 including the week 45 estimate",
    });
  });

  it("a period without an untracked week has no second figure", () => {
    expect(costFigure(lumeraWeeks, "last-4-weeks").withEstimate).toBeNull();
  });

  it("two untracked weeks are worded as estimates", () => {
    const twoUntracked = lumeraWeeks.map((week) => (week.weekNumber === 44 ? { ...week, notTracked: true } : week));
    expect(costFigure(twoUntracked, "since-start").withEstimate).toMatch(/including the weeks 44 and 45 estimates$/);
  });

  it("Since start has no trend, and This week so far does not repeat itself in small print", () => {
    expect(costFigure(lumeraWeeks, "since-start").trend).toBeNull();
    expect(costFigure(lumeraWeeks, "this-week")).toMatchObject({
      periodLabel: "This week (3 days so far)",
      trend: "Down from $56.05 last week",
      thisWeek: null,
    });
  });
});
