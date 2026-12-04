import type { Week } from "./report-data";

// Decision 3: cost per new customer is total spend divided by total new
// customers, never an average of weekly ratios. Null when there are none.
// In cents; round only for display.
export function costPerNewCustomerCents(totals: { spendCents: number; newCustomers: number }): number | null {
  return totals.newCustomers > 0 ? totals.spendCents / totals.newCustomers : null;
}

// Decision 3: the agency's profit on a week is its fee minus its own costs.
export function weekProfitCents(week: Pick<Week, "feeCents" | "agencyCostsCents">): number {
  return week.feeCents - week.agencyCostsCents;
}
