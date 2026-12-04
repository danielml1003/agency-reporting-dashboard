# Spec Delta

## Purpose

Shows each brand its own results, budget and corrections in one fixed report, built on the server from an allowlist so that no internal or other-brand data ever reaches the brand's browser.

## ADDED Requirements

### Requirement: A brand page delivers allowlisted fields only
A brand page SHALL deliver to the browser only: the brand's name and target; per week its dates, top-up, balance, spend, impressions, link clicks, CPM, CTR, Meta purchases, orders, new customers, revenue, CPA (all orders), CPA (new customers), average order value and management fee; notes on its own corrected weeks; its untracked-week estimate; and its budget banner.

#### Scenario: Inspecting what the page receives
- **WHEN** the full response for a brand page is inspected, including any data embedded for scripts
- **THEN** every data field in it is on the allowlist

#### Scenario: A new internal field does not leak
- **WHEN** a field is added to the internal data and not to the allowlist
- **THEN** it does not appear in any brand page response

### Requirement: Internal data never reaches a brand page
A brand page response SHALL NOT contain agency costs, profit, internal comments, Brands-tab notes, payment behaviour, needs-attention items or suggestions, the account manager, or any other brand's data.

#### Scenario: Peak's page source
- **WHEN** Peak's page response is inspected
- **THEN** it does not contain "Do not mention", "monthly spend goal", any agency cost or profit figure, or the name of another brand

#### Scenario: Lumera's and Nordwell's page sources
- **WHEN** Lumera's and Nordwell's page responses are inspected
- **THEN** Lumera's does not contain "Slow to pay" and Nordwell's does not contain "bigger budget"

### Requirement: One fixed report for every brand
Every brand SHALL see the same set of sections and fields, with no settings that hide or show fields.

#### Scenario: Peak sees its balance
- **WHEN** Peak opens its report
- **THEN** it sees its balance of −$4,477.00, the same as any other brand sees its own balance

### Requirement: The budget banner
The report SHALL open with a banner about the brand's balance. At or below $0 it SHALL ask for a top-up in neutral words. Under 7 days of budget left it SHALL give the run-out date and ask for a top-up. Otherwise it SHALL give the balance and days of budget left.

#### Scenario: Peak's banner
- **WHEN** Peak's balance is −$4,477.00
- **THEN** the banner reads "Your balance is −$4,477. Spend has passed your last top-up. Top up to cover it and keep campaigns running."

#### Scenario: Lumera's banner
- **WHEN** Lumera has about 3.2 days of budget left
- **THEN** the banner gives its $2,370 balance, says it runs out around Saturday 5 Dec, and asks for a top-up

#### Scenario: Nordwell's banner
- **WHEN** Nordwell has about 24 days of budget left
- **THEN** the banner gives its $23,168 balance and about 24 days left, without asking for a top-up

### Requirement: Period summary
The report SHALL offer the four periods, defaulting to Last 4 weeks, and show the brand's spend, management fee, new customers, revenue and cost per new customer against its target for the selected period.

#### Scenario: Nordwell's default summary
- **WHEN** Nordwell opens its report
- **THEN** the summary covers weeks 46 to 49, with week 49 labelled "3 days so far", and shows $31.86 per new customer against a $45 target

### Requirement: Weekly table and chart
The report SHALL show a table of every week from 37 to 49 with the allowlisted columns, including "Top-up received", and a chart of weekly cost per new customer with the brand's target drawn as a line.

#### Scenario: Peak's chart
- **WHEN** Peak opens its report
- **THEN** the chart shows its weekly cost per new customer going from about $40 in week 37 to about $64 in week 48, against a $40 target line

### Requirement: Corrected weeks are marked
A week whose figures differ from what the brand was previously sent SHALL be marked "corrected", showing the corrected values, the values the brand was sent, and one plain sentence explaining why. Fixes that do not change what the brand was sent SHALL carry no mark.

#### Scenario: Nordwell week 47
- **WHEN** Nordwell views the week of 16 Nov
- **THEN** it is marked corrected, showing spend $6,117 (report said $5,195) and 197 new customers (report said 167)
- **AND** it explains: "Sunday 22 Nov was left out of this week's report. Your balance already included it."

#### Scenario: Nordwell week 44
- **WHEN** Nordwell views the week of 26 Oct
- **THEN** it is marked corrected, showing 198 new customers (report said 189) and $15,003 revenue (report said $14,328)

#### Scenario: No mark where the brand was told the right figures
- **WHEN** Lumera views weeks 39 and 41, whose internal spend was stored as text
- **THEN** neither week is marked corrected

### Requirement: The untracked week is shown, estimated and never counted
A week marked not tracked SHALL show "not tracked" with its reason, and the chart SHALL show a dashed bar labelled as an estimate. Main figures SHALL exclude the week. When the selected period includes it, a second, labelled figure SHALL include the estimate.

#### Scenario: Lumera week 45 in the table and chart
- **WHEN** Lumera views the week of 2 Nov
- **THEN** the table shows it as not tracked because orders were not recorded after the checkout page change, with its spend and fee still shown
- **AND** the chart shows a dashed bar labelled "estimate" at about $49 per new customer

#### Scenario: Lumera since start
- **WHEN** Lumera selects Since start
- **THEN** the main figure is $53.08 per new customer, with "$52.72 including the week 45 estimate" beside it

### Requirement: Deferred sections are absent
The report SHALL NOT include a campaign breakdown, notes from the agency, a top-up history section or account manager contact in this change.

#### Scenario: Nordwell's report has no campaign breakdown
- **WHEN** Nordwell opens its report
- **THEN** no per-campaign figures are shown or delivered
