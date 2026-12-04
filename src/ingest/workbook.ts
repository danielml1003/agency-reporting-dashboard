import ExcelJS from "exceljs";

// CLAUDE.md: the workbook is read-only. Nothing here writes to it.
export const WORKBOOK_PATH = "data/weekly-and-daily-reports.xlsx";

export type Workbook = ExcelJS.Workbook;
export type Worksheet = ExcelJS.Worksheet;

export async function loadWorkbook(path: string): Promise<Workbook> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.readFile(path);
  } catch (error) {
    throw new Error(`Could not read the workbook at ${path} (see data/README.md).`, { cause: error });
  }
  return workbook;
}

export function requireWorksheet(workbook: Workbook, name: string): Worksheet {
  const worksheet = workbook.getWorksheet(name);
  if (!worksheet) {
    throw new Error(`The workbook has no "${name}" tab.`);
  }
  return worksheet;
}
