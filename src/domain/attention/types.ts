import type { BudgetStatus } from "../budget";
import type { CampaignResult } from "../campaigns";
import type { DailyRow, IsoDate, Week } from "../report-data";

// Decision 4: the levels, most pressing first. The list is ranked in this order.
export const ATTENTION_LEVELS = ["critical", "urgent", "review", "opportunity", "data"] as const;

export type AttentionLevel = (typeof ATTENTION_LEVELS)[number];

// One entry on the "needs attention today" list. It explains itself: the
// rule it met, the figures behind it and a suggested action, with the
// brand's internal note where that note bears on the suggestion.
export type AttentionItem = {
  ruleId: string;
  level: AttentionLevel;
  // Null for an item about all brands, such as the data-issue count.
  brandSlug: string | null;
  title: string;
  reason: string;
  suggestion: string;
  brandNote: string | null;
};

export type AttentionBrand = {
  slug: string;
  name: string;
  targetCostPerNewCustomerCents: number;
  feeRate: number;
  // The Brands-tab note: internal, admin only.
  internalNotes: string;
  // Oldest first.
  weeks: readonly Week[];
  daily: readonly DailyRow[] | null;
};

// Everything the rules read. There is no period here: the rules always use
// the last 4 weeks and the current balance (Decision 4).
export type AttentionInput = {
  dataEndDate: IsoDate;
  brands: readonly AttentionBrand[];
  dataIssueCount: number;
};

// A brand's figures over the rules' fixed window, computed once.
export type BrandSituation = {
  brand: AttentionBrand;
  recentWeeks: readonly Week[];
  costPerNewCustomerCents: number | null;
  budget: BudgetStatus;
  // Null for a brand without daily data: no campaign rule runs for it.
  campaigns: readonly CampaignResult[] | null;
};

export type RuleContext = {
  situations: readonly BrandSituation[];
  dataEndDate: IsoDate;
  // The day after the data ends (CLAUDE.md): 3 Dec.
  today: IsoDate;
  dataIssueCount: number;
};

// Decision 4 and CLAUDE.md (open/closed): one rule, one entry in the list.
export type AttentionRule = {
  id: string;
  level: AttentionLevel;
  evaluate: (context: RuleContext) => AttentionItem[];
};
