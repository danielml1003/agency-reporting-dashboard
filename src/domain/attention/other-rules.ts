import { formatDayMonth } from "../calendar";
import { formatDollarRatio, formatDollars } from "../money";
import { CAMPAIGN_REVIEW_COST_RATIO, MIN_REVENUE_PER_DOLLAR } from "./thresholds";
import type { AttentionRule } from "./types";

const CAMPAIGN_RULE_ID = "costly-campaign";
const UNTRACKED_WEEK_RULE_ID = "untracked-week";
const DATA_ISSUES_RULE_ID = "data-issues-fixed";

// Review: a campaign above 1.5 times the brand's target, or returning less
// than $1 of revenue per $1 of spend. Brands without daily data have no
// campaigns, so the rule never runs for them.
export const campaignRule: AttentionRule = {
  id: CAMPAIGN_RULE_ID,
  level: "review",
  evaluate: (context) =>
    context.situations.flatMap(({ brand, campaigns }) =>
      (campaigns ?? [])
        .filter(
          (result) =>
            (result.costPerNewCustomerCents !== null &&
              result.costPerNewCustomerCents > brand.targetCostPerNewCustomerCents * CAMPAIGN_REVIEW_COST_RATIO) ||
            (result.revenuePerDollar !== null && result.revenuePerDollar < MIN_REVENUE_PER_DOLLAR),
        )
        .map((result) => ({
          ruleId: CAMPAIGN_RULE_ID,
          level: "review" as const,
          brandSlug: brand.slug,
          title: `${brand.name}: "${result.campaign}" campaign`,
          reason:
            `${result.costPerNewCustomerCents === null ? "No new customers" : `About ${formatDollars(result.costPerNewCustomerCents)} per new customer`} ` +
            `against a ${formatDollars(brand.targetCostPerNewCustomerCents)} target, and ` +
            `${result.revenuePerDollar === null ? "no" : formatDollarRatio(result.revenuePerDollar)} of revenue per $1 of spend, over the last 4 weeks.`,
          suggestion: "Review the campaign: cut its budget or change its creative, and move spend to the campaigns under target.",
          brandNote: null,
        })),
    ),
};

// Data: each week with Meta purchases but no orders (Decision 8).
export const untrackedWeekRule: AttentionRule = {
  id: UNTRACKED_WEEK_RULE_ID,
  level: "data",
  evaluate: (context) =>
    context.situations.flatMap(({ brand }) =>
      brand.weeks
        .filter((week) => week.notTracked)
        .map((week) => ({
          ruleId: UNTRACKED_WEEK_RULE_ID,
          level: "data" as const,
          brandSlug: brand.slug,
          title: `${brand.name}: week of ${formatDayMonth(week.startDate)} not tracked`,
          reason: `${week.metaPurchases} Meta purchases but no orders, so its results are left out of every main figure.`,
          suggestion: "Check the order tracking with the brand.",
          brandNote: null,
        })),
    ),
};

// Data: how many source errors were found and fixed (Decision 2).
export const dataIssuesRule: AttentionRule = {
  id: DATA_ISSUES_RULE_ID,
  level: "data",
  evaluate: ({ dataIssueCount }) =>
    dataIssueCount === 0
      ? []
      : [
          {
            ruleId: DATA_ISSUES_RULE_ID,
            level: "data",
            brandSlug: null,
            title: `${dataIssueCount} data issues found and fixed`,
            reason: "Each source error in the workbook was fixed and logged, with its evidence.",
            suggestion: "Review the data-issues log.",
            brandNote: null,
          },
        ],
};
