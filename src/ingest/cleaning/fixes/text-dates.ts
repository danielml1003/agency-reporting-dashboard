import { formatFullDate } from "@/domain/calendar";
import type { DataIssue } from "@/domain/report-data";
import { fixEachBrand, issueKey, type DataFix, type SourceBrand } from "../source-data";
import { DATE_FIELDS, findTextCells } from "./text-cells";

const ID = "text-dates";

// Decision 2, issue 4: dates typed as month/day/year text, such as Peak's
// "09/07/2026". The reader reads them explicitly in that order; this fix logs
// where it did.
export const textDatesFix: DataFix = {
  id: ID,
  detect: (dataset) => fixEachBrand(dataset, (brand) => ({ brand, issues: textDatesIssues(brand) })),
};

function textDatesIssues(brand: SourceBrand): DataIssue[] {
  const found = findTextCells(brand, (field) => DATE_FIELDS.includes(field));
  if (found.length === 0) return [];
  const [first] = found;
  const example = first.cells[0];
  return [
    {
      key: issueKey(ID, [brand.brand.slug]),
      brandSlug: brand.brand.slug,
      weekNumbers: found.map(({ week }) => week.weekNumber),
      issue: `${brand.brand.name}'s dates are text in month/day/year order`,
      evidence:
        `${found.length} weeks store their dates as text, such as "${example.text}" for week ${first.week.weekNumber} ` +
        `(${formatFullDate(first.week.startDate)}). A day/month reader would read the wrong date without raising an error.`,
      fix: "Read the dates explicitly as month/day/year.",
      changesWhatBrandWasTold: false,
      originalValues: null,
      brandNote: null,
    },
  ];
}
