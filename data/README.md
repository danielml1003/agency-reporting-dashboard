# data/

The seed reads the source workbook from this folder:

| File | SHA-256 |
|---|---|
| `weekly-and-daily-reports.xlsx` | `ab6e1c2075dab3bbdcf40660cf287f94d79205a4652ce8eeb8cb6960ca6e8ffa` |

The workbook is **never committed**. The repository is public and the file holds the agency's internal notes, so git ignores it (design Decision 15).

## Getting the file

- **Locally:** copy the workbook from the assignment into this folder, then check that it is the right file:

  ```sh
  sha256sum data/weekly-and-daily-reports.xlsx
  ```

  On Windows PowerShell, use `Get-FileHash data/weekly-and-daily-reports.xlsx` instead. The hash must match the table above.
- **In CI:** each job that seeds decodes the file from the `WORKBOOK_XLSX_B64` GitHub secret and checks this hash first (task 3.3).

Nothing writes to the workbook. The seed only reads it.
