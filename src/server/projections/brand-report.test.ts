import { beforeAll, describe, expect, it } from "vitest";
import { profitPerWeekCents, weekProfitCents } from "@/domain/metrics";
import { formatDollars, formatWholeDollars } from "@/domain/money";
import { isPeriodId, type PeriodId } from "@/domain/periods";
import type { StoredReport } from "@/server/db/stored-report";
import { loadWorkbookData, type WorkbookData } from "@/test/workbook-data";
import { assertOnlyAllowlistedKeys, BRAND_REPORT_KEYS, keysOf } from "./brand-allowlist";
import { buildBrandReport, type BrandReport } from "./brand-report";
import { REPORT_COLUMNS } from "./weekly-columns";

const SLUGS = ["nordwell", "lumera", "peak"];
const INTERNAL_PHRASES = ["Do not mention", "monthly spend goal", "Slow to pay", "bigger budget"];

describe("buildBrandReport", () => {
  let workbook: WorkbookData;

  beforeAll(async () => {
    workbook = await loadWorkbookData();
  });

  function report(slug: string, period: PeriodId = "last-4-weeks", from: StoredReport = workbook.storedReport): BrandReport {
    return buildBrandReport(from, { slug, period });
  }

  function stored(slug: string) {
    const found = workbook.storedReport.brands.find((brand) => brand.slug === slug);
    if (!found) throw new Error(`No stored brand ${slug}.`);
    return found;
  }

  // A money amount as a whole token, so "$556" does not match "$5,560".
  function containsAmount(text: string, amount: string): boolean {
    const escaped = amount.replace(/[$.,]/g, (character) => `\\${character}`);
    return new RegExp(`${escaped}(?![\\d,.])`).test(text);
  }

  describe.each(SLUGS)("%s", (slug) => {
    it("Inspecting what the page receives: every key is on the allowlist, and the table has Decision 9's columns", () => {
      for (const period of ["this-week", "last-week", "last-4-weeks", "since-start"] as const) {
        const view = report(slug, period);
        expect(keysOf(view).filter((key) => !BRAND_REPORT_KEYS.has(key))).toEqual([]);
        expect(view.table.columns.map((column) => column.label)).toEqual(REPORT_COLUMNS.map((column) => column.label));
      }
    });

    it("holds no other brand's id or name", () => {
      const view = report(slug, "since-start");
      const text = JSON.stringify(view);
      const others = workbook.storedReport.brands.filter((brand) => brand.slug !== slug);
      for (const other of others) {
        expect(text).not.toContain(other.name);
        expect(text).not.toContain(`"${other.slug}"`);
      }
      expect(keysOf(view)).not.toContain("brandId");
      expect(keysOf(view)).not.toContain("slug");
      expect(view.periods.options.every((option) => isPeriodId(option.id))).toBe(true);
    });

    it("its serialized form holds no internal phrase, Brands-tab note, comment, agency cost or profit value", () => {
      const brand = stored(slug);
      const text = JSON.stringify(report(slug, "since-start"));
      for (const phrase of INTERNAL_PHRASES) expect(text).not.toContain(phrase);
      expect(text).not.toContain(brand.internalNotes);
      for (const week of brand.weeks) {
        if (week.internalComment) expect(text).not.toContain(week.internalComment);
        const amounts = [week.agencyCostsCents, weekProfitCents(week)].flatMap((cents) => [
          formatWholeDollars(cents),
          formatDollars(cents),
        ]);
        for (const amount of amounts) expect(containsAmount(text, amount), `${amount}, week ${week.weekNumber}`).toBe(false);
      }
      const profitPerWeek = profitPerWeekCents(brand.weeks);
      if (profitPerWeek !== null) expect(containsAmount(text, formatWholeDollars(profitPerWeek))).toBe(false);
    });

    it("A new internal field does not leak: a field added to the stored brand, its weeks or its issues never appears", () => {
      const canary = "LEAK-CANARY";
      const withCanary: StoredReport = {
        brands: workbook.storedReport.brands.map((brand) => ({
          ...brand,
          internalOnly: `${canary}-brand`,
          weeks: brand.weeks.map((week) => ({ ...week, internalOnly: `${canary}-week` })),
        })),
        issues: workbook.storedReport.issues.map((issue) => ({ ...issue, internalOnly: `${canary}-issue` })),
      };
      const text = JSON.stringify(report(slug, "since-start", withCanary));
      expect(text).not.toContain(canary);
      expect(text).not.toContain("internalOnly");
    });
  });

  it("refuses to build a report for a slug that is not stored", () => {
    expect(() => report("unknown")).toThrow(/unknown/);
  });

  it("the allowlist check fails loudly, naming the brand and the key, on a field that is not allowed", () => {
    expect(() => assertOnlyAllowlistedKeys({ name: "Nordwell", table: { rows: [{ internalNotes: "x" }] } }, "Nordwell")).toThrow(
      "The report for Nordwell holds keys that are not on the allowlist: internalNotes.",
    );
  });

  describe("The budget banner", () => {
    it("Peak's banner: the exact neutral top-up request at −$4,477", () => {
      expect(report("peak").banner).toEqual({
        state: "on-credit",
        text: "Your balance is −$4,477. Spend has passed your last top-up. Top up to cover it and keep campaigns running.",
      });
    });

    it("Lumera's banner: its $2,370 balance, running out around Saturday 5 Dec, with a top-up request", () => {
      const { state, text } = report("lumera").banner;
      expect(state).toBe("runs-out-soon");
      expect(text).toContain("Your balance is $2,370");
      expect(text).toContain("about 3.2 days");
      expect(text).toContain("runs out around Saturday 5 Dec");
      expect(text).toContain("Top up before then");
    });

    it("Nordwell's banner: its $23,168 balance and about 24 days left, without asking for a top-up", () => {
      const { state, text } = report("nordwell").banner;
      expect(state).toBe("enough-budget");
      expect(text).toBe("Your balance is $23,168: about 24 days of budget left at your recent spend.");
      expect(text.toLowerCase()).not.toContain("top up");
    });
  });

  describe("Period summary", () => {
    it("Nordwell's default summary: weeks 46 to 49, week 49 labelled 3 days so far, $31.86 against a $45 target", () => {
      const { summary, periods } = report("nordwell");
      expect(periods.selected).toBe("last-4-weeks");
      expect(summary.periodLabel).toBe("Last 4 weeks");
      expect(summary.coverage).toBe("Weeks of 9 Nov to 30 Nov (the week of 30 Nov: 3 days so far)");
      expect(summary.figures[0]).toEqual({
        label: "Cost per new customer",
        value: "$31.86",
        details: ["Target $45.00"],
      });
      expect(summary.figures.map((figure) => figure.label)).toEqual([
        "Cost per new customer",
        "Spend",
        "Management fee",
        "New customers",
        "Revenue",
      ]);
    });

    it("names each period's weeks once: one partial week, one full week, a range of full weeks", () => {
      expect(report("nordwell", "this-week").summary.coverage).toBe("Week of 30 Nov (3 days so far)");
      expect(report("nordwell", "last-week").summary.coverage).toBe("Week of 23 Nov");
      expect(report("nordwell", "this-week").summary.periodLabel).toBe("This week (3 days so far)");
    });

    it("Lumera since start: $53.08, with $52.72 including the week 45 estimate beside it", () => {
      const [cost, , , newCustomers] = report("lumera", "since-start").summary.figures;
      expect(cost.value).toBe("$53.08");
      expect(cost.details).toEqual(["Target $55.00", "$52.72 including the week 45 estimate"]);
      expect(newCustomers.details).toEqual(["Leaves out the week of 2 Nov, not tracked"]);
    });
  });

  describe("Weekly table and chart", () => {
    it("shows every week from 37 to 49 whatever the period, with Top-up received", () => {
      const { table, chart } = report("peak", "this-week");
      expect(table.rows.map((row) => row.key)).toEqual(Array.from({ length: 13 }, (_, index) => `2026-${37 + index}`));
      expect(table.columns.map((column) => column.label)).toContain("Top-up received");
      expect(chart.points).toHaveLength(13);
    });

    it("Peak's chart: about $40 in week 37 to about $64 in week 48, against a $40 target line", () => {
      const { chart } = report("peak");
      expect(chart.targetDollars).toBe(40);
      expect(Math.round(chart.points[0].costDollars ?? 0)).toBe(40);
      expect(Math.round(chart.points[11].costDollars ?? 0)).toBe(64);
    });
  });

  describe("The untracked week is shown, estimated and never counted", () => {
    it("Lumera week 45 in the table: not tracked, with its reason, its spend and fee, and no zero results", () => {
      const { table } = report("lumera");
      const week45 = table.rows.find((row) => row.key === "2026-45");
      const cellOf = (label: string) => week45?.cells[table.columns.findIndex((column) => column.label === label)]?.text;
      expect(week45?.weekLabel).toBe("Week of 2 Nov");
      expect(week45?.marks).toEqual(["Not tracked"]);
      expect(week45?.sentences).toEqual(["Orders weren't recorded after the checkout page change."]);
      expect(cellOf("Spend")).toBe("$4,555");
      expect(cellOf("Management fee")).toBe("$683");
      expect(cellOf("Meta purchases")).toBe("137");
      for (const result of ["Orders", "New customers", "Revenue", "CPA (all orders)", "Cost per new customer", "Average order value"]) {
        expect(cellOf(result), result).toBe("–");
      }
    });

    it("Lumera week 45 in the chart: a dashed bar labelled as an estimate at about $49 per new customer", () => {
      const { chart } = report("lumera");
      const week45 = chart.points.find((point) => point.weekLabel === "2 Nov");
      expect(week45).toMatchObject({ costDollars: null, text: "Estimate: about $49 (not tracked)" });
      expect(Math.round(week45?.estimateDollars ?? 0)).toBe(49);
      expect(chart.notes).toContain(
        "Week of 2 Nov: not tracked. The dashed bar is an estimate of about 93 new customers from its Meta purchases, " +
          "at the rate of the brand's tracked weeks, or about $49 per new customer.",
      );
    });

    it("the default Last 4 weeks does not include week 45, so no second figure appears", () => {
      const [cost, , , newCustomers] = report("lumera").summary.figures;
      expect(cost.details).toEqual(["Target $55.00"]);
      expect(newCustomers.details).toEqual([]);
    });
  });
});
