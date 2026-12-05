# Spec Delta

## Purpose

Gives the agency team a morning view that shows within a minute how each brand is doing and what needs action today, with every internal figure, note and data fix available behind it.

## ADDED Requirements

### Requirement: The needs-attention list comes first
The admin overview SHALL show the ranked needs-attention list as its first content, above the brand cards. Each item SHALL open its brand's detail on the selected period, and the data item SHALL open the data-issues page.

#### Scenario: Opening the overview on 3 Dec
- **WHEN** the admin opens the overview
- **THEN** the first content is the needs-attention list, starting with Peak's two critical items

#### Scenario: An item opens its brand
- **WHEN** the admin opens Peak's critical balance item on the Since start period
- **THEN** Peak's detail opens on Since start
- **AND** the data item opens the data-issues page

### Requirement: One card per brand
The overview SHALL show one card for each brand with: a status badge, cost per new customer for the selected period against target with its trend and this week's figure, the balance with days of budget left, spend per week with its change since start, and profit per week.

#### Scenario: Nordwell's card on the default period
- **WHEN** the overview shows the Last 4 weeks period
- **THEN** Nordwell's card shows $31.86 against a $45 target, a $23,168.28 balance with about 24 days left, and $556 profit per week

#### Scenario: Peak's card shows the debt
- **WHEN** Peak's balance is −$4,477.00
- **THEN** Peak's card shows the balance as on credit, with the debt growing by about $1,155 a day, instead of days left
- **AND** its spend per week shows $6,802, up 130% since start

### Requirement: The status badge follows the brand's highest item
A card's status badge SHALL show the highest level among that brand's needs-attention items, or "on track" when it has none.

#### Scenario: Badges on 3 Dec
- **WHEN** the list on 3 Dec is shown
- **THEN** Peak's badge is critical, Lumera's is urgent and Nordwell's is review

### Requirement: A period switch
The overview SHALL offer the four periods (This week so far, Last week, Last 4 weeks, Since start), defaulting to Last 4 weeks. Switching SHALL change the cost-per-new-customer figures, trends, charts, tables and campaign breakdown. It SHALL NOT change the needs-attention list, the balance, days of budget left, spend per week or profit per week.

#### Scenario: Switching to Since start
- **WHEN** the admin selects Since start
- **THEN** Nordwell's card shows $32.51 per new customer
- **AND** the needs-attention list and Nordwell's $556 profit per week are unchanged

### Requirement: Brand detail with internal fields
For each brand, the admin SHALL be able to open a detail view with a weekly table of every column, including agency costs, profit and the internal comment. It SHALL also show the brand's internal notes and a weekly cost-per-new-customer chart against target.

#### Scenario: Peak's detail
- **WHEN** the admin opens Peak's detail
- **THEN** the weekly table includes agency costs, profit and comments for weeks 37 to 49
- **AND** the Brands-tab note about the unanswered top-up request and scaling the account is shown

#### Scenario: Corrections and the estimate appear in the admin detail too
- **WHEN** the admin opens Nordwell's or Lumera's detail
- **THEN** Nordwell weeks 44 and 47 carry their "corrected" marks, and Lumera week 45 shows "not tracked" with its dashed estimate bar

#### Scenario: The chart is against target
- **WHEN** the admin opens Nordwell's detail on Last 4 weeks, where every week is under its $45 target
- **THEN** the chart still shows the $45 target line

### Requirement: Campaign breakdown where daily data exists
The brand detail SHALL show a campaign breakdown for brands with daily data. For a brand without daily data, it SHALL say that no daily data was provided.

#### Scenario: Nordwell's campaigns
- **WHEN** the admin opens Nordwell's campaign breakdown for Last 4 weeks
- **THEN** each campaign shows spend, new customers, cost per new customer and revenue per $1, and "Prospecting | Video" is marked for review

#### Scenario: Peak has no breakdown
- **WHEN** the admin opens Peak's detail
- **THEN** in place of the breakdown it says no daily data was provided for Peak

### Requirement: The data-issues list
The overview SHALL give access to the full data-issues log: for each entry, the brand, the weeks, the issue, the evidence, the fix, and whether it changed what the brand was previously sent.

#### Scenario: Lumera's untracked week is explained
- **WHEN** the admin reads the Lumera week 45 entry
- **THEN** it explains that counting the week as zero new customers would give $57.97 since start and wrongly put Lumera over its $55 target

#### Scenario: The broken profit total
- **WHEN** the admin reads the internal profit entry
- **THEN** it shows the sheet's $5,793.84 and the corrected $5,358.52 since start

### Requirement: The partial week is labelled
Wherever the overview shows week 49, it SHALL label it as partial with "3 days so far".

#### Scenario: This week so far
- **WHEN** the admin selects This week so far
- **THEN** every figure for that period is labelled "3 days so far"

### Requirement: The admin can see each brand's own report
Each brand card SHALL link to that brand's report exactly as the brand sees it.

#### Scenario: Previewing Peak's report
- **WHEN** the admin follows the link on Peak's card
- **THEN** Peak's brand report opens with the same fields and banner Peak sees, and no internal fields
