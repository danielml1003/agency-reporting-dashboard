import { checkLedger, type LedgerBrand } from "@/domain/ledger-check";
import type { ReportData } from "@/domain/report-data";
import { cleanWorkbook } from "./cleaning/clean";
import { findBrandRecord, type RawWorkbook } from "./raw-workbook";

// The raw workbook, cleaned, with the ledger checked: what the seed stores.
export function buildReportData(raw: RawWorkbook): ReportData {
  const data = cleanWorkbook(raw);
  checkLedger(toLedgerBrands(raw, data));
  return data;
}

function toLedgerBrands(raw: RawWorkbook, data: ReportData): LedgerBrand[] {
  return data.brands.map((brand) => {
    const record = findBrandRecord(raw, brand.slug);
    return { name: record.name, feeRate: record.feeRate, weeks: brand.weeks };
  });
}
