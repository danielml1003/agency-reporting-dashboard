import { formatWholeDollars } from "../money";
import { isFullWeek } from "../metrics";
import type { Week } from "../report-data";
import { formatWeeks } from "../wording";
import { NEAR_TARGET_RATIO, SPEND_SUGGESTION_STEP_CENTS } from "./thresholds";

const CENTS_PER_DOLLAR = 100;

type SuggestionWeek = Pick<Week, "weekNumber" | "daysCovered" | "notTracked" | "spendCents" | "newCustomers">;

// Decision 5: for a brand far over target, point back to the spend level of
// the full weeks that cost at most 5% over target: "Stop the spend
// increases and pull back toward about $3,500 a week: weeks 37 to 39 cost $35
// to $41 per new customer at that spend."
export function pullBackSuggestion(weeks: readonly SuggestionWeek[], targetCents: number): string {
  const nearTarget = weeks.filter(
    (week) => isFullWeek(week) && !week.notTracked && week.newCustomers > 0 && weekCostCents(week) <= targetCents * NEAR_TARGET_RATIO,
  );
  if (nearTarget.length === 0) {
    return "Stop the spend increases until cost per new customer comes back toward target.";
  }
  const spendLevelCents =
    Math.round(Math.max(...nearTarget.map((week) => week.spendCents)) / SPEND_SUGGESTION_STEP_CENTS) * SPEND_SUGGESTION_STEP_CENTS;
  const costs = nearTarget.map(weekCostCents);
  const lowDollars = Math.floor(Math.min(...costs) / CENTS_PER_DOLLAR);
  const highDollars = Math.ceil(Math.max(...costs) / CENTS_PER_DOLLAR);
  return (
    `Stop the spend increases and pull back toward about ${formatWholeDollars(spendLevelCents)} a week: ` +
    `${formatWeeks(nearTarget.map((week) => week.weekNumber))} cost $${lowDollars} to $${highDollars} per new customer at that spend.`
  );
}

function weekCostCents(week: SuggestionWeek): number {
  return week.spendCents / week.newCustomers;
}
