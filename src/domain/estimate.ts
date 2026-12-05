import { costPerNewCustomerCents, trackedTotals } from "./metrics";
import type { Week } from "./report-data";

type EstimateWeek = Pick<Week, "spendCents" | "newCustomers" | "metaPurchases" | "notTracked">;

export type UntrackedWeekEstimate = {
  // Not rounded: round only for display ("about 93").
  newCustomers: number;
  costPerNewCustomerCents: number | null;
};

// Decision 8: new customers per Meta purchase over the brand's tracked weeks.
// Null when the tracked weeks have no Meta purchases.
export function newCustomersPerMetaPurchase(weeks: readonly EstimateWeek[]): number | null {
  const tracked = weeks.filter((week) => !week.notTracked);
  const metaPurchases = tracked.reduce((sum, week) => sum + week.metaPurchases, 0);
  const newCustomers = tracked.reduce((sum, week) => sum + week.newCustomers, 0);
  return metaPurchases > 0 ? newCustomers / metaPurchases : null;
}

// Decision 8: an untracked week's new customers, estimated from its Meta
// purchases at the brand's tracked ratio. A labelled estimate, never in a
// main figure.
export function estimateUntrackedWeek(
  week: EstimateWeek,
  allWeeks: readonly EstimateWeek[],
): UntrackedWeekEstimate | null {
  const ratio = newCustomersPerMetaPurchase(allWeeks);
  if (!week.notTracked || ratio === null) return null;
  const newCustomers = week.metaPurchases * ratio;
  return { newCustomers, costPerNewCustomerCents: costPerNewCustomerCents({ spendCents: week.spendCents, newCustomers }) };
}

// Decision 8: the second, labelled figure for a period that includes an
// untracked week: its spend counted, with its estimated new customers. Null
// when the period has no untracked week.
export function costPerNewCustomerWithEstimateCents(
  periodWeeks: readonly EstimateWeek[],
  allWeeks: readonly EstimateWeek[],
): number | null {
  const estimates = periodWeeks.flatMap((week) => estimateUntrackedWeek(week, allWeeks) ?? []);
  if (estimates.length === 0) return null;
  const untrackedSpendCents = periodWeeks
    .filter((week) => week.notTracked)
    .reduce((sum, week) => sum + week.spendCents, 0);
  const tracked = trackedTotals(periodWeeks);
  return costPerNewCustomerCents({
    spendCents: tracked.spendCents + untrackedSpendCents,
    newCustomers: tracked.newCustomers + estimates.reduce((sum, estimate) => sum + estimate.newCustomers, 0),
  });
}
