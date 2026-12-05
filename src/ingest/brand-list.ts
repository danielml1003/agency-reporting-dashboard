// The three brands the app serves (Decision 12), and how the workbook names them:
// the Brands tab uses the full name, the weekly and daily tabs a short one.
export type BrandListing = {
  slug: string;
  workbookName: string;
  tabName: string;
};

export const BRAND_LIST: readonly BrandListing[] = [
  { slug: "nordwell", workbookName: "Nordwell", tabName: "Nordwell" },
  { slug: "lumera", workbookName: "Lumera Skin", tabName: "Lumera" },
  { slug: "peak", workbookName: "Peak & Pine Coffee", tabName: "Peak" },
];

export function dailyTabName(brand: BrandListing): string {
  return `Daily - ${brand.tabName}`;
}

// The agency's own weekly tab, with its costs, profit and comments.
export function internalTabName(brand: BrandListing): string {
  return `INT - ${brand.tabName} weekly`;
}

// The weekly tab the brand was sent (Decision 1: read only for "previously sent").
export function brandTabName(brand: BrandListing): string {
  return `BRAND - ${brand.tabName} weekly`;
}
