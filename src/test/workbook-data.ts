// Test support: the cleaned dataset from the real workbook, for tests whose
// expected values come from the spec scenarios. Never imported by app code.
import type { BrandReportData, ReportData } from "@/domain/report-data";
import { buildReportData } from "@/ingest/build-report-data";
import type { BrandRecord } from "@/ingest/brands-tab";
import { readRawWorkbook } from "@/ingest/raw-workbook";
import { loadWorkbook, WORKBOOK_PATH } from "@/ingest/workbook";
import type { StoredReport } from "@/server/db/stored-report";

export type WorkbookData = {
  data: ReportData;
  brands: BrandRecord[];
  brandData: (slug: string) => BrandReportData;
  brandRecord: (slug: string) => BrandRecord;
  // The dataset as the seed stores it, for projection tests that skip the database.
  storedReport: StoredReport;
};

export async function loadWorkbookData(): Promise<WorkbookData> {
  const raw = readRawWorkbook(await loadWorkbook(WORKBOOK_PATH));
  const data = buildReportData(raw);
  const brandData = (slug: string) => requireFound(data.brands.find((brand) => brand.slug === slug), slug);
  return {
    data,
    brands: raw.brands,
    brandData,
    brandRecord: (slug) => requireFound(raw.brands.find((brand) => brand.slug === slug), slug),
    storedReport: toStoredReport(raw.brands, data, brandData),
  };
}

function toStoredReport(
  records: readonly BrandRecord[],
  data: ReportData,
  brandData: (slug: string) => BrandReportData,
): StoredReport {
  return {
    brands: records.map((record, index) => ({
      id: index + 1,
      slug: record.slug,
      name: record.name,
      targetCostPerNewCustomerCents: record.targetCostPerNewCustomerCents,
      feeRate: record.feeRate,
      internalNotes: record.internalNotes,
      weeks: brandData(record.slug).weeks,
      daily: brandData(record.slug).daily,
    })),
    issues: data.issues,
  };
}

function requireFound<T>(value: T | undefined, slug: string): T {
  if (value === undefined) throw new Error(`The workbook has no brand "${slug}".`);
  return value;
}
