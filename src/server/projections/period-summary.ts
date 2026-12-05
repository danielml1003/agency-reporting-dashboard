import "server-only";

import { formatDayMonth } from "@/domain/calendar";
import { isFullWeek } from "@/domain/metrics";
import { formatDollars, formatWholeDollars } from "@/domain/money";
import { weeksInPeriod, type PeriodId } from "@/domain/periods";
import { periodTotals } from "@/domain/period-totals";
import type { Week } from "@/domain/report-data";
import { formatCount, formatDaysSoFar, joinWithAnd } from "@/domain/wording";
import type { CardFigure } from "./brand-card";
import { costFigure } from "./cost-figure";

// The brand-report spec's period summary: spend, management fee, new
// customers, revenue and cost per new customer against target.
export type PeriodSummary = {
  // "Last 4 weeks", or "This week (3 days so far)".
  periodLabel: string;
  // "Weeks of 9 Nov to 30 Nov (the week of 30 Nov: 3 days so far)"
  coverage: string;
  figures: CardFigure[];
};

type SummaryWeek = Pick<
  Week,
  | "weekNumber"
  | "startDate"
  | "daysCovered"
  | "spendCents"
  | "feeCents"
  | "newCustomers"
  | "revenueCents"
  | "metaPurchases"
  | "notTracked"
>;

export type SummaryInput = { weeks: readonly SummaryWeek[]; targetCents: number; period: PeriodId };

export function periodSummary({ weeks, targetCents, period }: SummaryInput): PeriodSummary {
  const periodWeeks = weeksInPeriod(weeks, period);
  const cost = costFigure(weeks, period);
  const totals = periodTotals(periodWeeks);
  const untracked = untrackedNote(periodWeeks);
  return {
    periodLabel: cost.periodLabel,
    coverage: coverageText(periodWeeks),
    figures: [
      {
        label: "Cost per new customer",
        value: cost.value,
        details: [`Target ${formatDollars(targetCents)}`, cost.withEstimate].filter((detail) => detail !== null),
      },
      { label: "Spend", value: formatWholeDollars(totals.spendCents), details: [] },
      { label: "Management fee", value: formatWholeDollars(totals.feeCents), details: [] },
      { label: "New customers", value: formatCount(totals.newCustomers), details: untracked },
      { label: "Revenue", value: formatWholeDollars(totals.revenueCents), details: untracked },
    ],
  };
}

function coverageText(periodWeeks: readonly SummaryWeek[]): string {
  const first = periodWeeks.at(0);
  const last = periodWeeks.at(-1);
  if (!first || !last) throw new Error("A period summary needs at least one week.");
  const lastWeek = formatDayMonth(last.startDate);
  const partial = isFullWeek(last) ? null : formatDaysSoFar(last.daysCovered);
  if (first === last) return partial ? `Week of ${lastWeek} (${partial})` : `Week of ${lastWeek}`;
  const range = `Weeks of ${formatDayMonth(first.startDate)} to ${lastWeek}`;
  return partial ? `${range} (the week of ${lastWeek}: ${partial})` : range;
}

// Decision 8: an untracked week's results are left out, and the figure says so.
function untrackedNote(periodWeeks: readonly SummaryWeek[]): string[] {
  const untracked = periodWeeks.filter((week) => week.notTracked).map((week) => formatDayMonth(week.startDate));
  if (untracked.length === 0) return [];
  const weeks = untracked.length > 1 ? "weeks" : "week";
  return [`Leaves out the ${weeks} of ${joinWithAnd(untracked)}, not tracked`];
}
