// Decision 4's thresholds, in one place (CLAUDE.md, "No magic numbers").

// Critical: cost per new customer more than 20% over target.
export const CRITICAL_COST_RATIO = 1.2;

// Review: a campaign above 1.5 times the brand's target...
export const CAMPAIGN_REVIEW_COST_RATIO = 1.5;

// ...or returning less than $1 of revenue per $1 of spend.
export const MIN_REVENUE_PER_DOLLAR = 1;

// Opportunity: cost per new customer under 80% of target...
export const OPPORTUNITY_COST_RATIO = 0.8;

// ...with at least 14 days of budget left.
export const OPPORTUNITY_MIN_DAYS_LEFT = 14;

// Urgent: fewer than 7 days of budget left.
export const URGENT_DAYS_LEFT = 7;

// Decision 5: the weeks a pull-back suggestion points to are those that cost
// at most 5% over target...
export const NEAR_TARGET_RATIO = 1.05;

// ...and the suggested weekly spend is their highest, to the nearest $500.
export const SPEND_SUGGESTION_STEP_CENTS = 50_000;
