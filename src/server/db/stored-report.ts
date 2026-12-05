import "server-only";

import { asc, eq } from "drizzle-orm";
import type { DailyRow, DataIssue, Week } from "@/domain/report-data";
import type { Database } from "./database";
import { brands, daily, dataIssues, weeks } from "./schema";

// A brand with its Brands-tab settings, its weeks and its daily rows, as the
// seed stored them. Internal: only the admin view reads all of it (Decision 9).
export type StoredBrand = {
  id: number;
  slug: string;
  name: string;
  targetCostPerNewCustomerCents: number;
  feeRate: number;
  internalNotes: string;
  // Oldest first.
  weeks: Week[];
  // Null when the workbook had no daily tab for the brand (Decision 2, issue 8).
  daily: DailyRow[] | null;
};

export type StoredReport = {
  brands: StoredBrand[];
  // In the order the seed logged them.
  issues: DataIssue[];
};

const MEASURE_COLUMNS = {
  spendCents: weeks.spendCents,
  impressions: weeks.impressions,
  linkClicks: weeks.linkClicks,
  metaPurchases: weeks.metaPurchases,
  orders: weeks.orders,
  newCustomers: weeks.newCustomers,
  revenueCents: weeks.revenueCents,
};

const WEEK_COLUMNS = {
  ...MEASURE_COLUMNS,
  year: weeks.year,
  weekNumber: weeks.weekNumber,
  startDate: weeks.startDate,
  endDate: weeks.endDate,
  daysCovered: weeks.daysCovered,
  topUpCents: weeks.topUpCents,
  balanceCents: weeks.balanceCents,
  feeCents: weeks.feeCents,
  notTracked: weeks.notTracked,
  agencyCostsCents: weeks.agencyCostsCents,
  internalComment: weeks.internalComment,
};

const DAILY_COLUMNS = {
  date: daily.date,
  campaign: daily.campaign,
  spendCents: daily.spendCents,
  impressions: daily.impressions,
  linkClicks: daily.linkClicks,
  metaPurchases: daily.metaPurchases,
  orders: daily.orders,
  newCustomers: daily.newCustomers,
  revenueCents: daily.revenueCents,
};

export async function loadStoredReport(db: Database): Promise<StoredReport> {
  const [brandRows, weekRows, dailyRows, issues] = await Promise.all([
    db.select().from(brands).orderBy(asc(brands.id)),
    db.select({ brandId: weeks.brandId, week: WEEK_COLUMNS }).from(weeks).orderBy(asc(weeks.brandId), asc(weeks.startDate)),
    db.select({ brandId: daily.brandId, day: DAILY_COLUMNS }).from(daily).orderBy(asc(daily.date), asc(daily.campaign)),
    loadDataIssues(db),
  ]);
  return {
    brands: brandRows.map((brand) => ({
      id: brand.id,
      slug: brand.slug,
      name: brand.name,
      targetCostPerNewCustomerCents: brand.targetCostPerNewCustomerCents,
      feeRate: brand.feeRate,
      internalNotes: brand.internalNotes,
      weeks: weekRows.filter((row) => row.brandId === brand.id).map((row) => row.week),
      daily: brandDaily(brand, dailyRows.filter((row) => row.brandId === brand.id).map((row) => row.day)),
    })),
    issues,
  };
}

// Null for a brand without daily data. A flag that disagrees with the stored
// rows means a broken seed: fail rather than guess.
function brandDaily(brand: { name: string; hasDailyData: boolean }, days: DailyRow[]): DailyRow[] | null {
  if (brand.hasDailyData !== days.length > 0) {
    throw new Error(`${brand.name}: has_daily_data is ${brand.hasDailyData}, but ${days.length} daily rows are stored.`);
  }
  return brand.hasDailyData ? days : null;
}

function loadDataIssues(db: Database): Promise<DataIssue[]> {
  return db
    .select({
      key: dataIssues.key,
      brandSlug: brands.slug,
      weekNumbers: dataIssues.weekNumbers,
      issue: dataIssues.issue,
      evidence: dataIssues.evidence,
      fix: dataIssues.fix,
      changesWhatBrandWasTold: dataIssues.changesWhatBrandWasTold,
      originalValues: dataIssues.originalValues,
      brandNote: dataIssues.brandNote,
    })
    .from(dataIssues)
    .leftJoin(brands, eq(dataIssues.brandId, brands.id))
    .orderBy(asc(dataIssues.id));
}
