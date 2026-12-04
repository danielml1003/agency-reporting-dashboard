import { DAYS_PER_WEEK } from "./calendar";
import { isSameAmount } from "./money";
import { RECENT_WEEKS } from "./periods";
import type { Week } from "./report-data";

type Totals = { spendCents: number; newCustomers: number };

// Decision 3: cost per new customer is total spend divided by total new
// customers, never an average of weekly ratios. Null when there are none.
// In cents; round only for display.
export function costPerNewCustomerCents(totals: Totals): number | null {
  return totals.newCustomers > 0 ? totals.spendCents / totals.newCustomers : null;
}

// Decision 8: weeks marked not tracked are left out of both totals.
export function trackedTotals(weeks: readonly Pick<Week, "spendCents" | "newCustomers" | "notTracked">[]): Totals {
  return weeks
    .filter((week) => !week.notTracked)
    .reduce<Totals>(
      (sum, week) => ({ spendCents: sum.spendCents + week.spendCents, newCustomers: sum.newCustomers + week.newCustomers }),
      { spendCents: 0, newCustomers: 0 },
    );
}

// Cost per new customer over some weeks, leaving out untracked weeks.
export function weeksCostPerNewCustomerCents(
  weeks: readonly Pick<Week, "spendCents" | "newCustomers" | "notTracked">[],
): number | null {
  return costPerNewCustomerCents(trackedTotals(weeks));
}

// Decision 3: the agency's profit on a week is its fee minus its own costs.
export function weekProfitCents(week: Pick<Week, "feeCents" | "agencyCostsCents">): number {
  return week.feeCents - week.agencyCostsCents;
}

// A week that covers all 7 days. Decision 3: only full weeks enter profit
// and spend per week, so the partial week's booked costs never show as a loss.
export function isFullWeek(week: Pick<Week, "daysCovered">): boolean {
  return week.daysCovered === DAYS_PER_WEEK;
}

// Decision 3 (internal): the average of fee minus agency costs over the last
// 4 full weeks. Null without a full week.
export function profitPerWeekCents(weeks: readonly Pick<Week, "daysCovered" | "feeCents" | "agencyCostsCents">[]): number | null {
  const recentFullWeeks = weeks.filter(isFullWeek).slice(-RECENT_WEEKS);
  if (recentFullWeeks.length === 0) return null;
  return recentFullWeeks.reduce((sum, week) => sum + weekProfitCents(week), 0) / recentFullWeeks.length;
}

export type SpendPerWeek = {
  // The last full week's spend.
  spendCents: number;
  // Against the first week's spend, as a fraction: 1.3 is up 130%.
  changeSinceStart: number | null;
};

// Decision 3: spend per week is the last full week, compared with the first week.
export function spendPerWeek(weeks: readonly Pick<Week, "daysCovered" | "spendCents">[]): SpendPerWeek | null {
  const lastFullWeek = weeks.filter(isFullWeek).at(-1);
  const firstWeek = weeks[0];
  if (!lastFullWeek || !firstWeek) return null;
  const changeSinceStart = firstWeek.spendCents > 0 ? lastFullWeek.spendCents / firstWeek.spendCents - 1 : null;
  return { spendCents: lastFullWeek.spendCents, changeSinceStart };
}

export type Trend = "up" | "down" | "flat";

type TrendWeek = Pick<Week, "spendCents" | "newCustomers" | "notTracked">;

// Decision 3: the direction of cost per new customer against the period of
// the same length just before. Null when either period has no figure.
export function costTrend(current: readonly TrendWeek[], previous: readonly TrendWeek[]): Trend | null {
  const currentCents = weeksCostPerNewCustomerCents(current);
  const previousCents = weeksCostPerNewCustomerCents(previous);
  if (currentCents === null || previousCents === null) return null;
  if (isSameAmount(currentCents, previousCents)) return "flat";
  return currentCents > previousCents ? "up" : "down";
}
