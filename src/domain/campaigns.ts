import { costPerNewCustomerCents } from "./metrics";
import type { DailyRow, IsoDate, Week } from "./report-data";

export type CampaignResult = {
  campaign: string;
  // Every day in the period, untracked days included: the money was spent.
  spendCents: number;
  // From tracked days only.
  newCustomers: number;
  costPerNewCustomerCents: number | null;
  // Revenue per $1 of spend, from tracked days only.
  revenuePerDollar: number | null;
};

export type CampaignResults = {
  // The days the results cover: the period, limited to the days with daily data.
  from: IsoDate;
  to: IsoDate;
  dailyDataStartsOn: IsoDate;
  // True when the period starts before the daily data, as Since start does.
  startsBeforeDailyData: boolean;
  campaigns: CampaignResult[];
};

type PeriodWeek = Pick<Week, "startDate" | "endDate" | "notTracked">;

// The performance-metrics spec: each campaign's results over the period,
// from daily data. Days in a week marked not tracked are left out of cost per
// new customer and revenue per $1. Null without daily data in the period.
export function campaignResults(daily: readonly DailyRow[], periodWeeks: readonly PeriodWeek[]): CampaignResults | null {
  const first = periodWeeks[0];
  const last = periodWeeks.at(-1);
  if (!first || !last || daily.length === 0) return null;
  const days = daily.filter((day) => day.date >= first.startDate && day.date <= last.endDate);
  if (days.length === 0) return null;
  const dates = days.map((day) => day.date).sort();
  const dailyDataStartsOn = daily.map((day) => day.date).sort()[0];
  const untrackedWeeks = periodWeeks.filter((week) => week.notTracked);
  const isTracked = (day: DailyRow) => !untrackedWeeks.some((week) => day.date >= week.startDate && day.date <= week.endDate);
  return {
    from: dates[0],
    to: dates[dates.length - 1],
    dailyDataStartsOn,
    startsBeforeDailyData: first.startDate < dailyDataStartsOn,
    campaigns: [...Map.groupBy(days, (day) => day.campaign)]
      .map(([campaign, rows]) => summarizeCampaign(campaign, rows, isTracked))
      .sort((first, second) => first.campaign.localeCompare(second.campaign)),
  };
}

function summarizeCampaign(
  campaign: string,
  rows: readonly DailyRow[],
  isTracked: (day: DailyRow) => boolean,
): CampaignResult {
  const tracked = rows.filter(isTracked);
  const sum = (items: readonly DailyRow[], field: "spendCents" | "newCustomers" | "revenueCents") =>
    items.reduce((total, row) => total + row[field], 0);
  const trackedSpendCents = sum(tracked, "spendCents");
  return {
    campaign,
    spendCents: sum(rows, "spendCents"),
    newCustomers: sum(tracked, "newCustomers"),
    costPerNewCustomerCents: costPerNewCustomerCents({ spendCents: trackedSpendCents, newCustomers: sum(tracked, "newCustomers") }),
    revenuePerDollar: trackedSpendCents > 0 ? sum(tracked, "revenueCents") / trackedSpendCents : null,
  };
}
