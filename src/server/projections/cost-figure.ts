import "server-only";

import { costPerNewCustomerWithEstimateCents } from "@/domain/estimate";
import { costTrend, isFullWeek, weeksCostPerNewCustomerCents, type Trend } from "@/domain/metrics";
import { formatDollars } from "@/domain/money";
import { PERIOD_LABELS, previousPeriodWeeks, weeksInPeriod, type PeriodId } from "@/domain/periods";
import type { Week } from "@/domain/report-data";
import { formatDaysSoFar, formatWeeks } from "@/domain/wording";

// Cost per new customer for a period, worded for display (Decisions 3 and 8).
export type CostFigure = {
  // "Last 4 weeks", or "This week (3 days so far)" for the partial week alone.
  periodLabel: string;
  // "$31.86", or "No new customers".
  value: string;
  // Decision 8: "$52.72 including the week 45 estimate", when the period has an untracked week.
  withEstimate: string | null;
  // "Up from $57.68 the 4 weeks before"; null for Since start.
  trend: string | null;
  // The current week's figure in small print: "This week: $69.87 (3 days so far)".
  // Null when the period is the current week, which the main figure already shows.
  thisWeek: string | null;
};

type CostWeek = Pick<
  Week,
  "weekNumber" | "daysCovered" | "spendCents" | "newCustomers" | "metaPurchases" | "notTracked"
>;

const PREVIOUS_PERIOD_LABELS: Record<Exclude<PeriodId, "since-start">, string> = {
  "this-week": "last week",
  "last-week": "the week before",
  "last-4-weeks": "the 4 weeks before",
};

const CURRENT_WEEK_LABEL = "This week";

const TREND_WORDS: Record<Trend, string> = { up: "Up from", down: "Down from", flat: "About level with" };

export function costFigure(weeks: readonly CostWeek[], period: PeriodId): CostFigure {
  const periodWeeks = weeksInPeriod(weeks, period);
  return {
    periodLabel: periodLabel(periodWeeks, period),
    value: formatCost(weeksCostPerNewCustomerCents(periodWeeks)),
    withEstimate: withEstimate(periodWeeks, weeks),
    trend: trendText(weeks, period),
    thisWeek: period === "this-week" ? null : thisWeekText(weeks),
  };
}

function formatCost(cents: number | null): string {
  return cents === null ? "No new customers" : formatDollars(cents);
}

// The spec: every figure for the partial week alone is labelled "3 days so far".
function periodLabel(periodWeeks: readonly CostWeek[], period: PeriodId): string {
  const [onlyWeek] = periodWeeks;
  const isPartialWeekAlone = periodWeeks.length === 1 && !isFullWeek(onlyWeek);
  return isPartialWeekAlone ? `${CURRENT_WEEK_LABEL} (${formatDaysSoFar(onlyWeek.daysCovered)})` : PERIOD_LABELS[period];
}

function withEstimate(periodWeeks: readonly CostWeek[], weeks: readonly CostWeek[]): string | null {
  const cents = costPerNewCustomerWithEstimateCents(periodWeeks, weeks);
  if (cents === null) return null;
  const untracked = periodWeeks.filter((week) => week.notTracked).map((week) => week.weekNumber);
  const estimates = untracked.length > 1 ? "estimates" : "estimate";
  return `${formatDollars(cents)} including the ${formatWeeks(untracked)} ${estimates}`;
}

function trendText(weeks: readonly CostWeek[], period: PeriodId): string | null {
  if (period === "since-start") return null;
  const previous = previousPeriodWeeks(weeks, period);
  const trend = costTrend(weeksInPeriod(weeks, period), previous);
  const previousCents = weeksCostPerNewCustomerCents(previous);
  if (trend === null || previousCents === null) return null;
  return `${TREND_WORDS[trend]} ${formatDollars(previousCents)} ${PREVIOUS_PERIOD_LABELS[period]}`;
}

function thisWeekText(weeks: readonly CostWeek[]): string {
  const current = weeks.at(-1);
  if (!current) return `${CURRENT_WEEK_LABEL}: no data`;
  const partial = isFullWeek(current) ? "" : ` (${formatDaysSoFar(current.daysCovered)})`;
  return `${CURRENT_WEEK_LABEL}: ${formatCost(weeksCostPerNewCustomerCents([current]))}${partial}`;
}
