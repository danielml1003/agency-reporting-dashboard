import { formatDayMonth, formatWeekdayDayMonth } from "../calendar";
import { formatDollars, formatWholeDollars } from "../money";
import { pullBackSuggestion } from "./spend-suggestion";
import { CRITICAL_COST_RATIO, OPPORTUNITY_COST_RATIO, OPPORTUNITY_MIN_DAYS_LEFT, URGENT_DAYS_LEFT } from "./thresholds";
import { findOpenTopUpRequest } from "./top-up-request";
import { risingSince } from "./rising-since";
import type { AttentionItem, AttentionLevel, AttentionRule, BrandSituation, RuleContext } from "./types";

type BrandItem = Omit<AttentionItem, "ruleId" | "level" | "brandSlug">;

// A rule that looks at one brand at a time and gives at most one item.
function brandRule(
  id: string,
  level: AttentionLevel,
  evaluate: (situation: BrandSituation, context: RuleContext) => BrandItem | null,
): AttentionRule {
  return {
    id,
    level,
    evaluate: (context) =>
      context.situations.flatMap((situation) => {
        const item = evaluate(situation, context);
        return item ? [{ ruleId: id, level, brandSlug: situation.brand.slug, ...item }] : [];
      }),
  };
}

// Critical: the balance is at or below $0.
export const balanceRule = brandRule("balance-at-or-below-zero", "critical", ({ brand, budget }, context) => {
  if (!budget.isOnCredit) return null;
  const request = findOpenTopUpRequest(brand.weeks, context.today);
  const waiting = request
    ? ` A top-up was requested on ${formatDayMonth(request.requestedOn)}, with no answer after ${request.daysWaiting} days.`
    : "";
  return {
    title: `${brand.name}: balance ${formatDollars(budget.balanceCents)}`,
    reason:
      `The balance is at or below $0, so spend is running on credit. ` +
      `The debt grows by about ${formatWholeDollars(budget.debtGrowthCentsPerDay)} a day.${waiting}`,
    suggestion: "Follow up on the top-up with the brand today, before more spend goes on credit.",
    brandNote: brand.internalNotes,
  };
});

// Critical: cost per new customer more than 20% over target.
export const costRule = brandRule("cost-far-over-target", "critical", ({ brand, costPerNewCustomerCents }) => {
  const target = brand.targetCostPerNewCustomerCents;
  if (costPerNewCustomerCents === null || costPerNewCustomerCents <= target * CRITICAL_COST_RATIO) return null;
  const since = risingSince(brand.weeks);
  const rising = since ? ` The weekly figure has risen every full week since ${since}.` : "";
  return {
    title: `${brand.name}: cost per new customer ${formatDollars(costPerNewCustomerCents)} against a ${formatDollars(target)} target`,
    reason: `More than 20% over target over the last 4 weeks.${rising}`,
    suggestion: pullBackSuggestion(brand.weeks, target),
    brandNote: brand.internalNotes,
  };
});

// Urgent: a balance above $0 with fewer than 7 days of budget left.
export const budgetRule = brandRule("budget-runs-out-within-a-week", "urgent", ({ brand, budget }) => {
  if (budget.isOnCredit || budget.daysLeft === null || budget.runOutDate === null) return null;
  if (budget.daysLeft >= URGENT_DAYS_LEFT) return null;
  const runOut = formatWeekdayDayMonth(budget.runOutDate);
  return {
    title: `${brand.name}: budget runs out on ${runOut}`,
    reason: `About ${budget.daysLeft.toFixed(1)} days of budget left (${formatDollars(budget.balanceCents)}) at the last 7 days' spend plus fee.`,
    suggestion: `Ask the brand for a top-up before ${runOut}.`,
    brandNote: brand.internalNotes,
  };
});

// Opportunity: well under target with at least 14 days of budget left.
export const opportunityRule = brandRule("room-to-grow", "opportunity", ({ brand, budget, costPerNewCustomerCents }) => {
  const target = brand.targetCostPerNewCustomerCents;
  if (costPerNewCustomerCents === null || costPerNewCustomerCents >= target * OPPORTUNITY_COST_RATIO) return null;
  if (budget.isOnCredit || budget.daysLeft === null || budget.daysLeft < OPPORTUNITY_MIN_DAYS_LEFT) return null;
  return {
    title: `${brand.name}: room for a bigger budget`,
    reason:
      `${formatDollars(costPerNewCustomerCents)} per new customer against a ${formatDollars(target)} target (under 80%), ` +
      `with about ${Math.round(budget.daysLeft)} days of budget left.`,
    suggestion: "Ask the brand about a bigger budget.",
    brandNote: brand.internalNotes,
  };
});
