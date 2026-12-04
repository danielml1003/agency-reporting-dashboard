# Spec Delta

## Purpose

Defines the shared figures both views show (cost per new customer, spend plus fee, days of budget left, weekly profit, campaign results) and the periods they are computed over, so the same number means the same thing everywhere.

## ADDED Requirements

### Requirement: Cost per new customer is computed from totals
Cost per new customer SHALL equal total spend divided by total new customers over the period. Ratios SHALL never be averaged. Weeks marked not tracked SHALL be left out of both totals.

#### Scenario: Nordwell, last 4 weeks
- **WHEN** cost per new customer is computed for Nordwell over weeks 46 to 49
- **THEN** the result is $31.86

#### Scenario: Nordwell, since start
- **WHEN** cost per new customer is computed for Nordwell over weeks 37 to 49, after the week 44 and week 47 fixes
- **THEN** the result is $32.51, not the $35.95 shown on the sheet's total row

#### Scenario: Lumera, since start, without the untracked week
- **WHEN** cost per new customer is computed for Lumera over weeks 37 to 49
- **THEN** week 45 is left out of both spend and new customers, and the result is $53.08
- **AND** the result is never $57.97, which counts week 45 as zero new customers

### Requirement: Spend plus fee
Spend plus fee SHALL equal spend × 1.15: the amount that leaves the brand's balance.

#### Scenario: Nordwell week 47
- **WHEN** Nordwell's cleaned week 47 spend is $6,117.14
- **THEN** its spend plus fee is $7,034.71

### Requirement: Days of budget left
Days of budget left SHALL equal the balance divided by the average daily spend plus fee over the last 7 days of data (26 Nov to 2 Dec). For a brand without daily data, each weekly row SHALL be split evenly across the days it covers. The run-out date SHALL be the last data date plus the days left, rounded down to a whole day.

#### Scenario: Lumera
- **WHEN** Lumera's balance is $2,370.49
- **THEN** it has about 3.2 days of budget left and runs out on Saturday 5 Dec

#### Scenario: Nordwell
- **WHEN** Nordwell's balance is $23,168.28
- **THEN** it has about 24 days of budget left and runs out on Saturday 26 Dec

### Requirement: A balance at or below zero is shown as on credit
When a brand's balance is at or below $0, the system SHALL report it as on credit with the daily growth of the debt (the average daily spend plus fee) instead of days of budget left.

#### Scenario: Peak
- **WHEN** Peak's balance is −$4,477.00 and it has no daily data
- **THEN** Peak is reported as on credit, with the debt growing by about $1,155 a day

### Requirement: Profit per week uses full weeks only
Profit per week SHALL equal the average of (fee − agency costs) over the last 4 full weeks, weeks 45 to 48. A partial week SHALL never be part of a profit figure. This figure is internal.

#### Scenario: Profit per week on 3 Dec
- **WHEN** profit per week is computed on 3 Dec
- **THEN** it is $556 for Nordwell (using the fixed week 47 fee), $179 for Lumera and $639 for Peak

#### Scenario: The partial week's loss is not shown
- **WHEN** week 49 has its full weekly agency costs booked against 3 days of fee
- **THEN** no profit figure includes week 49

### Requirement: Spend per week and its change since start
Spend per week SHALL be the last full week's spend. Its change since start SHALL compare that with the first week's spend.

#### Scenario: Peak
- **WHEN** Peak spent $2,963 in week 37 and $6,802 in week 48
- **THEN** its spend per week is $6,802, up 130% since start

### Requirement: Four selectable periods
The system SHALL offer four periods: This week so far (week 49), Last week (week 48), Last 4 weeks (weeks 46 to 49) and Since start (weeks 37 to 49). The default SHALL be Last 4 weeks. A period that includes week 49 SHALL label it as partial with its number of days.

#### Scenario: Default period
- **WHEN** a view opens without a period chosen
- **THEN** its figures cover weeks 46 to 49, and week 49 is labelled "3 days so far"

#### Scenario: Last week for Lumera
- **WHEN** the period is Last week
- **THEN** Lumera's cost per new customer is $56.05

### Requirement: Trend against the previous period
For every period except Since start, the system SHALL give the direction of cost per new customer (up or down) compared with the period of the same length just before it.

#### Scenario: Peak is rising
- **WHEN** Peak's cost per new customer over weeks 46 to 49 is $61.35
- **THEN** its trend is up compared with weeks 42 to 45

### Requirement: Estimate for an untracked week
For a week marked not tracked, the system SHALL estimate new customers as its Meta purchases multiplied by the brand's ratio of new customers to Meta purchases in its tracked weeks. The estimate SHALL be labelled as an estimate and SHALL never enter a main figure.

#### Scenario: Lumera week 45
- **WHEN** Lumera's tracked weeks give 0.677 new customers per Meta purchase and week 45 has 137 Meta purchases
- **THEN** week 45 is estimated at about 93 new customers, or about $49 per new customer

#### Scenario: Second figure for a period that includes the estimate
- **WHEN** a period includes Lumera week 45
- **THEN** the main figure excludes the week ($53.08 since start) and a second, labelled figure includes the estimate ($52.72 since start)

### Requirement: An untracked week still counts as money spent
Spend, fee and balance SHALL include a week marked not tracked.

#### Scenario: Lumera week 45 spend
- **WHEN** totals of spend or spend plus fee are computed over a period that includes Lumera week 45
- **THEN** week 45's spend and fee are included

### Requirement: Campaign results from daily data
For brands with daily data, the system SHALL compute each campaign's spend, new customers, cost per new customer and revenue per $1 of spend over the selected period, limited to the days that have daily data (26 Oct onward). Days in a week marked not tracked SHALL be left out of cost per new customer and revenue per $1.

#### Scenario: Nordwell video campaign, last 4 weeks
- **WHEN** Nordwell's "Prospecting | Video" campaign is computed over weeks 46 to 49
- **THEN** it costs about $86 per new customer and returns about $0.69 of revenue per $1 of spend

#### Scenario: Lumera campaigns leave out the untracked week
- **WHEN** Lumera's "Prospecting | Broad" campaign is computed over all daily data (26 Oct to 2 Dec)
- **THEN** the days of week 45 are left out, and it costs about $56.66 per new customer, not $69.67

#### Scenario: Since start for campaigns
- **WHEN** the period is Since start
- **THEN** campaign results cover 26 Oct to 2 Dec, and the view says daily data starts on 26 Oct
