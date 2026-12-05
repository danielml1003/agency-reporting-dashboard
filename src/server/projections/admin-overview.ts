import "server-only";

import { buildAttentionList } from "@/domain/attention/attention-list";
import type { AttentionItem } from "@/domain/attention/types";
import { formatFullDate } from "@/domain/calendar";
import { lastDayWithData } from "@/domain/data-end";
import type { PeriodId } from "@/domain/periods";
import { getDatabase } from "@/server/db/client";
import { loadStoredReport, type StoredReport } from "@/server/db/stored-report";
import { buildBrandCard, type AdminBrandCard } from "./brand-card";
import { periodChoice, type PeriodChoice } from "./period-choice";

export type { AttentionItem, AttentionLevel } from "@/domain/attention/types";
export type { AdminBrandCard, BrandStatus, CardFigure } from "./brand-card";

// The admin overview (admin-overview spec). Internal: the admin page only.
export type AdminOverview = {
  // "Wednesday 2 Dec 2026": the last day with data.
  dataEndsOn: string;
  // Decision 4: ranked, and the same whatever the period.
  attention: AttentionItem[];
  periods: PeriodChoice;
  // Decision 10: one card per brand, its cost figures for the selected period.
  cards: AdminBrandCard[];
};

export async function loadAdminOverview(period: PeriodId): Promise<AdminOverview> {
  return buildAdminOverview(await loadStoredReport(getDatabase()), period);
}

export function buildAdminOverview(report: StoredReport, period: PeriodId): AdminOverview {
  const dataEndDate = lastDayWithData(report.brands.flatMap((brand) => brand.weeks));
  const attention = buildAttentionList({ dataEndDate, brands: report.brands, dataIssueCount: report.issues.length });
  return {
    dataEndsOn: formatFullDate(dataEndDate),
    attention,
    periods: periodChoice(period),
    cards: report.brands.map((brand) => buildBrandCard(brand, { dataEndDate, period, attention })),
  };
}
