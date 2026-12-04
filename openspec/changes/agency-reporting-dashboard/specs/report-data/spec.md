# Spec Delta

## Purpose

Turns the agency's hand-built workbook into one cleaned, reconciled dataset that both views read from, and keeps a log of every source error found and how it was fixed.

## ADDED Requirements

### Requirement: The workbook is a read-only source
The system SHALL load `weekly-and-daily-reports.xlsx` as its only data source and SHALL never modify that file.

#### Scenario: Loading leaves the source untouched
- **WHEN** the data load runs
- **THEN** the workbook's bytes are identical before and after the load

### Requirement: One cleaned dataset with a fixed source precedence
The system SHALL build a single dataset of brands, weeks, daily campaign rows and the balance ledger. When sources disagree, the daily tab SHALL win over the internal weekly tab. The brand weekly tabs SHALL NOT supply any figure; they are read only to record what each brand was previously sent.

#### Scenario: Daily data overrides the internal weekly row
- **WHEN** a week has daily rows and its internal weekly row disagrees with their sum
- **THEN** the cleaned week takes its measures from the daily rows

#### Scenario: Brand tab values are kept only as "previously sent" values
- **WHEN** a brand weekly tab differs from the cleaned week
- **THEN** the cleaned week keeps the cleaned values
- **AND** the brand tab's values are stored as the original values for that week's data issue

### Requirement: Duplicate weeks are resolved against daily data
When a brand's internal tab has more than one row for the same week, the system SHALL keep the row whose measures match the daily data and SHALL log the duplicate. If no row matches, the load SHALL fail with an error naming the brand and week.

#### Scenario: Nordwell week 44
- **WHEN** Nordwell's internal tab lists week 44 twice, with 198 and with 189 new customers
- **THEN** the cleaned week 44 has 198 new customers and $15,003.25 revenue
- **AND** a data issue records that the brand was sent 189 new customers and $14,328.10 revenue

### Requirement: Weeks missing days are rebuilt from daily data
When a weekly row's measures are less than the sum of that week's daily rows, the system SHALL rebuild the week from the daily rows and log the gap.

#### Scenario: Nordwell week 47 leaves out Sunday 22 Nov
- **WHEN** Nordwell's week 47 row omits the 22 Nov daily rows
- **THEN** the cleaned week 47 has spend $6,117.14, fee $917.57, 197 new customers and $15,733.23 revenue
- **AND** a data issue records that the brand was sent spend $5,195.32 and 167 new customers

### Requirement: Numbers stored as text are read as numbers
The system SHALL read currency values stored as text (for example "$4,667.65") as numbers, and SHALL log each occurrence.

#### Scenario: Lumera weeks 39 and 41
- **WHEN** Lumera's internal spend for weeks 39 and 41 is stored as "$4,667.65" and "$4,450.55"
- **THEN** the cleaned weeks have numeric spend of 4,667.65 and 4,450.55
- **AND** Lumera's total spend since start is $54,025.66

### Requirement: Text dates are read in month/day/year order
The system SHALL read dates stored as text in month/day/year order, and SHALL log that the source stores them that way.

#### Scenario: Peak's first week
- **WHEN** Peak's week 37 start date is stored as "09/07/2026"
- **THEN** the cleaned week 37 starts on Monday 7 Sep 2026

### Requirement: The balance ledger reconciles every week
For every brand and week, the cleaned data SHALL satisfy balance = previous balance + top-up − spend − fee, and the fee SHALL equal 15% of spend. If any week fails either check after all fixes, the load SHALL fail with an error naming the brand and week.

#### Scenario: Ledger holds after the week 47 fix
- **WHEN** Nordwell week 47 is rebuilt with spend $6,117.14
- **THEN** $39,780.74 − $6,117.14 − $917.57 equals the sheet's week 47 balance of $32,746.03

#### Scenario: A broken ledger stops the load
- **WHEN** a week's balance does not follow from the previous week after all fixes
- **THEN** the load fails and names the brand and week

### Requirement: Total rows are ignored
The system SHALL ignore the workbook's total rows and SHALL NOT use them for any figure.

#### Scenario: Nordwell brand-tab total
- **WHEN** Nordwell's brand tab total row shows $35.95 per new customer
- **THEN** no figure in the dataset or either view is taken from that row

### Requirement: The current week is marked partial
The system SHALL mark a week as partial when its data covers fewer than 7 days, and SHALL record how many days it covers.

#### Scenario: Week 49
- **WHEN** the data ends Wednesday 2 Dec 2026
- **THEN** week 49 (30 Nov to 6 Dec) is marked partial with 3 days of data

### Requirement: Tracking gaps are detected
The system SHALL mark a week as not tracked when it has Meta purchases but zero orders, and SHALL keep the internal comment that explains it.

#### Scenario: Lumera week 45
- **WHEN** Lumera's week 45 has 137 Meta purchases and 0 orders, new customers and revenue
- **THEN** week 45 is marked not tracked, with the reason that orders were not recorded after the checkout page change

### Requirement: Brands without daily data are recorded
The system SHALL record for each brand whether daily campaign data exists.

#### Scenario: Peak has no daily tab
- **WHEN** the workbook has no daily tab for Peak & Pine
- **THEN** Peak is recorded as having no daily data, and a data issue says so

### Requirement: Every fix is logged
Each detected source error SHALL produce one data-issue entry with: the brand, the week or weeks, the issue, the evidence, the fix, whether it changes what the brand was previously told, and the original values where they differ.

#### Scenario: The current workbook's log
- **WHEN** the current workbook is loaded
- **THEN** the log has 9 entries: Nordwell week 44 duplicate, Nordwell week 47 missing Sunday, Lumera text-typed spend, Peak text dates, averaged total rows, partial week 49, Lumera week 45 tracking gap, Peak without daily data, and the internal profit total counting week 44 twice

### Requirement: The load is repeatable
Running the load more than once SHALL produce the same dataset, with no duplicated rows.

#### Scenario: Running the load twice
- **WHEN** the load runs twice in a row against the same database
- **THEN** the row counts and values after the second run equal those after the first
