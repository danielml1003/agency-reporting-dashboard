import type { Week } from "./report-data";

// What a period adds up to (brand-report spec, "Period summary"). Spend and
// fee count every week, since both leave the balance; new customers and
// revenue leave out untracked weeks, whose results were not recorded
// (Decision 8).
export type PeriodTotals = {
  spendCents: number;
  feeCents: number;
  newCustomers: number;
  revenueCents: number;
};

type TotalsWeek = Pick<Week, "spendCents" | "feeCents" | "newCustomers" | "revenueCents" | "notTracked">;

export function periodTotals(weeks: readonly TotalsWeek[]): PeriodTotals {
  const tracked = weeks.filter((week) => !week.notTracked);
  return {
    spendCents: sumOf(weeks, (week) => week.spendCents),
    feeCents: sumOf(weeks, (week) => week.feeCents),
    newCustomers: sumOf(tracked, (week) => week.newCustomers),
    revenueCents: sumOf(tracked, (week) => week.revenueCents),
  };
}

function sumOf(weeks: readonly TotalsWeek[], pick: (week: TotalsWeek) => number): number {
  return weeks.reduce((total, week) => total + pick(week), 0);
}
