// Test support: the cleaned dataset from the real workbook, for tests whose
// expected values come from the spec scenarios. Never imported by app code.
import type { BrandReportData, ReportData } from "@/domain/report-data";
import { buildReportData } from "@/ingest/build-report-data";
import type { BrandRecord } from "@/ingest/brands-tab";
import { readRawWorkbook } from "@/ingest/raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "@/ingest/workbook";

export type WorkbookData = {
  data: ReportData;
  brands: BrandRecord[];
  brandData: (slug: string) => BrandReportData;
  brandRecord: (slug: string) => BrandRecord;
};

export async function loadWorkbookData(): Promise<WorkbookData> {
  const raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
  const data = buildReportData(raw);
  return {
    data,
    brands: raw.brands,
    brandData: (slug) => requireFound(data.brands.find((brand) => brand.slug === slug), slug),
    brandRecord: (slug) => requireFound(raw.brands.find((brand) => brand.slug === slug), slug),
  };
}

function requireFound<T>(value: T | undefined, slug: string): T {
  if (value === undefined) throw new Error(`The workbook has no brand "${slug}".`);
  return value;
}
