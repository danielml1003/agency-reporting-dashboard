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
    attention: withEachNoteOnce(attention),
    periods: periodChoice(period),
    cards: report.brands.map((brand) => buildBrandCard(brand, { dataEndDate, period, attention })),
  };
}

// A brand's note shows once where its items sit together: on the last of them
// that carries it, so Peak's sits beside the cost suggestion it argues with
// (attention-alerts spec, "beside the suggestion"; task 9.6 critique). The
// rules still give it to every item it bears on.
export function withEachNoteOnce(items: readonly AttentionItem[]): AttentionItem[] {
  return items.map((item, index) => (isNoteRepeatedNext(item, items[index + 1]) ? { ...item, brandNote: null } : item));
}

function isNoteRepeatedNext(item: AttentionItem, next: AttentionItem | undefined): boolean {
  if (next === undefined || item.brandNote === null) return false;
  return next.brandSlug === item.brandSlug && next.brandNote === item.brandNote;
}
