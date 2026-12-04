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
