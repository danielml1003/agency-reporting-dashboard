import type { CampaignResult } from "../campaigns";
import { CAMPAIGN_REVIEW_COST_RATIO, MIN_REVENUE_PER_DOLLAR } from "./thresholds";

type ReviewedResult = Pick<CampaignResult, "costPerNewCustomerCents" | "revenuePerDollar">;

// Decision 4, review: a campaign above 1.5 times the brand's target, or
// returning less than $1 of revenue per $1 of spend. The attention list and
// the campaign breakdown both ask this.
export function isCampaignForReview(result: ReviewedResult, targetCostPerNewCustomerCents: number): boolean {
  const cost = result.costPerNewCustomerCents;
  const isCostly = cost !== null && cost > targetCostPerNewCustomerCents * CAMPAIGN_REVIEW_COST_RATIO;
  const isLosingMoney = result.revenuePerDollar !== null && result.revenuePerDollar < MIN_REVENUE_PER_DOLLAR;
  return isCostly || isLosingMoney;
}
