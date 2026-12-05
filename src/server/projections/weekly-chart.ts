import "server-only";

import { formatDayMonth } from "@/domain/calendar";
import { estimateUntrackedWeek } from "@/domain/estimate";
import { isFullWeek, weeksCostPerNewCustomerCents } from "@/domain/metrics";
import { formatDollars, formatWholeDollars, toDollars } from "@/domain/money";
import type { Week } from "@/domain/report-data";
import { formatDaysSoFar } from "@/domain/wording";

// One bar: a week's cost per new customer, or, for a week that wasn't
// tracked, its labelled estimate drawn as a dashed bar (Decision 8).
export type ChartPoint = {
  // "16 Nov", with "*" on a partial week.
  weekLabel: string;
  costDollars: number | null;
  estimateDollars: number | null;
  // What the tooltip says: "$31.86", "Estimate: about $49 (not tracked)".
  text: string;
};

export type WeeklyChartView = {
  targetDollars: number;
  // "Target $45.00"
  targetText: string;
  points: ChartPoint[];
  // Lines under the chart that explain marked weeks.
  notes: string[];
};

type ChartWeek = Pick<
  Week,
  "weekNumber" | "startDate" | "daysCovered" | "spendCents" | "newCustomers" | "metaPurchases" | "notTracked"
>;

export type ChartInput = {
  periodWeeks: readonly ChartWeek[];
  // Every week of the brand: the estimate's ratio comes from all tracked weeks.
  allWeeks: readonly ChartWeek[];
  targetCents: number;
};

export function buildWeeklyChart({ periodWeeks, allWeeks, targetCents }: ChartInput): WeeklyChartView {
  return {
    targetDollars: toDollars(targetCents),
    targetText: `Target ${formatDollars(targetCents)}`,
    points: periodWeeks.map((week) => chartPoint(week, allWeeks)),
    notes: periodWeeks.flatMap((week) => chartNote(week, allWeeks) ?? []),
  };
}

function chartPoint(week: ChartWeek, allWeeks: readonly ChartWeek[]): ChartPoint {
  const label = `${formatDayMonth(week.startDate)}${isFullWeek(week) ? "" : "*"}`;
  if (week.notTracked) {
    const estimateCents = estimateUntrackedWeek(week, allWeeks)?.costPerNewCustomerCents ?? null;
    return {
      weekLabel: label,
      costDollars: null,
      estimateDollars: estimateCents === null ? null : toDollars(estimateCents),
      text: estimateCents === null ? "Not tracked" : `Estimate: about ${formatWholeDollars(estimateCents)} (not tracked)`,
    };
  }
  const costCents = weeksCostPerNewCustomerCents([week]);
  return {
    weekLabel: label,
    costDollars: costCents === null ? null : toDollars(costCents),
    estimateDollars: null,
    text: costCents === null ? "No new customers" : formatDollars(costCents),
  };
}

function chartNote(week: ChartWeek, allWeeks: readonly ChartWeek[]): string | null {
  const weekOf = `Week of ${formatDayMonth(week.startDate)}`;
  if (!isFullWeek(week)) return `* ${weekOf}: ${formatDaysSoFar(week.daysCovered)}.`;
  if (!week.notTracked) return null;
  const estimate = estimateUntrackedWeek(week, allWeeks);
  if (!estimate) return `${weekOf}: not tracked, and there is no estimate for it.`;
  const cost =
    estimate.costPerNewCustomerCents === null
      ? ""
      : `, or about ${formatWholeDollars(estimate.costPerNewCustomerCents)} per new customer`;
  return (
    `${weekOf}: not tracked. The dashed bar is an estimate of about ${Math.round(estimate.newCustomers)} new customers ` +
    `from its Meta purchases, at the rate of the brand's tracked weeks${cost}.`
  );
}
