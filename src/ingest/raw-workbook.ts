import { BRAND_LIST, brandTabName, dailyTabName, internalTabName, type BrandListing } from "./brand-list";
import { BRANDS_TAB, readBrandsTab, type BrandRecord } from "./brands-tab";
import { readTab, type RawRow } from "./tab-reader";
import { requireWorksheet, type Workbook } from "./workbook";

// Header text of the weekly tabs. The brand tabs have these columns; the
// internal tabs add the agency's costs, profit and comment.
const WEEKLY_HEADERS = {
  year: "Year",
  week: "Week #",
  startDate: "Start Date",
  endDate: "End Date",
  topUp: "Top-up received",
  balance: "Brand Balance",
  spend: "Total Spend",
  impressions: "Impressions",
  linkClicks: "Link Clicks",
  cpm: "CPM",
  ctr: "CTR",
  metaPurchases: "Meta Purchases",
  orders: "Orders",
  newCustomers: "New Customers",
  revenue: "Revenue",
  cpaAllOrders: "CPA (all orders)",
  cpaNewCustomers: "CPA (new customers)",
  aov: "AOV",
  managementFee: "Management fee",
} as const;

const INTERNAL_HEADERS = {
  ...WEEKLY_HEADERS,
  agencyCosts: "Our costs",
  profit: "Our profit",
  internalComment: "Internal comment",
} as const;

const DAILY_HEADERS = {
  date: "Date",
  campaign: "Campaign",
  spend: "Spend",
  impressions: "Impressions",
  linkClicks: "Link Clicks",
  metaPurchases: "Meta Purchases",
  orders: "Orders",
  newCustomers: "New Customers",
  revenue: "Revenue",
} as const;

export type RawBrandWeeklyRow = RawRow<keyof typeof WEEKLY_HEADERS>;
export type RawInternalWeeklyRow = RawRow<keyof typeof INTERNAL_HEADERS>;
export type RawDailyRow = RawRow<keyof typeof DAILY_HEADERS>;

export type RawBrandTabs = {
  slug: string;
  internalWeekly: RawInternalWeeklyRow[];
  brandWeekly: RawBrandWeeklyRow[];
  // Null when the workbook has no daily tab for the brand (Decision 2, issue 8).
  daily: RawDailyRow[] | null;
};

export type RawWorkbook = {
  brands: BrandRecord[];
  tabs: RawBrandTabs[];
};

// Reads all nine tabs as they are: the Brands tab (2.2's reader), then each
// brand's internal and brand weekly tabs and, where it exists, its daily tab.
// Total rows are kept; the cleaning step detects and ignores them.
export function readRawWorkbook(workbook: Workbook): RawWorkbook {
  requireOnlyKnownTabs(workbook);
  return {
    brands: readBrandsTab(workbook),
    tabs: BRAND_LIST.map((brand) => readBrandTabs(workbook, brand)),
  };
}

export function findBrandRecord(raw: RawWorkbook, slug: string): BrandRecord {
  const brand = raw.brands.find((candidate) => candidate.slug === slug);
  if (!brand) throw new Error(`The Brands tab has no record for "${slug}".`);
  return brand;
}

function readBrandTabs(workbook: Workbook, brand: BrandListing): RawBrandTabs {
  const dailyTab = workbook.getWorksheet(dailyTabName(brand));
  return {
    slug: brand.slug,
    internalWeekly: readTab(requireWorksheet(workbook, internalTabName(brand)), INTERNAL_HEADERS),
    brandWeekly: readTab(requireWorksheet(workbook, brandTabName(brand)), WEEKLY_HEADERS),
    daily: dailyTab ? readTab(dailyTab, DAILY_HEADERS) : null,
  };
}

// A tab this load doesn't know could hold data it would silently drop.
function requireOnlyKnownTabs(workbook: Workbook): void {
  const knownTabs = new Set([
    BRANDS_TAB,
    ...BRAND_LIST.flatMap((brand) => [internalTabName(brand), brandTabName(brand), dailyTabName(brand)]),
  ]);
  const unknownTabs = workbook.worksheets.map((worksheet) => worksheet.name).filter((name) => !knownTabs.has(name));
  if (unknownTabs.length > 0) {
    throw new Error(`The workbook has tabs this load doesn't read: ${unknownTabs.join(", ")}.`);
  }
}
