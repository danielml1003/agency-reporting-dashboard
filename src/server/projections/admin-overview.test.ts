import { beforeAll, describe, expect, it } from "vitest";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { buildAdminOverview, withEachNoteOnce, type AdminBrandCard, type AdminOverview } from "./admin-overview";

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

  it("Peak's suggestion conflicts with the management note: the note sits beside the cost suggestion, once", () => {
    // Compared as booleans: a failure must never print the internal note (CI logs are public).
    const peak = workbook.storedReport.brands.find((brand) => brand.slug === "peak");
    const [balance, cost] = overview.attention;
    expect([balance.ruleId, balance.brandSlug, cost.ruleId, cost.brandSlug]).toEqual([
      "balance-at-or-below-zero",
      "peak",
      "cost-far-over-target",
      "peak",
    ]);
    expect(cost.brandNote !== null && cost.brandNote === peak?.internalNotes, "the cost item carries Peak's note").toBe(true);
    expect(balance.brandNote === null, "the balance item does not repeat it").toBe(true);
  });

  it("A note shared by items that sit together shows once: beside the later item, and an item elsewhere still shows it", () => {
    const item = (brandSlug: string | null, brandNote: string | null) =>
      ({ ruleId: "rule", level: "critical", brandSlug, title: "t", reason: "r", suggestion: "s", brandNote }) as const;
    const notes = withEachNoteOnce([item("a", "A"), item("a", "A"), item("b", "B"), item(null, null), item("a", "A")]);
    expect(notes.map((candidate) => candidate.brandNote)).toEqual([null, "A", "B", null, "A"]);
    // A following item of the same brand without the note never takes it away.
    const kept = withEachNoteOnce([item("a", "A"), item("a", null), item("b", "B"), item("b", "B"), item("b", null)]);
    expect(kept.map((candidate) => candidate.brandNote)).toEqual(["A", null, null, "B", null]);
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

  function card(from: AdminOverview, slug: string): AdminBrandCard {
    const found = from.cards.find((candidate) => candidate.slug === slug);
    if (!found) throw new Error(`No card for ${slug}.`);
    return found;
  }

  function figure(from: AdminBrandCard, label: string) {
    const found = from.figures.find((candidate) => candidate.label.startsWith(label));
    if (!found) throw new Error(`${from.name} has no "${label}" figure.`);
    return found;
  }

  it("Nordwell's card on the default period: $31.86 against $45, $23,168.28 with about 24 days left, $556 profit", () => {
    const nordwell = card(overview, "nordwell");
    expect(figure(nordwell, "Cost per new customer")).toMatchObject({
      label: "Cost per new customer · Last 4 weeks",
      value: "$31.86",
    });
    expect(figure(nordwell, "Cost per new customer").details).toContain("Target $45.00");
    expect(figure(nordwell, "Balance")).toEqual({
      label: "Balance",
      value: "$23,168.28",
      details: ["About 24 days left, runs out Saturday 26 Dec"],
    });
    expect(figure(nordwell, "Profit per week").value).toBe("$556");
  });

  it("Peak's card shows the debt: on credit at about $1,155 a day, and $6,802 a week, up 130% since start", () => {
    const peak = card(overview, "peak");
    expect(figure(peak, "Balance")).toEqual({
      label: "Balance",
      value: "−$4,477.00",
      details: ["On credit: the debt grows by about $1,155 a day"],
    });
    expect(figure(peak, "Spend per week")).toEqual({
      label: "Spend per week",
      value: "$6,802",
      details: ["Last full week", "up 130% since start"],
    });
  });

  it("Badges on 3 Dec: Peak critical, Lumera urgent, Nordwell review", () => {
    expect(overview.cards.map(({ slug, status }) => ({ slug, status }))).toEqual([
      { slug: "nordwell", status: "review" },
      { slug: "lumera", status: "urgent" },
      { slug: "peak", status: "critical" },
    ]);
  });

  it("Switching to Since start: Nordwell shows $32.51, and its $556 profit per week is unchanged", () => {
    const nordwell = card(buildAdminOverview(workbook.storedReport, "since-start"), "nordwell");
    expect(figure(nordwell, "Cost per new customer").value).toBe("$32.51");
    expect(figure(nordwell, "Profit per week").value).toBe("$556");
    const unchanged = (from: AdminBrandCard) => from.figures.filter((each) => !each.label.startsWith("Cost"));
    expect(unchanged(nordwell)).toEqual(unchanged(card(overview, "nordwell")));
  });

  it("This week so far: the figure is labelled 3 days so far", () => {
    const peak = card(buildAdminOverview(workbook.storedReport, "this-week"), "peak");
    expect(figure(peak, "Cost per new customer")).toMatchObject({
      label: "Cost per new customer · This week (3 days so far)",
      value: "$69.87",
    });
    expect(figure(card(overview, "peak"), "Cost per new customer").details).toContain("This week: $69.87 (3 days so far)");
  });

  it("Lumera since start shows the estimate as a second figure: $53.08, and $52.72 including the week 45 estimate", () => {
    const lumera = figure(card(buildAdminOverview(workbook.storedReport, "since-start"), "lumera"), "Cost per new customer");
    expect(lumera.value).toBe("$53.08");
    expect(lumera.details).toContain("$52.72 including the week 45 estimate");
  });

  it("each card links to the brand's own report", () => {
    expect(overview.cards.map((each) => each.reportHref)).toEqual(["/brand/nordwell", "/brand/lumera", "/brand/peak"]);
  });
});
