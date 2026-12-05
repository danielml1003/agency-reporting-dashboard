import "server-only";

import type { AttentionItem, AttentionLevel } from "@/domain/attention/types";
import { highestLevel } from "@/domain/attention/status";
import { BUDGET_WINDOW_DAYS, budgetStatus, type BudgetStatus } from "@/domain/budget";
import { formatWeekdayDayMonth } from "@/domain/calendar";
import { profitPerWeekCents, spendPerWeek } from "@/domain/metrics";
import { formatDollars, formatWholeDollars } from "@/domain/money";
import { RECENT_WEEKS, type PeriodId } from "@/domain/periods";
import type { IsoDate } from "@/domain/report-data";
import { formatChange, formatDaysLeft } from "@/domain/wording";
import type { StoredBrand } from "@/server/db/stored-report";
import { costFigure } from "./cost-figure";

// The admin-overview spec: a brand with no item on the list is on track.
export type BrandStatus = AttentionLevel | "on-track";

// One figure on a card: what it is, its value, and small print beneath.
export type CardFigure = { label: string; value: string; details: string[] };

// Decision 10: one card per brand on the admin overview. Internal.
export type AdminBrandCard = {
  slug: string;
  name: string;
  status: BrandStatus;
  // The brand's own report, exactly as the brand sees it.
  reportHref: string;
  // The admin detail, on the same period.
  detailHref: string;
  figures: CardFigure[];
};

export type CardContext = {
  dataEndDate: IsoDate;
  period: PeriodId;
  attention: readonly AttentionItem[];
};

export function buildBrandCard(brand: StoredBrand, context: CardContext): AdminBrandCard {
  const budget = budgetStatus({ dataEndDate: context.dataEndDate, feeRate: brand.feeRate, weeks: brand.weeks, daily: brand.daily });
  return {
    slug: brand.slug,
    name: brand.name,
    status: highestLevel(context.attention, brand.slug) ?? "on-track",
    reportHref: `/brand/${brand.slug}`,
    detailHref: `/admin/brands/${brand.slug}?period=${context.period}`,
    figures: [
      costCardFigure(brand, context.period),
      balanceFigure(budget),
      spendPerWeekFigure(brand),
      profitPerWeekFigure(brand),
    ],
  };
}

function costCardFigure(brand: StoredBrand, period: PeriodId): CardFigure {
  const cost = costFigure(brand.weeks, period);
  const target = `Target ${formatDollars(brand.targetCostPerNewCustomerCents)}`;
  return {
    label: `Cost per new customer · ${cost.periodLabel}`,
    value: cost.value,
    details: [target, cost.withEstimate, cost.trend, cost.thisWeek].filter((detail) => detail !== null),
  };
}

// Decision 3: days of budget left, or, on credit, how fast the debt grows.
function balanceFigure(budget: BudgetStatus): CardFigure {
  const value = formatDollars(budget.balanceCents);
  if (budget.isOnCredit) {
    return { label: "Balance", value, details: [`On credit: the debt grows by about ${formatWholeDollars(budget.debtGrowthCentsPerDay)} a day`] };
  }
  if (budget.daysLeft === null || budget.runOutDate === null) {
    return { label: "Balance", value, details: [`No spend in the last ${BUDGET_WINDOW_DAYS} days`] };
  }
  const runsOut = formatWeekdayDayMonth(budget.runOutDate);
  return { label: "Balance", value, details: [`About ${formatDaysLeft(budget.daysLeft)} left, runs out ${runsOut}`] };
}

function spendPerWeekFigure(brand: StoredBrand): CardFigure {
  const spend = spendPerWeek(brand.weeks);
  if (spend === null) return { label: "Spend per week", value: "No full week yet", details: [] };
  const change = spend.changeSinceStart === null ? [] : [`${formatChange(spend.changeSinceStart)} since start`];
  return { label: "Spend per week", value: formatWholeDollars(spend.spendCents), details: ["Last full week", ...change] };
}

function profitPerWeekFigure(brand: StoredBrand): CardFigure {
  const profitCents = profitPerWeekCents(brand.weeks);
  return {
    label: "Profit per week",
    value: profitCents === null ? "No full week yet" : formatWholeDollars(profitCents),
    details: [`Fee minus agency costs, average of the last ${RECENT_WEEKS} full weeks`],
  };
}
