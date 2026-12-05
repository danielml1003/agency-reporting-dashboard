import "server-only";

import { URGENT_DAYS_LEFT } from "@/domain/attention/thresholds";
import { BUDGET_WINDOW_DAYS, type BudgetStatus } from "@/domain/budget";
import { formatWeekdayDayMonth } from "@/domain/calendar";
import { formatWholeDollars } from "@/domain/money";
import { formatDaysLeft } from "@/domain/wording";

// The brand-report spec's three states: at or below $0, under 7 days of
// budget left, and otherwise.
export type BannerState = "on-credit" | "runs-out-soon" | "enough-budget";

// The banner that opens a brand's report (Decision 6): neutral words, and the
// balance always shown.
export type BudgetBanner = { state: BannerState; text: string };

export function budgetBanner(budget: BudgetStatus): BudgetBanner {
  const balance = `Your balance is ${formatWholeDollars(budget.balanceCents)}`;
  if (budget.isOnCredit) {
    return {
      state: "on-credit",
      text: `${balance}. Spend has passed your last top-up. Top up to cover it and keep campaigns running.`,
    };
  }
  if (budget.daysLeft === null || budget.runOutDate === null) {
    return { state: "enough-budget", text: `${balance}. There was no spend in the last ${BUDGET_WINDOW_DAYS} days.` };
  }
  const daysLeft = `${balance}: about ${formatDaysLeft(budget.daysLeft)} of budget left at your recent spend.`;
  if (budget.daysLeft >= URGENT_DAYS_LEFT) return { state: "enough-budget", text: daysLeft };
  const runOut = formatWeekdayDayMonth(budget.runOutDate);
  return {
    state: "runs-out-soon",
    text: `${daysLeft} It runs out around ${runOut}. Top up before then to keep campaigns running.`,
  };
}
