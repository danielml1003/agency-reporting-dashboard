import "server-only";

import { isCampaignForReview } from "@/domain/attention/campaign-review";
import { formatDayMonth } from "@/domain/calendar";
import { campaignResults, type CampaignResult, type CampaignResults } from "@/domain/campaigns";
import { formatDollarRatio, formatDollars, formatWholeDollars } from "@/domain/money";
import { PERIOD_LABELS, weeksInPeriod, type PeriodId } from "@/domain/periods";
import type { DailyRow, Week } from "@/domain/report-data";
import { formatCount, joinWithAnd } from "@/domain/wording";

const NO_VALUE = "–";

export type CampaignRowView = {
  campaign: string;
  spend: string;
  newCustomers: string;
  costPerNewCustomer: string;
  revenuePerDollar: string;
  // Decision 4's review rule, applied to the period shown.
  isForReview: boolean;
};

// The admin-overview spec: each campaign's results for brands with daily
// data. Without daily data, rows is null and the notes say why.
export type CampaignBreakdownView = {
  // The breakdown follows the period switch: "Last 4 weeks".
  periodLabel: string;
  rows: CampaignRowView[] | null;
  notes: string[];
};

type BreakdownBrand = {
  name: string;
  targetCostPerNewCustomerCents: number;
  weeks: readonly Week[];
  daily: readonly DailyRow[] | null;
};

export function buildCampaignBreakdown(brand: BreakdownBrand, period: PeriodId): CampaignBreakdownView {
  const periodLabel = PERIOD_LABELS[period];
  if (brand.daily === null) {
    return { periodLabel, rows: null, notes: [`No daily data was provided for ${brand.name}, so there is no campaign breakdown.`] };
  }
  const periodWeeks = weeksInPeriod(brand.weeks, period);
  const results = campaignResults(brand.daily, periodWeeks);
  if (results === null) return { periodLabel, rows: null, notes: ["There is no daily data in this period."] };
  return {
    periodLabel,
    rows: results.campaigns.map((result) => campaignRow(result, brand.targetCostPerNewCustomerCents)),
    notes: [coverageNote(results), untrackedNote(periodWeeks, results)].filter((note) => note !== null),
  };
}

function campaignRow(result: CampaignResult, targetCents: number): CampaignRowView {
  return {
    campaign: result.campaign,
    spend: formatWholeDollars(result.spendCents),
    newCustomers: formatCount(result.newCustomers),
    costPerNewCustomer: result.costPerNewCustomerCents === null ? NO_VALUE : formatDollars(result.costPerNewCustomerCents),
    revenuePerDollar: result.revenuePerDollar === null ? NO_VALUE : formatDollarRatio(result.revenuePerDollar),
    isForReview: isCampaignForReview(result, targetCents),
  };
}

// Since start reaches back before the daily data, so say what it covers.
function coverageNote(results: CampaignResults): string | null {
  if (!results.startsBeforeDailyData) return null;
  const covers = `${formatDayMonth(results.from)} to ${formatDayMonth(results.to)}`;
  return `These figures cover ${covers}: daily data starts ${formatDayMonth(results.dailyDataStartsOn)}.`;
}

// Decision 8: untracked days count toward spend only.
function untrackedNote(periodWeeks: readonly Week[], results: CampaignResults): string | null {
  const untracked = periodWeeks
    .filter((week) => week.notTracked && week.endDate >= results.from && week.startDate <= results.to)
    .map((week) => `the week of ${formatDayMonth(week.startDate)}`);
  if (untracked.length === 0) return null;
  return (
    `Days in ${joinWithAnd(untracked)} weren't tracked: they count toward spend, ` +
    "but not toward new customers, cost per new customer or revenue per $1."
  );
}
