# Spec Delta

## Purpose

Decides which brands and campaigns go on the agency's "needs attention today" list, at which level and in which order, using fixed rules that can be explained in one sentence each.

## ADDED Requirements

### Requirement: Rules use a fixed window
Every attention rule SHALL be evaluated over the Last 4 weeks period (weeks 46 to 49) and the current balance, whatever period a view has selected.

#### Scenario: Switching the period does not change the list
- **WHEN** the admin switches the period from Last 4 weeks to Last week
- **THEN** the needs-attention list is unchanged, even though Lumera's last-week cost per new customer ($56.05) is over its target

### Requirement: Critical when the balance is at or below zero
A brand SHALL get a critical item when its balance is at or below $0.

#### Scenario: Peak on credit
- **WHEN** Peak's balance is −$4,477.00
- **THEN** Peak gets a critical item showing the balance, the debt growth of about $1,155 a day, and that a top-up was requested on 12 Nov with no answer after 21 days

### Requirement: Critical when cost per new customer is far over target
A brand SHALL get a critical item when its cost per new customer is more than 20% over its target.

#### Scenario: Peak over target
- **WHEN** Peak's cost per new customer is $61.35 against a $40 target
- **THEN** Peak gets a critical item showing both figures and that the weekly figure has risen every full week since 9 Nov

#### Scenario: Lumera close to target gets no cost item
- **WHEN** Lumera's cost per new customer is $52.86 against a $55 target
- **THEN** Lumera gets no cost item

### Requirement: Urgent when the budget runs out within a week
A brand with a balance above $0 SHALL get an urgent item when it has fewer than 7 days of budget left.

#### Scenario: Lumera runs out on Saturday
- **WHEN** Lumera has about 3.2 days of budget left
- **THEN** Lumera gets an urgent item saying its budget runs out on Saturday 5 Dec

#### Scenario: A brand on credit is not also urgent
- **WHEN** a brand's balance is at or below $0
- **THEN** it gets the critical balance item and no urgent item

### Requirement: Review for a costly campaign
A campaign SHALL get a review item when its cost per new customer is above 1.5 times the brand's target, or when it returns less than $1 of revenue per $1 of spend.

#### Scenario: Nordwell video campaign
- **WHEN** Nordwell's "Prospecting | Video" costs about $86 per new customer against a $45 target and returns about $0.69 per $1
- **THEN** that campaign gets a review item showing both figures

#### Scenario: No review items without daily data
- **WHEN** a brand has no daily data
- **THEN** no campaign rule is evaluated for it

### Requirement: Opportunity when a brand is well under target with budget left
A brand SHALL get an opportunity item when its cost per new customer is under 80% of its target and it has at least 14 days of budget left.

#### Scenario: Nordwell can grow
- **WHEN** Nordwell's cost per new customer is $31.86 against a $45 target and it has about 24 days of budget left
- **THEN** Nordwell gets an opportunity item suggesting the team ask the brand about a bigger budget

### Requirement: Data items
The list SHALL include a data item for each week marked not tracked, and one data item giving the number of logged data issues.

#### Scenario: Data items on 3 Dec
- **WHEN** the list is built on 3 Dec
- **THEN** it includes a data item for Lumera's week of 2 Nov (not tracked) and a data item saying 9 data issues were found and fixed

### Requirement: Each item explains itself and suggests an action
Each item SHALL state the rule it met, the figures behind it, and a suggested action. Where a brand's internal note bears on the suggestion, the item SHALL show the note beside it. When items of one brand that bear the same note sit next to each other in the list, the note SHALL show once, beside the last of them.

#### Scenario: Peak's suggestion conflicts with the management note
- **WHEN** the Peak cost item is shown
- **THEN** it suggests stopping the spend increases and pulling back toward about $3,500 a week, because weeks 37 to 39 cost $35 to $41 per new customer at that spend
- **AND** it shows the management note asking to scale the account beside the suggestion
- **AND** Peak's balance item, just above it, does not repeat the note

#### Scenario: A note shared by items that sit together shows once
- **WHEN** two items of the same brand sit next to each other and both bear its note
- **THEN** the note shows once, beside the later item
- **AND** an item of that brand elsewhere in the list still shows it

### Requirement: Ranked by level
The list SHALL be ordered critical, urgent, review, opportunity, data. Within a level, items SHALL follow the order of the rules above, then brand name.

#### Scenario: The list on 3 Dec
- **WHEN** the list is built from the data through 2 Dec
- **THEN** it is, in order: Peak balance (critical), Peak cost per new customer (critical), Lumera budget (urgent), Nordwell "Prospecting | Video" (review), Nordwell bigger budget (opportunity), Lumera week of 2 Nov not tracked (data), 9 data issues fixed (data)
