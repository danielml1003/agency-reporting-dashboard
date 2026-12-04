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
