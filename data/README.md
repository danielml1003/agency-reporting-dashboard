# data/

The seed reads the source workbook from this folder: `weekly-and-daily-reports.xlsx`. Its expected SHA-256 is kept in one place, `weekly-and-daily-reports.xlsx.sha256`.

The workbook is **never committed**. The repository is public and the file holds the agency's internal notes, so git ignores it (design Decision 15).

## Getting the file

- **Locally:** copy the workbook from the assignment into this folder, then check that it is the right file:

  ```sh
  cd data && sha256sum --check weekly-and-daily-reports.xlsx.sha256
  ```

  On Windows PowerShell, this prints `True` for the right file:

  ```powershell
  (Get-FileHash data/weekly-and-daily-reports.xlsx).Hash -eq (Get-Content data/weekly-and-daily-reports.xlsx.sha256).Split(" ")[0]
  ```
- **In CI:** each job that seeds runs `.github/actions/decode-workbook`, which decodes the file from the `WORKBOOK_XLSX_B64` GitHub secret and checks it against the `.sha256` file.

Nothing writes to the workbook. The seed only reads it.
