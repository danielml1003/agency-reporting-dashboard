import "server-only";

import { formatDayMonth } from "@/domain/calendar";
import { weeksInPeriod, type PeriodId } from "@/domain/periods";
import type { Week } from "@/domain/report-data";
import { weekNotes } from "@/domain/week-notes";
import { getDatabase } from "@/server/db/client";
import { loadStoredReport, type StoredReport } from "@/server/db/stored-report";
import { buildAdminOverview } from "./admin-overview";
import type { AdminBrandCard } from "./brand-card";
import { buildCampaignBreakdown, type CampaignBreakdownView } from "./campaign-breakdown";
import { adminOverviewHref, type PeriodChoice } from "./period-choice";
import { INTERNAL_COLUMNS, REPORT_COLUMNS } from "./weekly-columns";
import { buildWeeklyChart, type WeeklyChartView } from "./weekly-chart";
import { buildWeeklyTable, type WeeklyTableView } from "./weekly-table";

export type { CampaignBreakdownView, CampaignRowView } from "./campaign-breakdown";
export type { WeeklyChartView, ChartPoint } from "./weekly-chart";
export type { TableCell, TableColumn, WeeklyTableView, WeekRow } from "./weekly-table";

// The admin-overview spec's brand detail: every weekly column, internal ones
// included, the Brands-tab note and the weekly chart against target. Internal.
export type AdminBrandDetail = {
  // The card's figures and links, for the top of the page.
  card: AdminBrandCard;
  // The Brands-tab note.
  internalNotes: string;
  // Back to the overview, on the same period.
  overviewHref: string;
  periods: PeriodChoice;
  chart: WeeklyChartView;
  campaigns: CampaignBreakdownView;
  table: WeeklyTableView;
};

const ADMIN_COLUMNS = [...REPORT_COLUMNS, ...INTERNAL_COLUMNS];

export async function loadAdminBrandDetail(slug: string, period: PeriodId): Promise<AdminBrandDetail | null> {
  return buildAdminBrandDetail(await loadStoredReport(getDatabase()), { slug, period });
}

// Null when no brand has the slug.
export function buildAdminBrandDetail(
  report: StoredReport,
  { slug, period }: { slug: string; period: PeriodId },
): AdminBrandDetail | null {
  const brand = report.brands.find((candidate) => candidate.slug === slug);
  const overview = buildAdminOverview(report, period);
  const card = overview.cards.find((candidate) => candidate.slug === slug);
  if (!brand || !card) return null;
  const periodWeeks = weeksInPeriod(brand.weeks, period);
  return {
    card,
    internalNotes: brand.internalNotes,
    overviewHref: adminOverviewHref(period),
    periods: overview.periods,
    chart: buildWeeklyChart({ periodWeeks, allWeeks: brand.weeks, targetCents: brand.targetCostPerNewCustomerCents }),
    campaigns: buildCampaignBreakdown(brand, period),
    table: buildWeeklyTable({
      weeks: periodWeeks,
      notes: weekNotes(report.issues, slug),
      columns: ADMIN_COLUMNS,
      weekLabel: adminWeekLabel,
    }),
  };
}

// "Week 47 · 16 Nov": the admin sees the week number the data-issues log uses.
function adminWeekLabel(week: Pick<Week, "weekNumber" | "startDate">): string {
  return `Week ${week.weekNumber} · ${formatDayMonth(week.startDate)}`;
}
