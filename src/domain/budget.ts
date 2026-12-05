import { addDays } from "./calendar";
import type { DailyRow, IsoDate, Week } from "./report-data";

// Decision 3: days of budget left use the average over the last 7 days of data.
export const BUDGET_WINDOW_DAYS = 7;

// Decision 3: spend plus fee is what leaves the brand's balance.
export function spendPlusFeeCents(week: Pick<Week, "spendCents" | "feeCents">): number {
  return week.spendCents + week.feeCents;
}

export type BudgetInput = {
  // The last day with data; the window ends on it.
  dataEndDate: IsoDate;
  feeRate: number;
  weeks: readonly Pick<Week, "startDate" | "daysCovered" | "spendCents" | "balanceCents">[];
  // Null for a brand without daily data: its weekly rows are split evenly by day.
  daily: readonly Pick<DailyRow, "date" | "spendCents">[] | null;
};

export type BudgetStatus =
  | { isOnCredit: false; balanceCents: number; daysLeft: number | null; runOutDate: IsoDate | null }
  | { isOnCredit: true; balanceCents: number; debtGrowthCentsPerDay: number };

// Decision 3: the balance divided by the average daily spend plus fee, or,
// at or below zero, "on credit" with the daily growth of the debt.
export function budgetStatus(input: BudgetInput): BudgetStatus {
  const balanceCents = latestBalanceCents(input.weeks);
  const dailySpendPlusFeeCents = averageDailySpendPlusFeeCents(input);
  if (balanceCents <= 0) {
    return { isOnCredit: true, balanceCents, debtGrowthCentsPerDay: dailySpendPlusFeeCents };
  }
  if (dailySpendPlusFeeCents <= 0) {
    return { isOnCredit: false, balanceCents, daysLeft: null, runOutDate: null };
  }
  const daysLeft = balanceCents / dailySpendPlusFeeCents;
  return { isOnCredit: false, balanceCents, daysLeft, runOutDate: addDays(input.dataEndDate, Math.floor(daysLeft)) };
}

// The average daily spend plus fee over the last 7 days of data.
export function averageDailySpendPlusFeeCents(input: BudgetInput): number {
  const windowDates = new Set(
    Array.from({ length: BUDGET_WINDOW_DAYS }, (_, index) => addDays(input.dataEndDate, index - BUDGET_WINDOW_DAYS + 1)),
  );
  const spendCents = spendByDay(input)
    .filter(({ date }) => windowDates.has(date))
    .reduce((sum, day) => sum + day.spendCents, 0);
  return (spendCents * (1 + input.feeRate)) / BUDGET_WINDOW_DAYS;
}

function spendByDay(input: BudgetInput): Pick<DailyRow, "date" | "spendCents">[] {
  if (input.daily) return [...input.daily];
  return input.weeks.flatMap((week) =>
    Array.from({ length: week.daysCovered }, (_, index) => ({
      date: addDays(week.startDate, index),
      spendCents: week.spendCents / week.daysCovered,
    })),
  );
}

function latestBalanceCents(weeks: BudgetInput["weeks"]): number {
  const latest = weeks.at(-1);
  if (!latest) throw new Error("A brand with no weeks has no balance.");
  return latest.balanceCents;
}
