import "server-only";

import { budgetStatus } from "@/domain/budget";
import { lastDayWithData } from "@/domain/data-end";
import type { PeriodId } from "@/domain/periods";
import { weekNotes } from "@/domain/week-notes";
import { getDatabase } from "@/server/db/client";
import { loadStoredReport, type StoredReport } from "@/server/db/stored-report";
import { assertOnlyAllowlistedKeys } from "./brand-allowlist";
import { budgetBanner, type BudgetBanner } from "./budget-banner";
import { periodChoice, type PeriodChoice } from "./period-choice";
import { periodSummary, type PeriodSummary } from "./period-summary";
import { REPORT_COLUMNS } from "./weekly-columns";
import { buildWeeklyChart, type WeeklyChartView } from "./weekly-chart";
import { buildWeeklyTable, weekOfLabel, type WeeklyTableView } from "./weekly-table";

export type { BannerState, BudgetBanner } from "./budget-banner";
export type { PeriodSummary } from "./period-summary";

// What a brand page receives (brand-report spec, Decision 9): built here,
// on the server, field by field from the allowlist. Never the stored record.
export type BrandReport = {
  name: string;
  banner: BudgetBanner;
  periods: PeriodChoice;
  summary: PeriodSummary;
  // Every week, 37 to 49, whatever the period.
  chart: WeeklyChartView;
  table: WeeklyTableView;
};

export async function loadBrandReport(slug: string, period: PeriodId): Promise<BrandReport> {
  return buildBrandReport(await loadStoredReport(getDatabase()), { slug, period });
}

export function buildBrandReport(
  report: StoredReport,
  { slug, period }: { slug: string; period: PeriodId },
): BrandReport {
  const brand = report.brands.find((candidate) => candidate.slug === slug);
  if (!brand) throw new Error(`No stored brand has the slug "${slug}".`);
  // The same last day the admin overview uses, so both views agree.
  const dataEndDate = lastDayWithData(report.brands.flatMap((each) => each.weeks));
  const targetCents = brand.targetCostPerNewCustomerCents;
  const view: BrandReport = {
    name: brand.name,
    banner: budgetBanner(budgetStatus({ dataEndDate, feeRate: brand.feeRate, weeks: brand.weeks, daily: brand.daily })),
    periods: periodChoice(period),
    summary: periodSummary({ weeks: brand.weeks, targetCents, period }),
    chart: buildWeeklyChart({ periodWeeks: brand.weeks, allWeeks: brand.weeks, targetCents }),
    table: buildWeeklyTable({
      weeks: brand.weeks,
      notes: weekNotes(report.issues, slug),
      columns: REPORT_COLUMNS,
      weekLabel: weekOfLabel,
    }),
  };
  assertOnlyAllowlistedKeys(view, brand.name);
  return view;
}
