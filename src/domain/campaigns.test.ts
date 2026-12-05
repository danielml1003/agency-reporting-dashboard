import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { campaignResults, type CampaignResult, type CampaignResults } from "./campaigns";
import { weeksInPeriod, type PeriodId } from "./periods";

describe("campaign results", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function resultsFor(slug: string, period: PeriodId): CampaignResults | null {
    const brand = workbook.brandData(slug);
    return brand.daily && campaignResults(brand.daily, weeksInPeriod(brand.weeks, period));
  }

  function campaign(results: CampaignResults | null, name: string): CampaignResult {
    const found = results?.campaigns.find((candidate) => candidate.campaign === name);
    if (!found) throw new Error(`No results for "${name}".`);
    return found;
  }

  it("Nordwell video campaign, last 4 weeks: about $86 per new customer and $0.69 per $1", () => {
    const video = campaign(resultsFor("nordwell", "last-4-weeks"), "Prospecting | Video");
    expect(Math.round((video.costPerNewCustomerCents ?? 0) / 100)).toBe(86);
    expect(video.revenuePerDollar).toBeCloseTo(0.69, 2);
  });

  it("Lumera campaigns leave out the untracked week: Broad at about $56.66, not $69.67", () => {
    const broad = campaign(resultsFor("lumera", "since-start"), "Prospecting | Broad");
    expect(((broad.costPerNewCustomerCents ?? 0) / 100).toFixed(2)).toBe("56.66");
    const lumera = workbook.brandData("lumera");
    const countingWeek45 = lumera.weeks.map((week) => ({ ...week, notTracked: false }));
    const wrong = campaign(campaignResults(lumera.daily ?? [], countingWeek45), "Prospecting | Broad");
    expect(((wrong.costPerNewCustomerCents ?? 0) / 100).toFixed(2)).toBe("69.67");
  });

  it("an untracked week's spend still counts toward the campaign's spend", () => {
    const lumera = workbook.brandData("lumera");
    const daily = lumera.daily ?? [];
    const broadDays = daily.filter((day) => day.campaign === "Prospecting | Broad");
    const broad = campaign(resultsFor("lumera", "since-start"), "Prospecting | Broad");
    expect(broad.spendCents).toBe(broadDays.reduce((sum, day) => sum + day.spendCents, 0));
  });

  it("Since start for campaigns: covers 26 Oct to 2 Dec and says daily data starts on 26 Oct", () => {
    const results = resultsFor("nordwell", "since-start");
    expect(results).toMatchObject({
      from: "2026-10-26",
      to: "2026-12-02",
      dailyDataStartsOn: "2026-10-26",
      startsBeforeDailyData: true,
    });
    expect(resultsFor("nordwell", "last-4-weeks")?.startsBeforeDailyData).toBe(false);
  });

  it("a brand without daily data has no campaign results", () => {
    expect(resultsFor("peak", "last-4-weeks")).toBeNull();
  });
});
