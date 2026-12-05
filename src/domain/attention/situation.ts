import { addDays } from "../calendar";
import { budgetStatus } from "../budget";
import { campaignResults } from "../campaigns";
import { weeksCostPerNewCustomerCents } from "../metrics";
import { weeksInPeriod } from "../periods";
import type { AttentionBrand, AttentionInput, BrandSituation, RuleContext } from "./types";

// Decision 4: every rule reads the Last 4 weeks window and the current
// balance, whatever period a view shows.
const RULES_PERIOD = "last-4-weeks";

export function buildRuleContext(input: AttentionInput): RuleContext {
  return {
    situations: input.brands.map((brand) => brandSituation(brand, input.dataEndDate)),
    dataEndDate: input.dataEndDate,
    today: addDays(input.dataEndDate, 1),
    dataIssueCount: input.dataIssueCount,
  };
}

function brandSituation(brand: AttentionBrand, dataEndDate: string): BrandSituation {
  const recentWeeks = weeksInPeriod(brand.weeks, RULES_PERIOD);
  return {
    brand,
    recentWeeks,
    costPerNewCustomerCents: weeksCostPerNewCustomerCents(recentWeeks),
    budget: budgetStatus({ dataEndDate, feeRate: brand.feeRate, weeks: brand.weeks, daily: brand.daily }),
    campaigns: brand.daily ? (campaignResults(brand.daily, recentWeeks)?.campaigns ?? []) : null,
  };
}
