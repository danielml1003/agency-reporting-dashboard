# Proposal

## Why

A performance marketing agency runs Meta ads for three prepaid brands (Nordwell, Lumera Skin, Peak & Pine Coffee) and reports from hand-built Excel sheets. Those sheets contain errors that have already reached brands: a duplicated week, a week missing a day, totals computed as averages. Nothing tells the team in the morning which brand needs action. A small web app over one cleaned dataset replaces the spreadsheets with two views: an admin view that shows within a minute what needs attention today, and a brand view that shows each brand only its own data and only what a client should see.

The data runs through Wednesday 2 December 2026, and "today" is Thursday 3 December 2026.

## What Changes

- Load `weekly-and-daily-reports.xlsx` once into a single cleaned dataset. Every source error found gets an explicit fix, and each fix is logged:
  - Nordwell week 44 appears twice with different results.
  - Nordwell week 47's row leaves out Sunday 22 Nov.
  - Lumera spend for weeks 39 and 41 is stored as text in the internal tab.
  - Peak's dates are stored as US-format text.
  - The total rows average the weekly CPAs instead of dividing totals.
  - Week 49 is a partial week.
  - Lumera week 45 has a tracking gap.
  - Peak has no daily data.
- Treat the brand tabs as output, not input. The brand view is a filtered version of the same cleaned data, so a brand can never see stale numbers again.
- Compute every metric from raw totals (for example, spend ÷ new customers), never from the sheet's total rows.
- Admin overview:
  - A ranked "needs attention today" list with five levels: critical, urgent, review, opportunity and data.
  - One card per brand.
  - A period switch.
  - A list of data issues and the fixes applied.
  - A campaign breakdown wherever daily data exists.
- Brand view: one fixed set of fields that is the same for every brand. It contains:
  - A budget banner.
  - A weekly table.
  - A cost-per-new-customer chart against the brand's own target.
  - "Corrected" marks on weeks whose numbers changed from what the brand was sent.
  - The Lumera week 45 tracking gap, shown with a labelled estimate.
- A restyle of both views and the sign-in page, in a visual direction chosen with the user and recorded in `DESIGN.md` (design Decision 17). It changes how the screens look, not what they show.
- Internal data never reaches a brand page. This covers agency costs, profit, internal comments, Brands-tab notes, admin recommendations and other brands' data. The filtering happens on the server.
- Sign-in with four accounts: one admin, and one per brand. A brand account can open only its own brand's page.
- The cleaned data and the accounts are stored in a hosted Postgres database. A seed script fills it from the workbook.
- Deploys go through a pipeline. Tests must pass before anything reaches the live link: data checks, metric and alert values, brand isolation, and end-to-end tests.
- Changes reach production through a staging environment: feature branch, then `staging`, then `main`. `main` only takes merges from `staging`.

### Deferred (not in this change)

- Per-brand visibility settings, with the money fields locked visible.
- Brand-view extras: campaign breakdown, notes from the agency, a top-up history section, and account manager contact.
- Writing data from the app: workbook uploads, settings and notes.
- Public API routes for other clients.
- Live data ingestion (Meta API, store orders), alerts by email or Slack, and a top-up request workflow.

## Capabilities

### New Capabilities

- `report-data`: Loads the source workbook into one cleaned dataset. Defines which source wins when they disagree (daily, then internal weekly, then brand weekly), checks the balance week by week, and keeps the log of data issues.
- `performance-metrics`: Shared metric definitions: cost per new customer, days of budget left, spend plus fee, and weekly profit. Also the period windows, and how partial weeks and tracking gaps are handled.
- `attention-alerts`: Rules that put a brand or a campaign on the needs-attention list, and how the list is ranked.
- `admin-overview`: The agency team's morning view: attention list, brand cards, period switch, campaign breakdown, and the data-issues list.
- `brand-report`: The brand-facing view: which fields are allowed (a server-side allowlist), the budget banner, "corrected" week marks, and how the tracking gap is shown.
- `access-control`: Sign-in, sessions, and the access rule: the admin account sees everything, and a brand account sees only its own brand.

### Modified Capabilities

None. The project has no existing specs.

## Impact

- **New web app:** Next.js (TypeScript) on Vercel, Postgres on Neon (through the Vercel Marketplace), Drizzle, Tailwind, shadcn/ui and Recharts. No existing code is affected.
- **New infrastructure:** a GitHub repository with protected `main` and `staging` branches, a GitHub Actions pipeline (Vitest, Playwright, a throwaway Postgres container), a Neon project with a persistent staging branch and a branch per preview, and a Vercel project with a fixed staging link. Secrets are kept in GitHub and Vercel: database URLs, the session signing secret, the account passwords, the Vercel token and the Neon API key.
- **Input:** `weekly-and-daily-reports.xlsx` (9 tabs), the seed source. It is never modified. It stays out of the repo, which is public, because it holds internal notes. Locally it sits in `data/`, which git ignores; CI decodes it from an encrypted GitHub secret.
- **Design tooling:** Impeccable, a design skill for coding agents, guides the restyle. `PRODUCT.md` and `DESIGN.md` at the repo root record the product context and the chosen look.
- **Reviewer access:** a live link with a login page. The admin and brand credentials go in the submission write-up.
- The submission video and one-page write-up draw on the data-issues log and the design decisions.
