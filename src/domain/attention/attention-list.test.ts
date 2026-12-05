import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { buildAttentionList } from "./attention-list";
import { highestLevel } from "./status";
import type { AttentionBrand, AttentionInput, AttentionItem } from "./types";

describe("buildAttentionList", () => {
  let workbook: WorkbookData;
  let input: AttentionInput;
  let list: AttentionItem[];

  beforeAll(async () => {
    workbook = await loadWorkbookData();
    input = {
      dataEndDate: workbook.data.dataEndDate,
      dataIssueCount: workbook.data.issues.length,
      brands: workbook.data.brands.map((brand): AttentionBrand => {
        const record = workbook.brandRecord(brand.slug);
        return {
          slug: brand.slug,
          name: record.name,
          targetCostPerNewCustomerCents: record.targetCostPerNewCustomerCents,
          feeRate: record.feeRate,
          internalNotes: record.internalNotes,
          weeks: brand.weeks,
          daily: brand.daily,
        };
      }),
    };
    list = buildAttentionList(input);
  });

  function item(ruleId: string, brandSlug: string | null): AttentionItem {
    const found = list.find((candidate) => candidate.ruleId === ruleId && candidate.brandSlug === brandSlug);
    if (!found) throw new Error(`No ${ruleId} item for ${brandSlug}.`);
    return found;
  }

  it("The list on 3 Dec: the seven items in order", () => {
    expect(list.map(({ level, brandSlug, title }) => ({ level, brandSlug, title }))).toEqual([
      { level: "critical", brandSlug: "peak", title: "Peak & Pine Coffee: balance -$4,477.00" },
      {
        level: "critical",
        brandSlug: "peak",
        title: "Peak & Pine Coffee: cost per new customer $61.35 against a $40.00 target",
      },
      { level: "urgent", brandSlug: "lumera", title: "Lumera Skin: budget runs out on Saturday 5 Dec" },
      { level: "review", brandSlug: "nordwell", title: 'Nordwell: "Prospecting | Video" campaign' },
      { level: "opportunity", brandSlug: "nordwell", title: "Nordwell: room for a bigger budget" },
      { level: "data", brandSlug: "lumera", title: "Lumera Skin: week of 2 Nov not tracked" },
      { level: "data", brandSlug: null, title: "9 data issues found and fixed" },
    ]);
  });

  it("Peak on credit: the balance, about $1,155 a day, and the top-up asked for on 12 Nov with no answer after 21 days", () => {
    expect(item("balance-at-or-below-zero", "peak").reason).toBe(
      "The balance is at or below $0, so spend is running on credit. The debt grows by about $1,155 a day. " +
        "A top-up was requested on 12 Nov, with no answer after 21 days.",
    );
  });

  it("Peak over target: both figures, rising every full week since 9 Nov", () => {
    expect(item("cost-far-over-target", "peak").reason).toBe(
      "More than 20% over target over the last 4 weeks. The weekly figure has risen every full week since 9 Nov.",
    );
  });

  it("Peak's suggestion conflicts with the management note: about $3,500 a week, with the note beside it", () => {
    const cost = item("cost-far-over-target", "peak");
    expect(cost.suggestion).toBe(
      "Stop the spend increases and pull back toward about $3,500 a week: " +
        "weeks 37 to 39 cost $35 to $41 per new customer at that spend.",
    );
    expect(cost.brandNote).toContain("Management wants this account scaled to hit the monthly spend goal.");
  });

  it("Lumera close to target gets no cost item", () => {
    expect(list.filter((candidate) => candidate.brandSlug === "lumera" && candidate.ruleId === "cost-far-over-target")).toEqual([]);
  });

  it("Lumera runs out on Saturday: about 3.2 days left", () => {
    expect(item("budget-runs-out-within-a-week", "lumera").reason).toContain("About 3.2 days of budget left");
  });

  it("A brand on credit is not also urgent", () => {
    expect(list.some((candidate) => candidate.brandSlug === "peak" && candidate.level === "urgent")).toBe(false);
    const onCredit = input.brands.map((brand) =>
      brand.slug === "lumera" ? { ...brand, weeks: withLastBalance(brand.weeks, -100) } : brand,
    );
    const lumeraItems = buildAttentionList({ ...input, brands: onCredit }).filter((candidate) => candidate.brandSlug === "lumera");
    expect(lumeraItems.map((candidate) => candidate.level)).toEqual(["critical", "data"]);
  });

  it("Nordwell video campaign: about $86 per new customer and $0.69 per $1", () => {
    expect(item("costly-campaign", "nordwell").reason).toBe(
      "About $86.49 per new customer against a $45.00 target, and $0.69 of revenue per $1 of spend, over the last 4 weeks.",
    );
  });

  it("No review items without daily data", () => {
    expect(list.some((candidate) => candidate.brandSlug === "peak" && candidate.level === "review")).toBe(false);
  });

  it("Nordwell can grow: asks about a bigger budget, with about 24 days left", () => {
    const opportunity = item("room-to-grow", "nordwell");
    expect(opportunity.reason).toBe("$31.86 per new customer against a $45.00 target (under 80%), with about 24 days of budget left.");
    expect(opportunity.suggestion).toBe("Ask the brand about a bigger budget.");
  });

  it("Badges on 3 Dec: each brand's highest level is Peak critical, Lumera urgent and Nordwell review", () => {
    expect(["peak", "lumera", "nordwell"].map((slug) => highestLevel(list, slug))).toEqual(["critical", "urgent", "review"]);
    expect(highestLevel(list.filter((candidate) => candidate.brandSlug !== "nordwell"), "nordwell")).toBeNull();
  });

  it("Switching the period does not change the list: the rules read Last 4 weeks, not Last week", () => {
    // Lumera's last week ($56.05) is over its $55 target, and Peak's last week
    // ($64.17) is higher than its 4-week figure; neither shows on the list.
    const text = JSON.stringify(list);
    expect(text).not.toContain("$56.05");
    expect(text).not.toContain("$64.17");
    expect(buildAttentionList(input)).toEqual(list);
  });
});

function withLastBalance<W extends { balanceCents: number }>(weeks: readonly W[], balanceCents: number): W[] {
  return weeks.map((week, index) => (index === weeks.length - 1 ? { ...week, balanceCents } : week));
}
