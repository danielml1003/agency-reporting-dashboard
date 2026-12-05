import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { buildCampaignBreakdown, type CampaignBreakdownView, type CampaignRowView } from "./campaign-breakdown";

describe("buildCampaignBreakdown", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function brand(slug: string) {
    const stored = workbook.storedReport.brands.find((candidate) => candidate.slug === slug);
    if (!stored) throw new Error(`No brand ${slug}.`);
    return stored;
  }

  function campaign(breakdown: CampaignBreakdownView, name: string): CampaignRowView {
    const found = breakdown.rows?.find((row) => row.campaign === name);
    if (!found) throw new Error(`No row for ${name}.`);
    return found;
  }

  it("Nordwell's campaigns: spend, new customers, cost per new customer and revenue per $1, with Video marked for review", () => {
    const breakdown = buildCampaignBreakdown(brand("nordwell"), "last-4-weeks");
    expect(breakdown.periodLabel).toBe("Last 4 weeks");
    expect(campaign(breakdown, "Prospecting | Video")).toMatchObject({
      costPerNewCustomer: "$86.49",
      revenuePerDollar: "$0.69",
      isForReview: true,
    });
    expect(campaign(breakdown, "Prospecting | UGC")).toMatchObject({ costPerNewCustomer: "$24.13", isForReview: false });
    expect(campaign(breakdown, "Retargeting | 30d")).toMatchObject({ costPerNewCustomer: "$29.30", isForReview: false });
    expect(breakdown.rows?.filter((row) => row.isForReview).map((row) => row.campaign)).toEqual(["Prospecting | Video"]);
    expect(breakdown.notes).toEqual([]);
  });

  it("Peak has no breakdown: it says no daily data was provided for Peak", () => {
    expect(buildCampaignBreakdown(brand("peak"), "last-4-weeks")).toEqual({
      periodLabel: "Last 4 weeks",
      rows: null,
      notes: ["No daily data was provided for Peak & Pine Coffee, so there is no campaign breakdown."],
    });
  });

  it("Since start for campaigns: says daily data starts 26 Oct", () => {
    expect(buildCampaignBreakdown(brand("nordwell"), "since-start").notes).toEqual([
      "These figures cover 26 Oct to 2 Dec: daily data starts 26 Oct.",
    ]);
  });

  it("Lumera's campaigns leave out the untracked week: Broad at $56.66 since start, with a note on the week of 2 Nov", () => {
    const breakdown = buildCampaignBreakdown(brand("lumera"), "since-start");
    expect(campaign(breakdown, "Prospecting | Broad").costPerNewCustomer).toBe("$56.66");
    expect(breakdown.notes).toContain(
      "Days in the week of 2 Nov weren't tracked: they count toward spend, " +
        "but not toward new customers, cost per new customer or revenue per $1.",
    );
  });
});
