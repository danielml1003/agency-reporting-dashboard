import { formatDayMonth } from "../calendar";
import { isFullWeek, weeksCostPerNewCustomerCents } from "../metrics";
import type { Week } from "../report-data";

type RisingWeek = Pick<Week, "startDate" | "daysCovered" | "notTracked" | "spendCents" | "newCustomers">;

// "9 Nov" when every full week from then on cost more per new customer than
// the week before it; null when the last full week didn't rise.
export function risingSince(weeks: readonly RisingWeek[]): string | null {
  const full = weeks.filter((week) => isFullWeek(week) && !week.notTracked);
  const costs = full.map((week) => weeksCostPerNewCustomerCents([week]));
  let start = full.length - 1;
  while (start > 0 && isHigher(costs[start], costs[start - 1])) {
    start -= 1;
  }
  return start < full.length - 1 ? formatDayMonth(full[start + 1].startDate) : null;
}

function isHigher(current: number | null | undefined, previous: number | null | undefined): boolean {
  return current != null && previous != null && current > previous;
}
