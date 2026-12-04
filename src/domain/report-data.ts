// The cleaned dataset both views read (Decision 1). Money is in whole cents;
// dates are "YYYY-MM-DD" strings, so no time zone can move a day.

export type IsoDate = string;

// The seven measures a week and a day share: the ones Decision 2 compares
// "on all 7 measures".
export type Measures = {
  spendCents: number;
  impressions: number;
  linkClicks: number;
  metaPurchases: number;
  orders: number;
  newCustomers: number;
  revenueCents: number;
};

export const MEASURE_FIELDS = [
  "spendCents",
  "impressions",
  "linkClicks",
  "metaPurchases",
  "orders",
  "newCustomers",
  "revenueCents",
] as const satisfies readonly (keyof Measures)[];

export type Week = Measures & {
  year: number;
  weekNumber: number;
  startDate: IsoDate;
  endDate: IsoDate;
  // Days with data; fewer than 7 marks the week partial (Decision 2, issue 6).
  daysCovered: number;
  topUpCents: number;
  balanceCents: number;
  feeCents: number;
  // Decision 8: purchases recorded but no orders; never in a main figure.
  notTracked: boolean;
  // Internal only: never sent to a brand page (Decision 9).
  agencyCostsCents: number;
  internalComment: string | null;
};

export type DailyRow = Measures & {
  date: IsoDate;
  campaign: string;
};

// A week's figure that a brand may have been sent with another value.
export type ReportedField = keyof Measures | "feeCents";

export type OriginalValues = { readonly [Field in ReportedField]?: number };

// One entry in the data-issues log (Decision 2).
export type DataIssue = {
  // Stable across loads, so the seed can upsert the entry.
  key: string;
  // Null when the issue concerns every brand, such as the total rows.
  brandSlug: string | null;
  weekNumbers: number[];
  issue: string;
  evidence: string;
  fix: string;
  changesWhatBrandWasTold: boolean;
  // Decision 7: what the brand was sent, where it differs from the cleaned week.
  originalValues: OriginalValues | null;
  // Decision 7: the one plain sentence the brand sees beside its own week.
  brandNote: string | null;
};

export type BrandReportData = {
  slug: string;
  weeks: Week[];
  // Null when the workbook has no daily tab for the brand (Decision 2, issue 8).
  daily: DailyRow[] | null;
};

export type ReportData = {
  // The last day with data. The app's "today" is the day after (CLAUDE.md).
  dataEndDate: IsoDate;
  brands: BrandReportData[];
  issues: DataIssue[];
};
