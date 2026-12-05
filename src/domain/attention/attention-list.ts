import { balanceRule, budgetRule, costRule, opportunityRule } from "./brand-rules";
import { campaignRule, dataIssuesRule, untrackedWeekRule } from "./other-rules";
import { buildRuleContext } from "./situation";
import { ATTENTION_LEVELS, type AttentionInput, type AttentionItem, type AttentionRule } from "./types";

// Decision 4's rules, in the order the list ranks them within a level. To
// add a rule, add an entry here.
export const ATTENTION_RULES: readonly AttentionRule[] = [
  balanceRule,
  costRule,
  budgetRule,
  campaignRule,
  opportunityRule,
  untrackedWeekRule,
  dataIssuesRule,
];

// The "needs attention today" list: ranked by level, then by the order of
// the rules, then by brand name. The input has no period, so the list is the
// same whatever period a view shows (Decision 4).
export function buildAttentionList(input: AttentionInput): AttentionItem[] {
  const context = buildRuleContext(input);
  const brandNames = new Map(input.brands.map((brand) => [brand.slug, brand.name]));
  const ranked = ATTENTION_RULES.flatMap((rule, ruleIndex) =>
    rule.evaluate(context).map((item) => ({ item, ruleIndex, brandName: brandNames.get(item.brandSlug ?? "") ?? "" })),
  );
  return ranked
    .sort(
      (first, second) =>
        ATTENTION_LEVELS.indexOf(first.item.level) - ATTENTION_LEVELS.indexOf(second.item.level) ||
        first.ruleIndex - second.ruleIndex ||
        first.brandName.localeCompare(second.brandName),
    )
    .map(({ item }) => item);
}
