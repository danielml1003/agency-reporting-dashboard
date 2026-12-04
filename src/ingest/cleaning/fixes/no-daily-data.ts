import type { DataIssue } from "@/domain/report-data";
import { fixEachBrand, issueKey, type DataFix, type SourceBrand } from "../source-data";

const ID = "no-daily-data";

// Decision 2, issue 8: a brand with no daily tab, as Peak & Pine, gets no
// campaign breakdown, and both views say why.
export const noDailyDataFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, (brand) => ({ brand, issues: noDailyDataIssues(brand) })),
};

function noDailyDataIssues(brand: SourceBrand): DataIssue[] {
  if (brand.daily !== null) return [];
  return [
    {
      key: issueKey(ID, [brand.brand.slug]),
      brandSlug: brand.brand.slug,
      weekNumbers: [],
      issue: `${brand.brand.name} has no daily tab`,
      evidence: `The workbook has daily campaign rows for other brands but none for ${brand.brand.name}.`,
      fix: `No campaign breakdown for ${brand.brand.name}; both views say why. Its weeks can't be checked against daily data.`,
      changesWhatBrandWasTold: false,
      originalValues: null,
      brandNote: null,
    },
  ];
}
